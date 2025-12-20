import { Component, inject, Signal, OnInit, effect } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { DesignService } from './services/design.service';
import { firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { EntityDefinition } from '@platform/common';
import { AlertDialogComponent } from './dialogs/alert-dialog.component';
import { ConfirmDialogComponent } from './dialogs/confirm-dialog.component';
import { PromptDialogComponent } from './dialogs/prompt-dialog.component';
import {
  DocumentPickerDialogComponent,
  DocumentPickerResult,
} from './dialogs/document-picker-dialog.component';

import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { EntityListComponent } from './components/entity-list.component';
import { EntityEditorComponent } from './components/entity-editor.component';
import { SchemaVisualComponent } from './components/schema-visual.component';
import { JsonViewComponent } from './components/json-view.component';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    EntityListComponent,
    EntityEditorComponent,
    SchemaVisualComponent,
    JsonViewComponent,
  ],
})
export class App implements OnInit {
  protected title = 'Platform Designer';
  currentTabIndex = 0;
  currentRoute = 'editor';

  // Services
  protected designService = inject(DesignService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  // Expose signals
  selectedEntity: Signal<EntityDefinition | null> =
    this.designService.selectedEntity;
  selectedPropertyName: Signal<string | null> =
    this.designService.selectedPropertyName;
  selectedRelationName: Signal<string | null> =
    this.designService.selectedRelationName;

  constructor() {
    // Update URL when entity, property, or relation selection changes
    effect(() => {
      const entity = this.selectedEntity();
      const propertyName = this.selectedPropertyName();
      const relationName = this.selectedRelationName();

      if (entity && this.currentRoute === 'editor') {
        const normalizedEntityName = this.normalizeEntityName(entity.name);

        if (propertyName) {
          const normalizedPropertyName = this.normalizeEntityName(propertyName);
          this.router.navigate([
            '/design/editor/entity',
            normalizedEntityName,
            'property',
            normalizedPropertyName,
          ]);
        } else if (relationName) {
          const normalizedRelationName = this.normalizeEntityName(relationName);
          this.router.navigate([
            '/design/editor/entity',
            normalizedEntityName,
            'relation',
            normalizedRelationName,
          ]);
        } else {
          this.router.navigate(['/design/editor/entity', normalizedEntityName]);
        }
      }
    });
  }

  ngOnInit(): void {
    // Subscribe to route changes to update tab selection
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.updateTabFromRoute();
      });

