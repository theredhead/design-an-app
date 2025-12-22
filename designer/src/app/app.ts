import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AlertDialogComponent } from './dialogs/alert-dialog.component';
import { ConfirmDialogComponent } from './dialogs/confirm-dialog.component';
import {
  PromptDialogComponent,
  type PromptDialogData,
} from './dialogs/prompt-dialog.component';
import {
  DocumentPickerDialogComponent,
  type DocumentPickerResult,
} from './dialogs/document-picker-dialog/document-picker-dialog.component';
import { DesignService } from './services/design.service';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [
    RouterOutlet,
    CommonModule,
    MatToolbarModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
  ],
})
export class App {
  protected title = 'Platform Designer';
  currentTabIndex = 0;

  // Services
  protected designService: DesignService = inject(DesignService);
  private dialog: MatDialog = inject(MatDialog);
  private router: Router = inject(Router);

  constructor() {
    this.syncStateFromUrl(this.router.url);
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd
        )
      )
      .subscribe((event) => this.syncStateFromUrl(event.urlAfterRedirects));
  }

  onTabChange(index: number): void {
    const docId =
      this.extractDocId(this.router.url) ||
      this.designService.getCurrentDocumentId() ||
      'current';
    if (index === 0) {
      this.router.navigate(['/doc', docId, 'editor']);
    } else if (index === 1) {
      this.router.navigate(['/doc', docId, 'schema']);
    } else if (index === 2) {
      this.router.navigate(['/doc', docId, 'transform']);
    } else if (index === 3) {
      this.router.navigate(['/doc', docId, 'json']);
    }
  }

  private syncStateFromUrl(url: string): void {
    const docId = this.extractDocId(url) ?? 'current';
    const resolvedDocId = this.ensureDocumentLoaded(docId);

    if (docId === 'current' && resolvedDocId) {
      const nextUrl = url.replace(
        '/doc/current',
        `/doc/${encodeURIComponent(resolvedDocId)}`
      );
      if (nextUrl !== url) {
        this.router.navigateByUrl(nextUrl, { replaceUrl: true });
        this.syncTabFromUrl(nextUrl);
        return;
      }
    }

    this.syncTabFromUrl(url);
  }

  private syncTabFromUrl(url: string): void {
    if (url.includes('/schema')) {
      this.currentTabIndex = 1;
    } else if (url.includes('/transform')) {
      this.currentTabIndex = 2;
    } else if (url.includes('/json')) {
      this.currentTabIndex = 3;
    } else {
      this.currentTabIndex = 0;
    }
  }

  private extractDocId(url: string): string | null {
    const match = url.match(/\/doc\/([^/]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  private ensureDocumentLoaded(docId: string): string | null {
    const currentId = this.designService.getCurrentDocumentId();

    if (docId === 'current') {
      if (!currentId) {
        const docs = this.designService.getAllDocuments();
        if (docs.length > 0) {
          this.designService.loadDocumentById(docs[0].id);
          this.router.navigate(['/doc', docs[0].id, 'editor']);
          return docs[0].id;
        } else {
          const newId = this.designService.createDocument(
            'My Design',
            'Design document'
          );
          this.router.navigate(['/doc', newId, 'editor']);
          return newId;
        }
      } else {
        return currentId;
      }
    }

    if (currentId === docId) return currentId;

    const loaded = this.designService.loadDocumentById(docId);
    if (!loaded) {
      const fallbackId =
        currentId ?? this.designService.getAllDocuments()[0]?.id ?? null;
      if (fallbackId) {
        this.router.navigate(['/doc', fallbackId, 'editor']);
        return fallbackId;
      } else {
        const newId = this.designService.createDocument(
          'My Design',
          'Design document'
        );
        this.router.navigate(['/doc', newId, 'editor']);
        return newId;
      }
    }
    return docId;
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
    const nameDialogRef = this.dialog.open<
      PromptDialogComponent,
      PromptDialogData,
      string | null
    >(PromptDialogComponent, {
      data: {
        title: 'New Document',
        message: '',
        placeholder: 'Document name',
        value: 'My Design',
      },
    });

    const nameResult = await firstValueFrom(nameDialogRef.afterClosed());
    const name = typeof nameResult === 'string' ? nameResult.trim() : '';
    if (!name) return;

    const descDialogRef = this.dialog.open<
      PromptDialogComponent,
      PromptDialogData,
      string | null
    >(PromptDialogComponent, {
      data: {
        title: 'Document Description',
        message: '',
        placeholder: 'Description (optional)',
        value: 'Design document',
      },
    });

    const descResult = await firstValueFrom(descDialogRef.afterClosed());
    const description =
      typeof descResult === 'string' && descResult.trim()
        ? descResult.trim()
        : 'Design document';
    const newId = this.designService.createDocument(name, description);
    this.router.navigate(['/doc', newId, 'editor']);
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
          const loaded = this.designService.loadDocumentById(result.documentId);
          if (loaded) {
            this.router.navigate(['/doc', result.documentId, 'editor']);
          }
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
          if (typeof newName === 'string' && newName.trim()) {
            this.designService.renameCurrentDocument(newName.trim());
          }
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

  onEntitySelected(): void {
    // Selection is handled via router state
  }
}
