// InspectorSelection type for inspector-panel and entity-editor communication
import type {
  DesignDocument,
  EntityDefinition,
  EntityIndexDefinition,
  PropertyDefinition,
  RelationDefinition,
} from '@platform/common';

export type InspectorSelection =
  | {
      type: 'entity';
      data: EntityDefinition;
      entityName?: string;
      index?: number;
    }
  | {
      type: 'property';
      data: PropertyDefinition;
      entityName: string;
      index: number;
    }
  | {
      type: 'relation';
      data: RelationDefinition;
      entityName: string;
      index: number;
    }
  | {
      type: 'index';
      data: EntityIndexDefinition;
      entityName: string;
      index: number;
    }
  | { type: 'document'; data: DesignDocument };