    // Handle initial route
    this.updateTabFromRoute();
  }

  private updateTabFromRoute(): void {
    const url = this.router.url;

    if (url.includes('/design/editor')) {
      this.currentRoute = 'editor';
      this.currentTabIndex = 0;

      // Extract entity, property, or relation name from URL if present
      const propertyMatch = url.match(
        /\/design\/editor\/entity\/([^/?]+)\/property\/([^/?]+)/
      );
      const relationMatch = url.match(
        /\/design\/editor\/entity\/([^/?]+)\/relation\/([^/?]+)/
      );
      const entityMatch = url.match(/\/design\/editor\/entity\/([^/?]+)/);

      if (propertyMatch && propertyMatch[1] && propertyMatch[2]) {
        const entityName = this.denormalizeEntityName(propertyMatch[1]);
        const propertyName = this.denormalizeEntityName(propertyMatch[2]);
        this.designService.selectEntity(entityName);
        this.designService.selectProperty(propertyName);
      } else if (relationMatch && relationMatch[1] && relationMatch[2]) {
        const entityName = this.denormalizeEntityName(relationMatch[1]);
        const relationName = this.denormalizeEntityName(relationMatch[2]);
        this.designService.selectEntity(entityName);
        this.designService.selectRelation(relationName);
      } else if (entityMatch && entityMatch[1]) {
        const entityName = this.denormalizeEntityName(entityMatch[1]);
        this.designService.selectEntity(entityName);
        this.designService.selectProperty(null);
        this.designService.selectRelation(null);
      }
    } else if (url.includes('/design/schema')) {
      this.currentRoute = 'schema';
      this.currentTabIndex = 1;
    } else if (url.includes('/design/json')) {
      this.currentRoute = 'json';
      this.currentTabIndex = 2;
    }
  }

  onTabChange(index: number): void {
    const routes = ['editor', 'schema', 'json'];
    const route = routes[index];

    if (route === 'editor' && this.selectedEntity()) {
      const entity = this.selectedEntity();
      const normalizedName = entity
        ? this.normalizeEntityName(entity.name)
        : '';
      if (!entity) return;
      this.router.navigate(['/design/editor/entity', normalizedName]);
    } else {
      this.router.navigate(['/design', route]);
    }
  }

  private normalizeEntityName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  private denormalizeEntityName(normalizedName: string): string {
    const doc = this.designService.getCurrentDocument();
    const entity = Array.from(doc.entities.values()).find(
      (e: EntityDefinition) =>
        this.normalizeEntityName(e.name) === normalizedName
    );
    return entity?.name || normalizedName;
  }

  async onExport(): Promise<void> {
    const json = this.designService.exportDocument();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const doc = this.designService.getCurrentDocument();
    a.href = url;
    a.download = `${doc.name.replace(/[^a-z0-9]/gi, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);

    this.dialog.open(AlertDialogComponent, {
      data: {
        title: 'Export Successful',
        message: 'Document exported successfully',
      },
    });
  }

  onImport(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: ProgressEvent<FileReader>) => {
          try {
            const result = event.target?.result as string;
            this.designService.loadDocument(result);
            this.dialog.open(AlertDialogComponent, {
              data: {
                title: 'Import Successful',
                message: 'Design document loaded successfully',
              },
            });
          } catch (error) {
            this.dialog.open(AlertDialogComponent, {
              data: {
                title: 'Import Failed',
                message: 'Error loading document: ' + error,
              },
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  async onNew(): Promise<void> {
    const nameDialogRef = this.dialog.open(PromptDialogComponent, {
      data: {
        title: 'New Document',
        message: '',
        placeholder: 'Document name',
        value: 'My Design',
      },
    });

    const name = await firstValueFrom(nameDialogRef.afterClosed());
    if (!name) return;

    const descDialogRef = this.dialog.open(PromptDialogComponent, {
      data: {
        title: 'Document Description',
        message: '',
        placeholder: 'Description (optional)',
        value: 'Design document',
      },
    });

    const description = await firstValueFrom(descDialogRef.afterClosed());
    this.designService.createDocument(name, description || 'Design document');
  }

  async onDocuments(): Promise<void> {
    const docs = this.designService.getAllDocuments();
    if (docs.length === 0) {
      this.dialog.open(AlertDialogComponent, {
        data: {
          title: 'No Documents',
          message: 'No saved documents found',
        },
      });
      return;
    }

    const dialogRef = this.dialog.open(DocumentPickerDialogComponent, {
      data: {
        documents: docs,
        currentDocumentId: this.designService.getCurrentDocumentId(),
      },
      width: '600px',
    });

    const result: DocumentPickerResult = await firstValueFrom(
      dialogRef.afterClosed()
    );
    if (!result) return;

    switch (result.action) {
      case 'load':
        if (result.documentId) {
          this.designService.loadDocumentById(result.documentId);
        }
        break;

      case 'delete':
        if (result.documentId) {
          const doc = docs.find((d) => d.id === result.documentId);
          const confirmRef = this.dialog.open(ConfirmDialogComponent, {
            data: {
              title: 'Delete Document',
              message: `Delete "${doc?.name}"?\n\nThis action cannot be undone.`,
              confirmText: 'Delete',
            },
          });

          const confirmed = await firstValueFrom(confirmRef.afterClosed());
          if (confirmed) {
            this.designService.deleteDocument(result.documentId);
            // Reopen the dialog
            setTimeout(() => this.onDocuments(), 100);
          }
        }
        break;

      case 'rename': {
        const promptRef = this.dialog.open(PromptDialogComponent, {
          data: {
            title: 'Rename Document',
            message: '',
            placeholder: 'Document name',
            value: this.designService.getCurrentDocument().name,
          },
        });

        const newName = await firstValueFrom(promptRef.afterClosed());
        if (newName) {
          this.designService.renameCurrentDocument(newName);
          // Reopen the dialog
          setTimeout(() => this.onDocuments(), 100);
        }
        break;
      }
    }
  }

  async onClear(): Promise<void> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Clear All Documents',
        message:
          'Delete ALL documents? This cannot be undone.\n\nThis will remove all saved documents from browser storage.',
        confirmText: 'Delete All',
      },
    });

    const confirmed = await firstValueFrom(dialogRef.afterClosed());
    if (confirmed) {
      const docs = this.designService.getAllDocuments();
      docs.forEach((doc) => this.designService.deleteDocument(doc.id));
      location.reload();
    }
  }

  onEntitySelected(entityName: string): void {
    // Selection is now handled through state
    this.designService.selectEntity(entityName);
  }
}
