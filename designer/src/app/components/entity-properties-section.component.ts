import { Component, Output, EventEmitter, Input, inject } from '@angular/core';
import {
  EntityDefinition,
  PropertyDefinition,
  asPropertyName,
  asPropertyTypeName,
} from '@platform/common';
import { DesignService } from '../services/design.service';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-entity-properties-section',
  standalone: true,
  template: `
    <div class="properties-section">
      <div
        class="section-header"
        style="display: flex; justify-content: space-between; align-items: center;"
      >
        <h3>Properties</h3>
        @if (!entity.isSystemEntity) {
        <button
          mat-raised-button
          color="primary"
          (click)="onAddProperty()"
          style="margin-left: auto;"
        >
          <mat-icon>add</mat-icon> Add Property
        </button>
        }
      </div>
      @if (entity.properties.length > 0) {
      <table mat-table [dataSource]="entity.properties">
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
        @if (!entity.isSystemEntity) {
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
          (click)="selectProperty.emit({ property: row, index: i })"
          [class.selected]="isSelected(i)"
          class="clickable-row"
        ></tr>
      </table>
      } @else {
      <div class="empty">No properties defined yet</div>
      }
    </div>
  `,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule],
})
export class EntityPropertiesSectionComponent {
  @Input() entity!: EntityDefinition;
  @Input() selectedIndex: number | null = null;
  isSelected(index: number): boolean {
    return this.selectedIndex === index;
  }
  @Output() selectProperty = new EventEmitter<{
    property: PropertyDefinition;
    index: number;
  }>();
  @Output() addProperty = new EventEmitter<void>();

  private designService = inject(DesignService);

  get propertyColumns() {
    return this.entity.isSystemEntity
      ? ['name', 'type', 'nullable', 'unique']
      : ['name', 'type', 'nullable', 'unique', 'actions'];
  }

  onAddProperty(): void {
    const entity = this.entity;
    if (!entity || entity.isSystemEntity) return;
    const baseName = 'new_property';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set<string>(
      entity.properties.map(
        (p: PropertyDefinition) => p.name as unknown as string
      )
    );
    while (existingNames.has(name)) {
      name = `${baseName}_${counter++}`;
    }
    const property: PropertyDefinition = {
      displayName: '',
      name: asPropertyName(name),
      labelText: '',
      helpText: '',
      description: '',
      type: asPropertyTypeName('string'),
      isNullable: false,
      isUnique: false,
      validators: [],
    };
    this.designService.addProperty(entity.name, property);
    // Optionally select the new property
  }

  onDeleteProperty(index: number): void {
    const entity = this.entity;
    if (!entity || entity.isSystemEntity) return;
    if (confirm('Delete this property?')) {
      this.designService.deleteProperty(entity.name, index);
    }
  }

  onSelectProperty(property: PropertyDefinition, index: number): void {
    // Optionally implement selection logic if needed
  }

  isPropertySelected(index: number): boolean {
    // Optionally implement selection logic if needed
    return false;
  }
}
