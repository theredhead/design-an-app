import {
  DesignDocument,
  EntityDefinition,
  PropertyDefinition,
  RelationDefinition,
} from '@platform/common';

/**
 * State interface for the designer
 */

export interface DesignerState {
  document: DesignDocument;
  selectedEntityName: string | null;
  selectedPropertyName: string | null;
  selectedRelationName: string | null;
  selectedIndex: number | null;
  isDirty: boolean;
  lastSaved: Date | null;
}

/**
 * Action types for state management
 */
export enum DesignActionType {
  // Document actions
  NEW_DOCUMENT = '[Design] New Document',
  LOAD_DOCUMENT = '[Design] Load Document',
  EXPORT_DOCUMENT = '[Design] Export Document',
  MARK_SAVED = '[Design] Mark Saved',
  MARK_MODIFIED = '[Design] Mark Modified',

  // Entity actions
  ADD_ENTITY = '[Design] Add Entity',
  UPDATE_ENTITY = '[Design] Update Entity',
  DELETE_ENTITY = '[Design] Delete Entity',
  SELECT_ENTITY = '[Design] Select Entity',

  // Property actions
  ADD_PROPERTY = '[Design] Add Property',
  UPDATE_PROPERTY = '[Design] Update Property',
  DELETE_PROPERTY = '[Design] Delete Property',
  SELECT_PROPERTY = '[Design] Select Property',

  // Relation actions
  ADD_RELATION = '[Design] Add Relation',
  UPDATE_RELATION = '[Design] Update Relation',
  DELETE_RELATION = '[Design] Delete Relation',
  SELECT_RELATION = '[Design] Select Relation',

  // Index actions
  SELECT_INDEX = '[Design] Select Index',
}

export interface SelectIndexAction {
  type: DesignActionType.SELECT_INDEX;
  payload: { index: number | null };
}

/**
 * Action interfaces
 */
export interface NewDocumentAction {
  type: DesignActionType.NEW_DOCUMENT;
  payload: { name: string; description: string };
}

export interface LoadDocumentAction {
  type: DesignActionType.LOAD_DOCUMENT;
  payload: { document: DesignDocument };
}

export interface AddEntityAction {
  type: DesignActionType.ADD_ENTITY;
  payload: {
    displayName?: string;
    name: string;
    config?: {
      description?: string;
      audit?: boolean;
      history?: boolean;
      softDelete?: boolean;
      accessControl?: boolean;
      abstract?: boolean;
      embedded?: boolean;
    };
  };
}

export interface UpdateEntityAction {
  type: DesignActionType.UPDATE_ENTITY;
  payload: {
    name: string;
    entity: EntityDefinition;
  };
}

export interface DeleteEntityAction {
  type: DesignActionType.DELETE_ENTITY;
  payload: { name: string };
}

export interface SelectEntityAction {
  type: DesignActionType.SELECT_ENTITY;
  payload: { name: string | null };
}

export interface AddPropertyAction {
  type: DesignActionType.ADD_PROPERTY;
  payload: {
    entityName: string;
    property: PropertyDefinition;
  };
}

export interface UpdatePropertyAction {
  type: DesignActionType.UPDATE_PROPERTY;
  payload: {
    entityName: string;
    propertyIndex: number;
    property: PropertyDefinition;
  };
}

export interface DeletePropertyAction {
  type: DesignActionType.DELETE_PROPERTY;
  payload: {
    entityName: string;
    propertyIndex: number;
  };
}

export interface SelectPropertyAction {
  type: DesignActionType.SELECT_PROPERTY;
  payload: { name: string | null };
}

export interface AddRelationAction {
  type: DesignActionType.ADD_RELATION;
  payload: {
    entityName: string;
    relation: RelationDefinition;
  };
}

export interface UpdateRelationAction {
  type: DesignActionType.UPDATE_RELATION;
  payload: {
    entityName: string;
    relationIndex: number;
    relation: RelationDefinition;
  };
}

export interface DeleteRelationAction {
  type: DesignActionType.DELETE_RELATION;
  payload: {
    entityName: string;
    relationIndex: number;
  };
}

