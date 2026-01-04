import {
  asEntityName,
  asPropertyName,
  asPropertyTypeName,
  normalizeName,
} from '@platform/common';
import type {
  EntityDefinition,
  EntityIndexDefinition,
  PropertyDefinition,
  RelationDefinition,
} from '@platform/common';
import type { InspectorSelection } from './inspector-selection.model';
import { Component, computed, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import type { ParamMap } from '@angular/router';
import { DesignService } from '../services/design.service';
import { SelectionService } from '../services/selection.service';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { EntityPropertiesSectionComponent } from './entity-properties-section/entity-properties-section.component';
import { EntityRelationsSectionComponent } from './entity-relations-section.component';
import { EntityIndicesSectionComponent } from './entity-indices-section/entity-indices-section.component';
import { InspectorPanelComponent } from './inspector/inspector-panel.component';

@Component({
  selector: 'app-entity-editor',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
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
  // Getters for selected objects for signal-based selection
  public selectionService = inject(SelectionService);
  private designService = inject(DesignService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  selectedProperty = computed(() => {
    const sel = this.selectionService.selection();
    return sel && sel.type === 'property' ? sel.data : null;
  });
  selectedRelation = computed(() => {
    const sel = this.selectionService.selection();
    return sel && sel.type === 'relation' ? sel.data : null;
  });
  selectedIndexDef = computed(() => {
    const sel = this.selectionService.selection();
    return sel && sel.type === 'index' ? sel.data : null;
  });
  // Use signal from service
  get entity(): EntityDefinition | null {
    return this.designService.selectedEntity();
  }
  get inspectorSelection() {
    return this.designService.inspectorSelection;
  }

  get propertyTypeNames(): string[] {
    return this.designService.getPropertyTypeNames();
  }

  // Deselect handler for clicking background or keyboard
  onDeselect(event: MouseEvent | KeyboardEvent | Event): void {
    if (event instanceof MouseEvent && event.target === event.currentTarget) {
      this.clearSelectionToDocument();
      return;
    }

    if (event instanceof KeyboardEvent) {
      this.clearSelectionToDocument();
    }
  }

  // Deselect handler for explicit panel action
  onDeselectPanel(): void {
    this.clearSelectionToDocument();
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
      unique: false,
      clustered: false,
    };
    entity.indices = [...(entity.indices || []), newIndex];
    this.designService.updateEntity(entity.name, entity);
    this.navigateToIndex(newIndex);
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

  constructor() {
    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => this.syncSelectionFromRoute(params));

    // On load, if nothing is selected, show document inspector
    if (!this.inspectorSelection()) {
      this.designService.selectDocument();
    }
  }

  private syncSelectionFromRoute(params: ParamMap): void {
    const docId = params.get('docId') ?? 'current';
    const entityName = params.get('entityName');
    const propertyName = params.get('propertyName');
    const relationName = params.get('relationName');
    const indexName = params.get('indexName');

    if (!entityName) {
      this.designService.selectEntity(null);
      this.designService.selectProperty(null);
      this.designService.selectRelation(null);
      this.designService.selectIndex(null);
      this.selectionService.selectDocument(
        this.designService.getCurrentDocument()
      );
      this.designService.selectDocument();
      return;
    }

    const doc = this.designService.getCurrentDocument();
    const entity = doc.entities.get(asEntityName(entityName));
    if (!entity) {
      this.router.navigate(['/doc', docId, 'editor']);
      return;
    }

    this.designService.selectEntity(entity.name);
    this.selectionService.selectEntity(entity);

    if (propertyName !== null) {
      const index = entity.properties?.findIndex(
        (p) => p.name === propertyName
      );
      if (typeof index === 'number' && index >= 0) {
        const property = entity.properties[index];
        this.designService.selectProperty(property.name, index);
        this.selectionService.selectProperty(property, entity.name, index);
        return;
      }
      this.router.navigate(['/doc', docId, 'editor', 'entity', entity.name]);
      return;
    }

    if (relationName !== null) {
      const index = entity.relations?.findIndex((r) => r.name === relationName);
      if (typeof index === 'number' && index >= 0) {
        const relation = entity.relations[index];
        this.designService.selectRelation(relation.name, index);
        this.selectionService.selectRelation(relation, entity.name, index);
        return;
      }
      this.router.navigate(['/doc', docId, 'editor', 'entity', entity.name]);
      return;
    }

    if (indexName !== null) {
      const index = entity.indices?.findIndex((idx) => idx.name === indexName);
      if (typeof index === 'number' && index >= 0) {
        const indexDef = entity.indices[index];
        this.designService.selectIndex(index);
        this.selectionService.selectIndex(indexDef, entity.name, index);
        return;
      }
      this.router.navigate(['/doc', docId, 'editor', 'entity', entity.name]);
      return;
    }
  }

  isEntitySelected(): boolean {
    const selection = this.inspectorSelection();
    return selection?.type === 'entity';
  }

  onSelectEntity(): void {
    const currentEntity = this.entity;
    if (!currentEntity) return;
    this.navigateToEntity(currentEntity.name);
  }

  onSelectProperty(property: PropertyDefinition): void {
    this.navigateToProperty(property);
  }

  onSelectRelation(relation: RelationDefinition): void {
    this.navigateToRelation(relation);
  }

  onSelectIndex(indexDef: EntityIndexDefinition): void {
    this.navigateToIndex(indexDef);
  }

  navigateToEntity(entityName: string | null): void {
    if (!entityName) {
      const docId = this.getDocId();
      this.router.navigate(['/doc', docId, 'editor']);
      return;
    }
    const docId = this.getDocId();
    this.router.navigate(['/doc', docId, 'editor', 'entity', entityName]);
  }

  navigateToProperty(property: PropertyDefinition): void {
    const entity = this.entity;
    if (!entity) return;
    const ensuredName = this.ensurePropertyName(property, entity);
    if (!ensuredName) return;
    const docId = this.getDocId();
    this.router.navigate([
      '/doc',
      docId,
      'editor',
      'entity',
      entity.name,
      'property',
      ensuredName,
    ]);
  }

  navigateToRelation(relation: RelationDefinition): void {
    const entity = this.entity;
    if (!entity) return;
    const ensuredName = this.ensureRelationName(relation, entity);
    if (!ensuredName) return;
    const docId = this.getDocId();
    this.router.navigate([
      '/doc',
      docId,
      'editor',
      'entity',
      entity.name,
      'relation',
      ensuredName,
    ]);
  }

  navigateToIndex(indexDef: EntityIndexDefinition): void {
    const entity = this.entity;
    if (!entity) return;
    const ensuredName = this.ensureIndexName(indexDef, entity);
    if (!ensuredName) return;
    const docId = this.getDocId();
    this.router.navigate([
      '/doc',
      docId,
      'editor',
      'entity',
      entity.name,
      'index',
      ensuredName,
    ]);
  }

  private ensurePropertyName(
    property: PropertyDefinition,
    entity: EntityDefinition
  ): string | null {
    if (property?.name) return property.name;
    const normalized = asPropertyName(
      normalizeName(property?.displayName || 'property')
    );
    property.name = normalized;
    const idx = entity.properties.findIndex((p) => p === property);
    if (idx >= 0) {
      this.designService.updateProperty(entity.name, idx, property);
    }
    return property.name || null;
  }

  private ensureRelationName(
    relation: RelationDefinition,
    entity: EntityDefinition
  ): string | null {
    if (relation?.name) return relation.name;
    const normalized = normalizeName(relation?.displayName || 'relation');
    relation.name = normalized;
    const idx = entity.relations.findIndex((r) => r === relation);
    if (idx >= 0) {
      this.designService.updateRelation(entity.name, idx, relation);
    }
    return relation.name || null;
  }

  private ensureIndexName(
    indexDef: EntityIndexDefinition,
    entity: EntityDefinition
  ): string | null {
    if (indexDef?.name) return indexDef.name;
    const firstProp = indexDef.properties?.[0] || 'index';
    const normalized = normalizeName(`idx ${firstProp}`);
    indexDef.name = normalized;
    this.designService.updateEntity(entity.name, entity);
    return indexDef.name || null;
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

    const currentEntityName = this.route.snapshot.paramMap.get('entityName');
    const currentPropertyName =
      this.route.snapshot.paramMap.get('propertyName');
    const currentRelationName =
      this.route.snapshot.paramMap.get('relationName');
    const currentIndexName = this.route.snapshot.paramMap.get('indexName');

    if (selection.type === 'document') {
      // Document changes are already in the data object, no additional save needed
      // The document is passed by reference so changes are already applied
    } else if (selection.type === 'entity') {
      this.designService.updateEntity(selection.data.name, selection.data);
      if (currentEntityName && currentEntityName !== selection.data.name) {
        this.navigateToEntity(selection.data.name);
      }
    } else if (selection.type === 'property') {
      this.designService.updateProperty(
        selection.entityName,
        selection.index,
        selection.data
      );
      if (
        currentEntityName === selection.entityName &&
        currentPropertyName &&
        currentPropertyName !== selection.data.name
      ) {
        this.navigateToProperty(selection.data);
      }
    } else if (selection.type === 'relation') {
      this.designService.updateRelation(
        selection.entityName,
        selection.index,
        selection.data
      );
      if (
        currentEntityName === selection.entityName &&
        currentRelationName &&
        currentRelationName !== selection.data.name
      ) {
        this.navigateToRelation(selection.data);
      }
    } else if (selection.type === 'index') {
      this.updateIndex(selection);
      if (
        currentEntityName === selection.entityName &&
        currentIndexName &&
        currentIndexName !== selection.data.name
      ) {
        this.navigateToIndex(selection.data);
      }
    }
  }

  private updateIndex(
    selection: Extract<InspectorSelection, { type: 'index' }>
  ) {
    const entity = this.allEntities.find(
      (e) => e.name === selection.entityName
    );
    if (!entity || typeof selection.index !== 'number') return;

    const updatedIndices = (entity.indices || []).map((idx, i) =>
      i === selection.index ? selection.data : idx
    );
    this.designService.updateEntity(entity.name, {
      ...entity,
      indices: updatedIndices,
    });
  }

  onInspectorClose(): void {
    const docId = this.getDocId();
    const entityName = this.route.snapshot.paramMap.get('entityName');
    const propertyName = this.route.snapshot.paramMap.get('propertyName');
    const relationName = this.route.snapshot.paramMap.get('relationName');
    const indexName = this.route.snapshot.paramMap.get('indexName');

    if (propertyName || relationName || indexName) {
      if (entityName) {
        this.router.navigate(['/doc', docId, 'editor', 'entity', entityName]);
        return;
      }
    }

    if (entityName) {
      this.clearSelectionToDocument();
      return;
    }

    this.clearSelectionToDocument();
  }

  private getDocId(): string {
    return this.route.snapshot.paramMap.get('docId') ?? 'current';
  }

  private clearSelectionToDocument(): void {
    this.designService.selectEntity(null);
    this.designService.selectProperty(null);
    this.designService.selectRelation(null);
    this.designService.selectIndex(null);
    this.selectionService.selectDocument(
      this.designService.getCurrentDocument()
    );
    this.designService.selectDocument();
    const docId = this.getDocId();
    this.router.navigate(['/doc', docId, 'editor']);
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

  get allEntities(): EntityDefinition[] {
    const doc = this.designService.getCurrentDocument();
    return Array.from(doc.entities.values());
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
      isRequired: false,
      foreignKeyProperties: [],
      reverseRelationName: '',
      reverseRelationDisplayName: '',
      onDelete: 'restrict' as const,
      onUpdate: 'restrict' as const,
    };
    this.designService.addRelation(currentEntity.name, relation);
    this.navigateToRelation(relation);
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
    this.navigateToProperty(property);
  }
}
