import { Component, input, output, inject } from '@angular/core';
import { EntityDefinition, RelationDefinition } from '@platform/common';
import { DesignService } from '../services/design.service';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-entity-relations-section',
  standalone: true,
  template: `
    <mat-card class="section-card mat-elevation-z8">
      <mat-card-title-group>
        <mat-card-title>Relations</mat-card-title>
        @if (!entity().isSystemEntity) {
        <button
          mat-raised-button
          color="primary"
          (click)="addRelation.emit()"
          class="align-end"
        >
          <mat-icon>add</mat-icon> Add Relation
        </button>
        }
      </mat-card-title-group>
      <mat-card-content>
        @if (entity().relations.length > 0) {
        <table mat-table [dataSource]="entity().relations">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let rel">
              {{ rel.displayName || rel.name }}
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
          @if (!entity().isSystemEntity) {
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-col">
              Actions
            </th>
            <td
              mat-cell
              *matCellDef="let rel; let i = index"
              class="actions-col"
            >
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
            [class.selected]="isSelected(row)"
            class="clickable-row"
          ></tr>
        </table>
        } @else {
        <div class="empty">No relations defined yet</div>
        }
      </mat-card-content>
    </mat-card>
  `,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
  ],
  styles: [
    `
      .selected {
        background: var(--mdc-theme-primary, #1976d2);
        color: var(--mdc-theme-on-primary, #fff);
        border-radius: 6px;
        font-weight: 500;
        box-shadow: 0 1px 4px rgba(25, 118, 210, 0.08);
        transition: background 0.2s, color 0.2s;
      }

      .section-card {
        margin-bottom: 24px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.38);
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: #0f0f10;
      }

      .align-end {
        margin-left: auto;
      }

      .actions-col {
        text-align: right;
      }
    `,
  ],
})
export class EntityRelationsSectionComponent {
  onSelectRelation(row: RelationDefinition, i: number) {
    console.debug('[EntityRelationsSection] onSelectRelation emit', row, i);
    this.selectRelation.emit({ relation: row, index: i });
  }
  entity = input<EntityDefinition>({} as EntityDefinition);
  selectedRelation = input<RelationDefinition | null>(null);
  isSelected(rel: RelationDefinition): boolean {
    return this.selectedRelation() === rel;
  }
  selectRelation = output<{ relation: RelationDefinition; index: number }>();
  addRelation = output<void>();

  get relationColumns() {
    return this.entity().isSystemEntity
      ? ['name', 'type', 'target']
      : ['name', 'type', 'target', 'actions'];
  }

  onDeleteRelation(index: number): void {
    const entity = this.entity();
    if (!entity || entity.isSystemEntity) return;
    if (confirm('Delete this relation?')) {
      inject(DesignService).deleteRelation(entity.name, index);
    }
  }
}
