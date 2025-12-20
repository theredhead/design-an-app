import {
  DesignDocument,
  DesignDocumentBuilder,
  EntityDefinition,
  asEntityName,
  createInitialDesignDocument,
} from '@platform/common';
import {
  DesignAction,
  DesignActionType,
  DesignerState,
} from './design.actions';

/**
 * Initial state
 */
export const initialDesignerState: DesignerState = {
  document: createInitialDesignDocument(),
  selectedEntityName: null,
  selectedPropertyName: null,
  selectedRelationName: null,
  isDirty: false,
  lastSaved: null,
};

/**
 * Create a new empty design document
 */
function createNewDocument(name: string, description: string): DesignDocument {
  const builder = new DesignDocumentBuilder(name, description);

  // Add standard property types
  builder
    .addPropertyType('string', 'Text string', 'StringAccessor')
    .addPropertyType('email', 'Email address', 'EmailAccessor')
    .addPropertyType('datetime', 'Date and time', 'DateTimeAccessor')
    .addPropertyType('boolean', 'True or false', 'BooleanAccessor')
    .addPropertyType('number', 'Numeric value', 'NumberAccessor')
    .addPropertyType('json', 'JSON object', 'JsonAccessor');

  return builder.build();
}

/**
 * Main reducer function
 */
export function designReducer(
  state: DesignerState = initialDesignerState,
  action: DesignAction
): DesignerState {
  switch (action.type) {
    case DesignActionType.NEW_DOCUMENT: {
      const document = createNewDocument(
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
      newDocument.entities.set(entityName, action.payload.entity);

      return {
        ...state,
        document: newDocument,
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
      };
    }

    case DesignActionType.SELECT_PROPERTY: {
      return {
        ...state,
        selectedPropertyName: action.payload.name,
        selectedRelationName: null,
      };
    }

    case DesignActionType.SELECT_RELATION: {
      return {
        ...state,
        selectedRelationName: action.payload.name,
        selectedPropertyName: null,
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
        (_, i) => i !== action.payload.propertyIndex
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
        (_, i) => i !== action.payload.relationIndex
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
