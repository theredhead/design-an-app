import { Component, Output, EventEmitter, Input, inject } from '@angular/core';
import {
  EntityDefinition,
  RelationDefinition,
  asEntityName,
} from '@platform/common';
import { DesignService } from '../services/design.service';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-entity-relations-section',
  standalone: true,
  template: `
    <div class="relations-section">
      <div
        class="section-header"
        style="display: flex; justify-content: space-between; align-items: center;"
      >
        <h3>Relations</h3>
        @if (!entity.isSystemEntity) {
        <button
          mat-raised-button
          color="primary"
          (click)="addRelation.emit()"
          style="margin-left: auto;"
        >
          <mat-icon>add</mat-icon> Add Relation
        </button>
        }
      </div>
      @if (entity.relations.length > 0) {
      <table mat-table [dataSource]="entity.relations">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let rel">
            <div class="name-cell">
              <div class="display-name">{{ rel.displayName || rel.name }}</div>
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
        @if (!entity.isSystemEntity) {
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
          (click)="selectRelation.emit({ relation: row, index: i })"
          [class.selected]="isSelected(i)"
          class="clickable-row"
        ></tr>
      </table>
      } @else {
      <div class="empty">No relations defined yet</div>
      }
    </div>
  `,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule],
})
export class EntityRelationsSectionComponent {
  @Input() entity!: EntityDefinition;
  @Input() selectedIndex: number | null = null;
  isSelected(index: number): boolean {
    return this.selectedIndex === index;
  }
  @Output() selectRelation = new EventEmitter<{
    relation: RelationDefinition;
    index: number;
  }>();
  @Output() addRelation = new EventEmitter<void>();

  get relationColumns() {
    return this.entity.isSystemEntity
      ? ['name', 'type', 'target']
      : ['name', 'type', 'target', 'actions'];
  }

  onDeleteRelation(index: number): void {
    const entity = this.entity;
    if (!entity || entity.isSystemEntity) return;
    if (confirm('Delete this relation?')) {
      inject(DesignService).deleteRelation(entity.name, index);
    }
  }
}
