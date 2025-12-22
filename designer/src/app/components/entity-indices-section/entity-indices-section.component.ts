import { Component, input, output, inject } from '@angular/core';
import type { EntityDefinition, EntityIndexDefinition } from '@platform/common';
import { DesignService } from '../../services/design.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-entity-indices-section',
  standalone: true,
  templateUrl: './entity-indices-section.component.html',
  styleUrls: ['./entity-indices-section.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatSelectModule,
    MatOptionModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
  ],
})
export class EntityIndicesSectionComponent {
  entity = input<EntityDefinition>({} as EntityDefinition);
  selectedIndexDef = input<EntityIndexDefinition | null>(null);
  selectIndex = output<{ index: number; indexDef: EntityIndexDefinition }>();
  addIndex = output<void>();
  private readonly designService = inject(DesignService);

  get indices(): EntityIndexDefinition[] {
    return this.entity().indices || [];
  }

  get propertyOptions(): string[] {
    return this.entity().properties?.map((p) => p.name) || [];
  }

  isSelected(idx: EntityIndexDefinition): boolean {
    return this.selectedIndexDef() === idx;
  }

  onSelectIndex(row: EntityIndexDefinition, i: number): void {
    this.selectIndex.emit({ index: i, indexDef: row });
  }

  onDeleteIndex(index: number): void {
    const entity = this.entity();
    if (!entity) return;
    this.designService.updateEntity(entity.name, {
      ...entity,
      indices: entity.indices.filter((_, i) => i !== index),
    });
  }

  onIndexNameChange(index: number, name: string): void {
    const entity = this.entity();
    if (!entity) return;
    entity.indices[index].name = name;
    this.designService.updateEntity(entity.name, entity);
  }

  onIndexPropertiesChange(index: number, properties: string[]): void {
    const entity = this.entity();
    if (!entity) return;
    entity.indices[index].properties = properties;
    this.designService.updateEntity(entity.name, entity);
  }

  onIndexSortOrderChange(index: number, sortOrder: 'asc' | 'desc'): void {
    const entity = this.entity();
    if (!entity) return;
    entity.indices[index].sortOrder = sortOrder;
    this.designService.updateEntity(entity.name, entity);
  }
}
