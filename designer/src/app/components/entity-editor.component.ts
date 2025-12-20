import { Component, effect, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  EntityDefinition,
  EntityIndexDefinition,
  PropertyDefinition,
  RelationDefinition,
  asPropertyName,
  asPropertyTypeName,
  asEntityName,
} from '@platform/common';
import { DesignService } from '../services/design.service';
import { InspectorPanelComponent } from './inspector-panel.component';
import { InspectorSelection } from './inspector-selection.model';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { EntityPropertiesSectionComponent } from './entity-properties-section.component';
import { EntityRelationsSectionComponent } from './entity-relations-section.component';
import { EntityIndicesSectionComponent } from './entity-indices-section.component';

@Component({
  selector: 'app-entity-editor',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    EntityPropertiesSectionComponent,
    EntityRelationsSectionComponent,
    EntityIndicesSectionComponent,
    InspectorPanelComponent,
  ],
  templateUrl: 'entity-editor.component.html',
  styleUrls: ['entity-editor.component.scss'],
})
export class EntityEditorComponent {
  // Use signal from service
  get entity(): EntityDefinition | null {
    return this.designService.selectedEntity();
  }
  inspectorSelection = signal<InspectorSelection | null>(null);

  // Deselect handler for clicking background
  onDeselect(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.inspectorSelection.set({
        type: 'document',
        data: this.designService.getCurrentDocument(),
      });
      this.designService.selectEntity(null);
    }
  }

  // Deselect handler for explicit panel action
  onDeselectPanel(): void {
    this.inspectorSelection.set({
      type: 'document',
      data: this.designService.getCurrentDocument(),
    });
    this.designService.selectEntity(null);
  }

  onAddIndex(): void {
    const entity = this.entity;
    if (!entity) return;
    const baseName = 'new_index';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set(
      (entity.indices ?? []).map((idx: EntityIndexDefinition) => idx.name)
    );
    while (existingNames.has(name)) {
      name = `${baseName}_${counter++}`;
    }
    const newIndex: EntityIndexDefinition = {
      name,
      properties: [],
      sortOrder: 'asc',
    };
    entity.indices = [...(entity.indices || []), newIndex];
    this.designService.updateEntity(entity.name, entity);
    this.onSelectIndex(entity.indices.length - 1, newIndex);
  }

  onSelectIndex(index: number, indexDef: EntityIndexDefinition): void {
    const entity = this.entity;
    if (!entity) return;
    this.inspectorSelection.set({
      type: 'index',
      data: indexDef,
      entityName: entity.name,
      index,
    });
  }

  get propertyColumns() {
    const entity = this.entity;
    return entity?.isSystemEntity
      ? ['name', 'type', 'nullable', 'unique']
      : ['name', 'type', 'nullable', 'unique', 'actions'];
  }

  get relationColumns() {
    const entity = this.entity;
    return entity?.isSystemEntity
      ? ['name', 'type', 'target']
      : ['name', 'type', 'target', 'actions'];
  }

  private designService = inject(DesignService);

  constructor() {
    // Show document metadata when no entity is selected
    if (!this.entity) {
      this.inspectorSelection.set({
        type: 'document',
        data: this.designService.getCurrentDocument(),
      });
    }

    // Only auto-switch inspector to entity if nothing or document is selected
    effect(() => {
      const entity = this.entity;
      const selection = this.inspectorSelection();
      if (entity && (!selection || selection.type === 'document')) {
        this.inspectorSelection.set({
          type: 'entity',
          data: entity,
        });
      }
    });
  }

  onSelectEntity(): void {
    const currentEntity = this.entity;
    if (!currentEntity) return;
    this.inspectorSelection.set({
      type: 'entity',
      data: currentEntity,
    });
    this.designService.selectEntity(currentEntity.name);
    this.designService.selectProperty(null);
    this.designService.selectRelation(null);
  }

  isEntitySelected(): boolean {
    const selection = this.inspectorSelection();
    return selection?.type === 'entity';
  }

  onSelectProperty(property: PropertyDefinition, index: number): void {
    const currentEntity = this.entity;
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

  onSelectRelation(relation: RelationDefinition, index: number): void {
    const currentEntity = this.entity;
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

  onInspectorSave(selection: InspectorSelection | null): void {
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
    // If an entity is selected, deselect it to show document metadata
    if (this.entity) {
      this.designService.selectEntity(null);
    }
    this.inspectorSelection.set({
      type: 'document',
      data: this.designService.getCurrentDocument(),
    });
  }

  onDisplayNameChange(): void {
    const currentEntity = this.entity;
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      return;
    }

    // Update the entity with the new display name
    this.designService.updateEntity(currentEntity.name, currentEntity);
  }

  toggleFlag(flag: string): void {
    const currentEntity = this.entity;
    if (currentEntity) {
      if (currentEntity.isSystemEntity) {
        alert('Cannot modify system entities');
        return;
      }
      const updated = {
        ...currentEntity,
        [flag]: !(currentEntity as unknown as Record<string, unknown>)[flag],
      };
      this.designService.updateEntity(currentEntity.name, updated);
    }
  }

  onAddProperty(): void {
    const currentEntity = this.entity;
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      alert('Cannot modify system entities');
      return;
    }

    // Create a new property with placeholder values and select it in the inspector
    const baseName = 'new_property';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set(
      currentEntity.properties.map((p: PropertyDefinition) => p.name)
    );
    while (existingNames.has(asPropertyName(name))) {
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
    this.designService.addProperty(currentEntity.name, property);
    // Select the new property in the inspector
    const index = currentEntity.properties.length;
    this.onSelectProperty(property, index);
  }

  onDeleteProperty(index: number): void {
    const currentEntity = this.entity;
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
    const currentEntity = this.entity;
    if (!currentEntity) return;
    if (currentEntity.isSystemEntity) {
      alert('Cannot modify system entities');
      return;
    }

    // Create a new relation with placeholder values and select it in the inspector
    const baseName = 'new_relation';
    let name = baseName;
    let counter = 1;
    const existingNames = new Set(
      currentEntity.relations.map((r: RelationDefinition) => r.name)
    );
    while (existingNames.has(name)) {
      name = `${baseName}_${counter++}`;
    }
    const relation = {
      displayName: '',
      name,
      description: '',
      targetEntity: asEntityName(''),
      relationType: 'many-to-one' as const,
      foreignKeyProperties: [],
      reverseRelationName: '',
      reverseRelationDisplayName: '',
    };
    this.designService.addRelation(currentEntity.name, relation);
    // Select the new relation in the inspector
    const index = currentEntity.relations.length;
    this.onSelectRelation(relation, index);
  }

  onDeleteRelation(index: number): void {
    const currentEntity = this.entity;
    if (!currentEntity) return;
    if (confirm('Delete this relation?')) {
      this.designService.deleteRelation(currentEntity.name, index);
    }
  }

  getPropertySelectedIndex(): number | null {
    const sel = this.inspectorSelection();
    if (sel && sel.type === 'property' && typeof sel.index === 'number') {
      return sel.index;
    }
    return null;
  }

  getRelationSelectedIndex(): number | null {
    const sel = this.inspectorSelection();
    if (sel && sel.type === 'relation' && typeof sel.index === 'number') {
      return sel.index;
    }
    return null;
  }

  getIndexSelectedIndex(): number | null {
    const sel = this.inspectorSelection();
    if (sel && sel.type === 'index' && typeof sel.index === 'number') {
      return sel.index;
    }
    return null;
  }
}