export interface SelectRelationAction {
  type: DesignActionType.SELECT_RELATION;
  payload: { name: string | null };
}

export interface MarkSavedAction {
  type: DesignActionType.MARK_SAVED;
}

export interface MarkModifiedAction {
  type: DesignActionType.MARK_MODIFIED;
}

/**
 * Union type of all actions
 */
export type DesignAction =
  | NewDocumentAction
  | LoadDocumentAction
  | AddEntityAction
  | UpdateEntityAction
  | DeleteEntityAction
  | SelectEntityAction
  | AddPropertyAction
  | UpdatePropertyAction
  | DeletePropertyAction
  | SelectPropertyAction
  | AddRelationAction
  | UpdateRelationAction
  | DeleteRelationAction
  | SelectRelationAction
  | SelectIndexAction
  | MarkSavedAction
  | MarkModifiedAction;

/**
 * Action creators
 */
export const DesignActions = {
  selectIndex: (index: number | null): SelectIndexAction => ({
    type: DesignActionType.SELECT_INDEX,
    payload: { index },
  }),
  newDocument: (name: string, description: string): NewDocumentAction => ({
    type: DesignActionType.NEW_DOCUMENT,
    payload: { name, description },
  }),

  loadDocument: (document: DesignDocument): LoadDocumentAction => ({
    type: DesignActionType.LOAD_DOCUMENT,
    payload: { document },
  }),

  addEntity: (
    name: string,
    config?: {
      description?: string;
      audit?: boolean;
      history?: boolean;
      softDelete?: boolean;
      accessControl?: boolean;
      abstract?: boolean;
      embedded?: boolean;
      versioned?: boolean;
    }
  ): AddEntityAction => ({
    type: DesignActionType.ADD_ENTITY,
    payload: { name, config },
  }),

  updateEntity: (
    name: string,
    entity: EntityDefinition
  ): UpdateEntityAction => ({
    type: DesignActionType.UPDATE_ENTITY,
    payload: { name, entity },
  }),

  deleteEntity: (name: string): DeleteEntityAction => ({
    type: DesignActionType.DELETE_ENTITY,
    payload: { name },
  }),

  selectEntity: (name: string | null): SelectEntityAction => ({
    type: DesignActionType.SELECT_ENTITY,
    payload: { name },
  }),

  addProperty: (
    entityName: string,
    property: PropertyDefinition
  ): AddPropertyAction => ({
    type: DesignActionType.ADD_PROPERTY,
    payload: { entityName, property },
  }),

  updateProperty: (
    entityName: string,
    propertyIndex: number,
    property: PropertyDefinition
  ): UpdatePropertyAction => ({
    type: DesignActionType.UPDATE_PROPERTY,
    payload: { entityName, propertyIndex, property },
  }),

  deleteProperty: (
    entityName: string,
    propertyIndex: number
  ): DeletePropertyAction => ({
    type: DesignActionType.DELETE_PROPERTY,
    payload: { entityName, propertyIndex },
  }),

  selectProperty: (name: string | null): SelectPropertyAction => ({
    type: DesignActionType.SELECT_PROPERTY,
    payload: { name },
  }),

  addRelation: (
    entityName: string,
    relation: RelationDefinition
  ): AddRelationAction => ({
    type: DesignActionType.ADD_RELATION,
    payload: { entityName, relation },
  }),

  updateRelation: (
    entityName: string,
    relationIndex: number,
    relation: RelationDefinition
  ): UpdateRelationAction => ({
    type: DesignActionType.UPDATE_RELATION,
    payload: { entityName, relationIndex, relation },
  }),

  deleteRelation: (
    entityName: string,
    relationIndex: number
  ): DeleteRelationAction => ({
    type: DesignActionType.DELETE_RELATION,
    payload: { entityName, relationIndex },
  }),

  selectRelation: (name: string | null): SelectRelationAction => ({
    type: DesignActionType.SELECT_RELATION,
    payload: { name },
  }),

  markSaved: (): MarkSavedAction => ({
    type: DesignActionType.MARK_SAVED,
  }),

  markModified: (): MarkModifiedAction => ({
    type: DesignActionType.MARK_MODIFIED,
  }),
};
