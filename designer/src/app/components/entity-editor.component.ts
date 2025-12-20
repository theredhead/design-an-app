import { Component, signal } from '@angular/core';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PropertyDefinition } from '@platform/common';
import { DesignService } from '../services/design.service';
import {
  InspectorPanelComponent,
  InspectorSelection,
} from './inspector-panel.component';

@Component({
  selector: 'app-entity-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    InspectorPanelComponent,
  ],
  template: `
    <div class="editor-container">
      <div class="editor-main">
        @if (entity(); as currentEntity) {
        <mat-card>
          <mat-card-header
            (click)="onSelectEntity()"
            [class.selected-header]="isEntitySelected()"
            class="clickable-header"
          >
            <mat-card-title>
              <div class="header">
                <span>{{ currentEntity.name }}</span>
                @if (currentEntity.isSystemEntity) {
                <span class="system-badge">SYSTEM ENTITY</span>
                }
                <button mat-icon-button>
                  <mat-icon>settings</mat-icon>
                </button>
              </div>
            </mat-card-title>
            <mat-card-subtitle>{{
              currentEntity.description
            }}</mat-card-subtitle>
          </mat-card-header>

          @if (currentEntity.isSystemEntity) {
          <div class="system-warning">
            <mat-icon>lock</mat-icon>
            <span>This is a system entity and cannot be modified.</span>
          </div>
          }

          <mat-card-content>
            <!-- Entity Flags -->
            @if (!currentEntity.isSystemEntity) {
            <div class="flags-section">
              <h3>Entity Features</h3>
              <div class="flags">
                <label>
                  <input
                    type="checkbox"
                    [checked]="currentEntity.audit"
                    (change)="toggleFlag('audit')"
                  />
                  Audit Trail (createdAt, updatedAt, etc.)
                </label>
                <label>
                  <input
                    type="checkbox"
                    [checked]="currentEntity.history"
                    (change)="toggleFlag('history')"
                  />
                  History Tracking
                </label>
                <label>
                  <input
                    type="checkbox"
                    [checked]="currentEntity.softDelete"
                    (change)="toggleFlag('softDelete')"
                  />
                  Soft Delete (isDeleted)
                </label>
                <label>
                  <input
                    type="checkbox"
                    [checked]="currentEntity.accessControl"
                    (change)="toggleFlag('accessControl')"
                  />
                  Access Control
                </label>
              </div>
            </div>
            }

            <!-- Properties Section -->
            <div class="properties-section">
              <div class="section-header">
                <h3>Properties</h3>
                @if (!currentEntity.isSystemEntity) {
                <button
                  mat-raised-button
                  color="primary"
                  (click)="onAddProperty()"
                >
                  <mat-icon>add</mat-icon> Add Property
                </button>
                }
              </div>

              @if (currentEntity.properties.length > 0) {
              <table mat-table [dataSource]="currentEntity.properties">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Name</th>
                  <td mat-cell *matCellDef="let prop">
                    <div class="name-cell">
                      <div class="display-name">
                        {{ prop.displayName || prop.name }}
                      </div>
                      <div class="normalized-name">{{ prop.name }}</div>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="type">
                  <th mat-header-cell *matHeaderCellDef>Type</th>
                  <td mat-cell *matCellDef="let prop">{{ prop.type }}</td>
                </ng-container>

                <ng-container matColumnDef="nullable">
                  <th mat-header-cell *matHeaderCellDef>Nullable</th>
                  <td mat-cell *matCellDef="let prop">
                    @if (prop.isNullable) {
                    <mat-icon>check</mat-icon>
                    }
                  </td>
                </ng-container>

                <ng-container matColumnDef="unique">
                  <th mat-header-cell *matHeaderCellDef>Unique</th>
                  <td mat-cell *matCellDef="let prop">
                    @if (prop.isUnique) {
                    <mat-icon>check</mat-icon>
                    }
                  </td>
                </ng-container>

                @if (!currentEntity.isSystemEntity) {
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let prop; let i = index">
                    <button mat-icon-button (click)="onDeleteProperty(i)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>
                }

                <tr mat-header-row *matHeaderRowDef="propertyColumns"></tr>
                <tr
                  mat-row
                  *matRowDef="let row; columns: propertyColumns; let i = index"
                  (click)="onSelectProperty(row, i)"
                  [class.selected-row]="isPropertySelected(i)"
                  class="clickable-row"
                ></tr>
              </table>
              } @if (currentEntity.properties.length === 0) {
              <div class="empty">No properties defined yet</div>
              }
            </div>

            <!-- Relations Section -->
            <div class="relations-section">
              <div class="section-header">
                <h3>Relations</h3>
                @if (!currentEntity.isSystemEntity) {
                <button
                  mat-raised-button
                  color="primary"
                  (click)="onAddRelation()"
                >
                  <mat-icon>add</mat-icon> Add Relation
                </button>
                }
              </div>

              @if (currentEntity.relations.length > 0) {
              <table mat-table [dataSource]="currentEntity.relations">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Name</th>
                  <td mat-cell *matCellDef="let rel">
                    <div class="name-cell">
                      <div class="display-name">
                        {{ rel.displayName || rel.name }}
                      </div>
                      <div class="normalized-name">{{ rel.name }}</div>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="type">
                  <th mat-header-cell *matHeaderCellDef>Type</th>
                  <td mat-cell *matCellDef="let rel">{{ rel.relationType }}</td>
                </ng-container>

                <ng-container matColumnDef="target">
                  <th mat-header-cell *matHeaderCellDef>Target Entity</th>
                  <td mat-cell *matCellDef="let rel">{{ rel.targetEntity }}</td>
                </ng-container>

                @if (!currentEntity.isSystemEntity) {
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let rel; let i = index">
                    <button mat-icon-button (click)="onDeleteRelation(i)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>
                }

                <tr mat-header-row *matHeaderRowDef="relationColumns"></tr>
                <tr
                  mat-row
                  *matRowDef="let row; columns: relationColumns; let i = index"
                  (click)="onSelectRelation(row, i)"
                  [class.selected-row]="isRelationSelected(i)"
                  class="clickable-row"
                ></tr>
              </table>
              } @if (currentEntity.relations.length === 0) {
              <div class="empty">No relations defined yet</div>
              }
            </div>
          </mat-card-content>
        </mat-card>
        } @else {
        <mat-card class="no-selection">
          <mat-card-content>
            <mat-icon>description</mat-icon>
            <p>Select an entity to edit or create a new one</p>
          </mat-card-content>
        </mat-card>
        }
      </div>

      <div class="editor-inspector">
        <app-inspector-panel
          [selection]="inspectorSelection()"
          (save)="onInspectorSave($event)"
          (closed)="onInspectorClose()"
        ></app-inspector-panel>
      </div>
    </div>
  `,
  styles: [
    `
      .editor-container {
        display: flex;
        height: 100%;
        gap: 0;
      }

      .editor-main {
        flex: 1;
        overflow-y: auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      .editor-main > mat-card {
        height: 100%;
        display: flex;
        flex-direction: column;
      }

      .editor-inspector {
        width: 350px;
        flex-shrink: 0;
        height: 100%;
        overflow-y: auto;
      }

      .clickable-header {
        cursor: pointer;
        transition: background-color 0.2s;
      }

      .clickable-header:hover {
        background-color: rgba(0, 0, 0, 0.04);
      }

      .selected-header {
        background-color: rgba(63, 81, 181, 0.08) !important;
      }

      .clickable-row {
        cursor: pointer;
      }

      .clickable-row:hover {
        background-color: rgba(0, 0, 0, 0.04);
      }

      .selected-row {
        background-color: rgba(63, 81, 181, 0.08) !important;
      }

      .name-cell {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .display-name {
        font-weight: 500;
      }

      .normalized-name {
        font-size: 0.85rem;
        color: rgba(0, 0, 0, 0.6);
        font-family: monospace;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      }

      .flags-section,
      .properties-section,
      .relations-section {
        margin: 20px 0;
      }

      .flags {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .flags label {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }

      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      }

      .section-header h3 {
        margin: 0;
      }

      .name-section {
        margin-bottom: 24px;
      }

      .name-section .full-width {
        width: 100%;
        margin-bottom: 8px;
      }

      .normalized-name {
        margin-top: 0;
        padding-left: 14px;
        color: rgba(0, 0, 0, 0.6);
      }

      table {
        width: 100%;
      }

      .empty {
        text-align: center;
        padding: 20px;
        color: #999;
      }

      .no-selection {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        text-align: center;
      }

      .no-selection mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #ddd;
      }

      .no-selection p {
        color: #999;
      }

      .system-badge {
        background: #1976d2;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .system-warning {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        background: #e3f2fd;
        color: #1976d2;
        border-left: 4px solid #1976d2;
        margin: 16px;
      }

      .system-warning mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    `,
  ],
})
export class EntityEditorComponent {
  // Use signal from service
  entity: any;
  inspectorSelection = signal<InspectorSelection>(null);

