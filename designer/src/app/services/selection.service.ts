import { Injectable, signal } from '@angular/core';

import type {
  EntityDefinition,
  PropertyDefinition,
  RelationDefinition,
  EntityIndexDefinition,
  DesignDocument,
} from '@platform/common';
import type { InspectorSelection } from '../components/inspector-selection.model';

export type SelectionType = InspectorSelection | { type: 'none' };

@Injectable({ providedIn: 'root' })
export class SelectionService {
  readonly selection = signal<InspectorSelection | null>(null);

  selectEntity(entity: EntityDefinition, index?: number) {
    console.debug('[SelectionService] selectEntity', entity);
    this.selection.set({
      type: 'entity',
      data: entity,
      entityName: entity.name,
      index,
    });
  }

  selectProperty(
    property: PropertyDefinition,
    entityName?: string,
    index?: number
  ) {
    console.debug('[SelectionService] selectProperty', property);
    this.selection.set({
      type: 'property',
      data: property,
      entityName: entityName ?? '',
      index: typeof index === 'number' ? index : -1,
    });
  }

  selectRelation(
    relation: RelationDefinition,
    entityName?: string,
    index?: number
  ) {
    console.debug('[SelectionService] selectRelation', relation);
    this.selection.set({
      type: 'relation',
      data: relation,
      entityName: entityName ?? '',
      index: typeof index === 'number' ? index : -1,
    });
  }

  selectDocument(document: DesignDocument) {
    console.debug('[SelectionService] selectDocument');
    this.selection.set({
      type: 'document',
      data: document,
    });
  }

  selectIndex(
    indexDef: EntityIndexDefinition,
    entityName?: string,
    index?: number
  ) {
    console.debug('[SelectionService] selectIndex', indexDef);
    this.selection.set({
      type: 'index',
      data: indexDef,
      entityName: entityName ?? '',
      index: typeof index === 'number' ? index : -1,
    });
  }

  clear() {
    console.debug('[SelectionService] clear selection');
    this.selection.set(null);
  }
}
