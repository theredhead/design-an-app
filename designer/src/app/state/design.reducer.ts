import { DesignDocumentFactory, asEntityName } from '@platform/common';
import type { EntityDefinition } from '@platform/common';
import { DesignActionType } from './design.actions';
import type { DesignAction, DesignerState } from './design.actions';

/**
 * Initial state
 */
export const initialDesignerState: DesignerState = {
  document: DesignDocumentFactory.createInitial(),
  selectedEntityName: null,
  selectedPropertyName: null,
  selectedRelationName: null,
  selectedIndex: null,
  isDirty: false,
  lastSaved: null,
};

/**
 * Main reducer function
 */
export function designReducer(
  state: DesignerState = initialDesignerState,
  action: DesignAction
): DesignerState {
  switch (action.type) {
    case DesignActionType.NEW_DOCUMENT: {
      const document = DesignDocumentFactory.createWithDefaults(
        action.payload.name,
        action.payload.description
      );
      return {
        ...state,
        document,
        selectedEntityName: null,
        selectedPropertyName: null,
        selectedRelationName: null,
        isDirty: true,
        lastSaved: null,
      };
    }

    case DesignActionType.LOAD_DOCUMENT: {
      return {
        ...state,
        document: action.payload.document,
        selectedEntityName: null,
        selectedPropertyName: null,
        selectedRelationName: null,
        isDirty: false,
        lastSaved: new Date(),
      };
    }

    case DesignActionType.ADD_ENTITY: {
      const entityName = asEntityName(action.payload.name);
      const entity: EntityDefinition = {
        displayName: action.payload.displayName || action.payload.name,
        name: entityName,
        description: action.payload.config?.description || '',
        properties: [],
        relations: [],
        indices: [],
        isRootEntity: false,
        isSystemEntity: false,
        audit: action.payload.config?.audit || false,
        history: action.payload.config?.history || false,
        softDelete: action.payload.config?.softDelete || false,
        accessControl: action.payload.config?.accessControl || false,
        toStringFormat: '',
        abstract: !!action.payload.config?.abstract,
        embedded: !!action.payload.config?.embedded,
      };
      // Enforce mutual exclusivity
      if (entity.abstract) entity.embedded = false;
      if (entity.embedded) entity.abstract = false;

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, entity);

      return {
        ...state,
        document: newDocument,
        selectedEntityName: action.payload.name,
        isDirty: true,
      };
    }

    case DesignActionType.UPDATE_ENTITY: {
      const entityName = asEntityName(action.payload.name);
      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };

      const existingKey = Array.from(newDocument.entities.entries()).find(
        ([, entity]) => entity === action.payload.entity
      )?.[0];
      const selectedKey =
        state.selectedEntityName &&
        state.selectedEntityName !== action.payload.name &&
        newDocument.entities.has(asEntityName(state.selectedEntityName))
          ? asEntityName(state.selectedEntityName)
          : null;
      const renameSourceKey = existingKey ?? selectedKey;

      if (renameSourceKey && renameSourceKey !== entityName) {
        newDocument.entities.delete(renameSourceKey);
      }
      newDocument.entities.set(entityName, action.payload.entity);

      return {
        ...state,
        document: newDocument,
        selectedEntityName:
          state.selectedEntityName &&
          renameSourceKey &&
          state.selectedEntityName === renameSourceKey
            ? action.payload.name
            : state.selectedEntityName,
        isDirty: true,
      };
    }

    case DesignActionType.DELETE_ENTITY: {
      const entityName = asEntityName(action.payload.name);
      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.delete(entityName);

      return {
        ...state,
        document: newDocument,
        selectedEntityName:
          state.selectedEntityName === action.payload.name
            ? null
            : state.selectedEntityName,
        isDirty: true,
      };
    }

    case DesignActionType.SELECT_ENTITY: {
      return {
        ...state,
        selectedEntityName: action.payload.name,
        selectedPropertyName: null,
        selectedRelationName: null,
        selectedIndex: null,
      };
    }

    case DesignActionType.SELECT_PROPERTY: {
      return {
        ...state,
        selectedPropertyName: action.payload.name,
        selectedRelationName: null,
        selectedIndex: null,
      };
    }

    case DesignActionType.SELECT_RELATION: {
      return {
        ...state,
        selectedRelationName: action.payload.name,
        selectedPropertyName: null,
        selectedIndex: null,
      };
    }
    case DesignActionType.SELECT_INDEX: {
      return {
        ...state,
        selectedIndex: action.payload.index,
        selectedPropertyName: null,
        selectedRelationName: null,
      };
    }

    case DesignActionType.ADD_PROPERTY: {
      const entityName = asEntityName(action.payload.entityName);
      const entity = state.document.entities.get(entityName);
      if (!entity) return state;

      const updatedEntity = {
        ...entity,
        properties: [...entity.properties, action.payload.property],
      };

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, updatedEntity);

      return {
        ...state,
        document: newDocument,
        isDirty: true,
      };
    }

    case DesignActionType.UPDATE_PROPERTY: {
      const entityName = asEntityName(action.payload.entityName);
      const entity = state.document.entities.get(entityName);
      if (!entity || !entity.properties[action.payload.propertyIndex]) {
        return state;
      }

      const updatedProperties = [...entity.properties];
      updatedProperties[action.payload.propertyIndex] = action.payload.property;

      const updatedEntity = {
        ...entity,
        properties: updatedProperties,
      };

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, updatedEntity);

      return {
        ...state,
        document: newDocument,
        isDirty: true,
      };
    }

    case DesignActionType.DELETE_PROPERTY: {
      const entityName = asEntityName(action.payload.entityName);
      const entity = state.document.entities.get(entityName);
      if (!entity) return state;

      const updatedProperties = entity.properties.filter(
        (prop, i) => i !== action.payload.propertyIndex
      );

      const updatedEntity = {
        ...entity,
        properties: updatedProperties,
      };

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, updatedEntity);

      return {
        ...state,
        document: newDocument,
        isDirty: true,
      };
    }

    case DesignActionType.ADD_RELATION: {
      const entityName = asEntityName(action.payload.entityName);
      const entity = state.document.entities.get(entityName);
      if (!entity) return state;

      const updatedEntity = {
        ...entity,
        relations: [...entity.relations, action.payload.relation],
      };

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, updatedEntity);

      return {
        ...state,
        document: newDocument,
        isDirty: true,
      };
    }

    case DesignActionType.UPDATE_RELATION: {
      const entityName = asEntityName(action.payload.entityName);
      const entity = state.document.entities.get(entityName);
      if (!entity || !entity.relations[action.payload.relationIndex]) {
        return state;
      }

      const updatedRelations = [...entity.relations];
      updatedRelations[action.payload.relationIndex] = action.payload.relation;

      const updatedEntity = {
        ...entity,
        relations: updatedRelations,
      };

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, updatedEntity);

      return {
        ...state,
        document: newDocument,
        isDirty: true,
      };
    }

    case DesignActionType.DELETE_RELATION: {
      const entityName = asEntityName(action.payload.entityName);
      const entity = state.document.entities.get(entityName);
      if (!entity) return state;

      const updatedRelations = entity.relations.filter(
        (rel, i) => i !== action.payload.relationIndex
      );

      const updatedEntity = {
        ...entity,
        relations: updatedRelations,
      };

      const newDocument = {
        ...state.document,
        entities: new Map(state.document.entities),
      };
      newDocument.entities.set(entityName, updatedEntity);

      return {
        ...state,
        document: newDocument,
        isDirty: true,
      };
    }

    case DesignActionType.MARK_SAVED: {
      return {
        ...state,
        isDirty: false,
        lastSaved: new Date(),
      };
    }

    case DesignActionType.MARK_MODIFIED: {
      return {
        ...state,
        isDirty: true,
      };
    }

    default:
      return state;
  }
}