  get propertyColumns() {
    const entity = this.entity();
    return entity?.isSystemEntity
      ? ['name', 'type', 'nullable', 'unique']
      : ['name', 'type', 'nullable', 'unique', 'actions'];
  }

  get relationColumns() {
    const entity = this.entity();
    return entity?.isSystemEntity
      ? ['name', 'type', 'target']
      : ['name', 'type', 'target', 'actions'];
  }

  constructor(private designService: DesignService) {
    this.entity = this.designService.selectedEntity;

    // Show document metadata when no entity is selected
    if (!this.entity()) {
      this.inspectorSelection.set({
        type: 'document',
        data: this.designService.getCurrentDocument(),
      });
    }
  }

  onSelectEntity(): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    this.inspectorSelection.set({
      type: 'entity',
      data: currentEntity,
    });
  }

  isEntitySelected(): boolean {
    const selection = this.inspectorSelection();
    return selection?.type === 'entity';
  }

  onSelectProperty(property: PropertyDefinition, index: number): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    this.inspectorSelection.set({
      type: 'property',
      data: property,
      entityName: currentEntity.name,
      index,
    });
    this.designService.selectProperty(property.name);
    this.designService.selectRelation(null);
    // Always update the URL
    const normalizedEntityName = this.normalizeName(currentEntity.name);
    const normalizedPropertyName = this.normalizeName(property.name);
    this.router.navigate([
      '/design/editor/entity',
      normalizedEntityName,
      'property',
      normalizedPropertyName,
    ]);
  }

  onSelectRelation(relation: any, index: number): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    this.inspectorSelection.set({
      type: 'relation',
      data: relation,
      entityName: currentEntity.name,
      index,
    });
    this.designService.selectRelation(relation.name);
    this.designService.selectProperty(null);
    // Always update the URL
    const normalizedEntityName = this.normalizeName(currentEntity.name);
    const normalizedRelationName = this.normalizeName(relation.name);
    this.router.navigate([
      '/design/editor/entity',
      normalizedEntityName,
      'relation',
      normalizedRelationName,
    ]);
  }

  private router = inject(Router);

  private normalizeName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  isPropertySelected(index: number): boolean {
    const selection = this.inspectorSelection();
    return selection?.type === 'property' && selection.index === index;
  }

  isRelationSelected(index: number): boolean {
    const selection = this.inspectorSelection();
    return selection?.type === 'relation' && selection.index === index;
  }

  onInspectorSave(selection: InspectorSelection): void {
    if (!selection) return;

    if (selection.type === 'document') {
      // Document changes are already in the data object, no additional save needed
      // The document is passed by reference so changes are already applied
    } else if (selection.type === 'entity') {
      this.designService.updateEntity(selection.data.name, selection.data);
    } else if (selection.type === 'property') {
      this.designService.updateProperty(
        selection.entityName,
        selection.index,
        selection.data
      );
    } else if (selection.type === 'relation') {
      this.designService.updateRelation(
        selection.entityName,
        selection.index,
        selection.data
      );
    }
  }

  onInspectorClose(): void {
    // Reset to document metadata if no entity is selected
    if (!this.entity()) {
      this.inspectorSelection.set({
        type: 'document',
        data: this.designService.getCurrentDocument(),
      });
    } else {
      this.inspectorSelection.set(null);
    }
  }

  onDisplayNameChange(): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      return;
    }

    // Update the entity with the new display name
    this.designService.updateEntity(currentEntity.name, currentEntity);
  }

  toggleFlag(flag: string): void {
    const currentEntity = this.entity();
    if (currentEntity) {
      if (currentEntity.isSystemEntity) {
        alert('Cannot modify system entities');
        return;
      }
      const updated = {
        ...currentEntity,
        [flag]: !(currentEntity as any)[flag],
      };
      this.designService.updateEntity(currentEntity.name, updated);
    }
  }

  onAddProperty(): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      alert('Cannot modify system entities');
      return;
    }

    const name = prompt('Property name:');
    if (!name) return;

    const type = prompt('Property type:', 'string');
    if (!type) return;

    const property: PropertyDefinition = {
      displayName: name,
      name: name as any,
      labelText: name,
      helpText: '',
      description: '',
      type: type as any,
      isNullable: false,
      isUnique: false,
      validators: [],
    };

    this.designService.addProperty(currentEntity.name, property);
  }

  onDeleteProperty(index: number): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      alert('Cannot modify system entities');
      return;
    }
    if (confirm('Delete this property?')) {
      this.designService.deleteProperty(currentEntity.name, index);
    }
  }

  onAddRelation(): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      alert('Cannot modify system entities');
      return;
    }

    const name = prompt('Relation name:');
    if (!name) return;

    const targetEntity = prompt('Target entity:');
    if (!targetEntity) return;

    const relation = {
      displayName: name,
      name,
      description: '',
      targetEntity: targetEntity as any,
      relationType: 'many-to-one' as const,
      foreignKeyProperties: [],
      reverseRelationName: '',
      reverseRelationDisplayName: '',
    };

    this.designService.addRelation(currentEntity.name, relation);
  }

  onDeleteRelation(index: number): void {
    const currentEntity = this.entity();
    if (!currentEntity) return;
    if (confirm('Delete this relation?')) {
      this.designService.deleteRelation(currentEntity.name, index);
    }
  }
}
