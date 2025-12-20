import { Component, Output, EventEmitter, Input, inject } from '@angular/core';
import { EntityDefinition, EntityIndexDefinition } from '@platform/common';
import { DesignService } from '../services/design.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-entity-indices-section',
  standalone: true,
  template: `
    <div class="indices-section">
      <div
        class="section-header"
        style="display: flex; justify-content: space-between; align-items: center;"
      >
        <h3>Indices</h3>
        <button
          mat-raised-button
          color="primary"
          (click)="addIndex.emit()"
          style="margin-left: auto;"
        >
          <mat-icon>add</mat-icon> Add Index
        </button>
      </div>
      @if (indices.length === 0) {
      <div class="empty">No indices defined yet</div>
      } @if (indices.length > 0) {
      <table mat-table [dataSource]="indices">
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef>Name</th>
          <td mat-cell *matCellDef="let idx; let i = index">
            <div class="name-cell">
              <div class="display-name">{{ idx.name }}</div>
            </div>
          </td>
        </ng-container>
        <ng-container matColumnDef="properties">
          <th mat-header-cell *matHeaderCellDef>Properties</th>
          <td mat-cell *matCellDef="let idx; let i = index">
            <div class="properties-cell">
              <span *ngFor="let prop of idx.properties; let last = last">
                {{ prop }}<span *ngIf="!last">, </span>
              </span>
            </div>
          </td>
        </ng-container>
        <ng-container matColumnDef="sortOrder">
          <th mat-header-cell *matHeaderCellDef>Sort Order</th>
          <td mat-cell *matCellDef="let idx; let i = index">
            <span>{{
              idx.sortOrder === 'asc' ? 'Ascending' : 'Descending'
            }}</span>
          </td>
        </ng-container>
        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let idx; let i = index">
            <button mat-icon-button (click)="onDeleteIndex(i)">
              <mat-icon>delete</mat-icon>
            </button>
          </td>
        </ng-container>
        <tr
          mat-header-row
          *matHeaderRowDef="['name', 'properties', 'sortOrder', 'actions']"
        ></tr>
        <tr
          mat-row
          *matRowDef="
            let row;
            columns: ['name', 'properties', 'sortOrder', 'actions'];
            let i = index
          "
          (click)="selectIndex.emit({ index: i, indexDef: row })"
          [class.selected]="isSelected(i)"
          class="clickable-row"
        ></tr>
      </table>
      }
    </div>
  `,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatFormFieldModule,
  ],
})
export class EntityIndicesSectionComponent {
  @Input() entity!: EntityDefinition;
  @Input() selectedIndex: number | null = null;
  isSelected(index: number): boolean {
    return this.selectedIndex === index;
  }
  @Output() selectIndex = new EventEmitter<{
    index: number;
    indexDef: EntityIndexDefinition;
  }>();
  @Output() addIndex = new EventEmitter<void>();

  get indices(): EntityIndexDefinition[] {
    return this.entity?.indices || [];
  }

  get propertyOptions(): string[] {
    return this.entity?.properties?.map((p) => p.name) || [];
  }

  onDeleteIndex(index: number): void {
    const entity = this.entity;
    if (!entity) return;
    inject(DesignService).updateEntity(entity.name, {
      ...entity,
      indices: entity.indices.filter((_, i) => i !== index),
    });
  }

  onIndexNameChange(index: number, name: string): void {
    const entity = this.entity;
    if (!entity) return;
    entity.indices[index].name = name;
    inject(DesignService).updateEntity(entity.name, entity);
  }

  onIndexPropertiesChange(index: number, properties: string[]): void {
    const entity = this.entity;
    if (!entity) return;
    entity.indices[index].properties = properties;
    inject(DesignService).updateEntity(entity.name, entity);
  }

  onIndexSortOrderChange(index: number, sortOrder: 'asc' | 'desc'): void {
    const entity = this.entity;
    if (!entity) return;
    entity.indices[index].sortOrder = sortOrder;
    inject(DesignService).updateEntity(entity.name, entity);
  }
}
