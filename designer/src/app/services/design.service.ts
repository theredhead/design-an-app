import { Injectable, signal, computed, effect } from '@angular/core';
import {
  DesignDocument,
  EntityDefinition,
  PropertyDefinition,
  RelationDefinition,
  PropertyTypeDefinition,
  asEntityName,
  asPropertyTypeName,
  type PropertyTypeName,
} from '@platform/common';
import {
  DesignAction,
  DesignActions,
  DesignerState,
} from '../state/design.actions';
import { designReducer, initialDesignerState } from '../state/design.reducer';

export interface DocumentMetadata {
  id: string;
  name: string;
  description: string;
  lastModified: Date;
}

/**
 * Service for managing the active design document using state reducer pattern
 */
@Injectable({
  providedIn: 'root',
})
export class DesignService {
  private static readonly STORAGE_PREFIX = 'platform-designer-doc-';
  private static readonly METADATA_KEY = 'platform-designer-metadata';
  private static readonly CURRENT_DOC_KEY = 'platform-designer-current';

  // State signal
  private state = signal<DesignerState>(initialDesignerState);
  private currentDocumentId: string | null = null;

  // Computed signals
  readonly document = computed(() => this.state().document);
  readonly selectedEntity = computed(() => {
    const state = this.state();
    if (!state.selectedEntityName) return null;
    return (
      state.document.entities.get(asEntityName(state.selectedEntityName)) ||
      null
    );
  });
  readonly selectedPropertyName = computed(
    () => this.state().selectedPropertyName
  );
  readonly selectedRelationName = computed(
    () => this.state().selectedRelationName
  );
  readonly isDirty = computed(() => this.state().isDirty);

  constructor() {
    // Auto-load from localStorage on initialization
    this.loadCurrentDocument();

    // Auto-save to localStorage when document changes
    effect(() => {
      const doc = this.document();
      if (this.currentDocumentId) {
        this.saveDocument(this.currentDocumentId, doc);
      }
    });
  }

  /**
   * Dispatch an action to update state
   */
  private dispatch(action: DesignAction): void {
    const currentState = this.state();
    const newState = designReducer(currentState, action);
    this.state.set(newState);
  }

  /**
   * Get the current design document value
   */
  getCurrentDocument(): DesignDocument {
    return this.state().document;
  }

  /**
   * Get current state value
   */
  getCurrentState(): DesignerState {
    return this.state();
  }

  /**
   * Export the current document as JSON
   */
  exportDocument(): string {
    const doc = this.getCurrentDocument();
    const serializable = {
      ...doc,
      entities: Object.fromEntries(doc.entities),
      propertyTypes: Object.fromEntries(doc.propertyTypes),
    };
    return JSON.stringify(serializable, null, 2);
  }

  /**
   * Get all document metadata
   */
  getAllDocuments(): DocumentMetadata[] {
    try {
      const json = localStorage.getItem(DesignService.METADATA_KEY);
      if (json) {
        const metadata = JSON.parse(json) as DocumentMetadata[];
        return metadata.map((m) => ({
          ...m,
          lastModified: new Date(m.lastModified),
        }));
      }
    } catch (error) {
      console.error('Failed to load documents:', error);
    }
    return [];
  }

  /**
   * Save document metadata
   */
  private saveMetadata(metadata: DocumentMetadata[]): void {
    try {
      localStorage.setItem(
        DesignService.METADATA_KEY,
        JSON.stringify(metadata)
      );
    } catch (error) {
      console.error('Failed to save metadata:', error);
    }
  }

  /**
   * Save a specific document
   */
  private saveDocument(id: string, doc: DesignDocument): void {
    try {
      const serializable = {
        ...doc,
        entities: Object.fromEntries(doc.entities),
        propertyTypes: Object.fromEntries(doc.propertyTypes),
      };
      const json = JSON.stringify(serializable, null, 2);
      localStorage.setItem(DesignService.STORAGE_PREFIX + id, json);

      // Update metadata
      const metadata = this.getAllDocuments();
      const index = metadata.findIndex((m) => m.id === id);
      const meta: DocumentMetadata = {
        id,
        name: doc.name,
        description: doc.description,
        lastModified: new Date(),
      };

      if (index >= 0) {
        metadata[index] = meta;
      } else {
        metadata.push(meta);
      }
      this.saveMetadata(metadata);
    } catch (error) {
      console.error('Failed to save document:', error);
    }
  }

  /**
   * Load a specific document by ID
   */
  loadDocumentById(id: string): boolean {
    try {
      const json = localStorage.getItem(DesignService.STORAGE_PREFIX + id);
      if (json) {
        this.loadDocument(json);
        this.currentDocumentId = id;
        localStorage.setItem(DesignService.CURRENT_DOC_KEY, id);
        return true;
      }
    } catch (error) {
      console.error('Failed to load document:', error);
    }
    return false;
  }

  /**
   * Load the current/last active document
   */
  private loadCurrentDocument(): boolean {
    try {
      const currentId = localStorage.getItem(DesignService.CURRENT_DOC_KEY);
      if (currentId && this.loadDocumentById(currentId)) {
        return true;
      }

      // Try to load the first document if no current is set
      const docs = this.getAllDocuments();
      if (docs.length > 0) {
        return this.loadDocumentById(docs[0].id);
      }
    } catch (error) {
      console.error('Failed to load current document:', error);
    }
    return false;
  }

  /**
   * Create a new document
   */
  createDocument(name: string, description: string): string {
    const id = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const doc = new DesignDocument();
    doc.name = name;
    doc.description = description;
    doc.version = '1.0.0';

    this.newDocument(doc);
    this.currentDocumentId = id;
    this.saveDocument(id, doc);
    localStorage.setItem(DesignService.CURRENT_DOC_KEY, id);
    return id;
  }

  /**
   * Delete a document
   */
  deleteDocument(id: string): void {
    try {
      localStorage.removeItem(DesignService.STORAGE_PREFIX + id);
      const metadata = this.getAllDocuments().filter((m) => m.id !== id);
      this.saveMetadata(metadata);

      // If we deleted the current document, load another or create new
      if (this.currentDocumentId === id) {
        if (metadata.length > 0) {
          this.loadDocumentById(metadata[0].id);
        } else {
          this.currentDocumentId = null;
          localStorage.removeItem(DesignService.CURRENT_DOC_KEY);
        }
      }
    } catch (error) {
      console.error('Failed to delete document:', error);
    }
  }

  /**
   * Get current document ID
   */
  getCurrentDocumentId(): string | null {
    return this.currentDocumentId;
  }

  /**
   * Rename current document
   */
  renameCurrentDocument(name: string): void {
    if (this.currentDocumentId) {
      const doc = this.getCurrentDocument();
      doc.name = name;
      this.saveDocument(this.currentDocumentId, doc);
    }
  }

  /**
   * Create a new empty design document
   */
  newDocument(doc: DesignDocument): void {
    this.dispatch(DesignActions.loadDocument(doc));
  }

  /**
   * Mark document as saved
   */
  markSaved(): void {
    this.dispatch(DesignActions.markSaved());
  }

  /**
   * Mark document as modified
   */
  markModified(): void {
    this.dispatch(DesignActions.markModified());
  }

  /**
   * Load a design document from JSON
   */
  loadDocument(json: string): void {
    const parsed = JSON.parse(json);
    const doc = new DesignDocument();
    Object.assign(doc, parsed);

    // Reconstruct Maps from JSON
    const entitiesObj = (parsed.entities || {}) as Record<string, unknown>;
    doc.entities = new Map(
      Object.entries(entitiesObj).map(([k, v]) => [
        asEntityName(k),
        v as EntityDefinition,
      ])
    );
    const propertyTypesObj = (parsed.propertyTypes || {}) as Record<
      string,
      unknown
    >;
    doc.propertyTypes = new Map(
      Object.entries(propertyTypesObj).map(([k, v]) => [
        asPropertyTypeName(k),
        v as PropertyTypeDefinition,
      ]) as [PropertyTypeName, PropertyTypeDefinition][]
    );
    this.dispatch(DesignActions.loadDocument(doc));
  }

  /**
   * Select an entity for editing
   */
  selectEntity(name: string | null): void {
    this.dispatch(DesignActions.selectEntity(name));
  }

  /**
   * Select a property for editing
   */
  selectProperty(propertyName: string | null): void {
    this.dispatch(DesignActions.selectProperty(propertyName));
  }

  /**
   * Select a relation for editing
   */
  selectRelation(relationName: string | null): void {
    this.dispatch(DesignActions.selectRelation(relationName));
  }

  /**
   * Add a new entity to the design
   */
  addEntity(
    name: string,
    config?: {
      description?: string;
      audit?: boolean;
      history?: boolean;
      softDelete?: boolean;
      accessControl?: boolean;
    }
  ): void {
    this.dispatch(DesignActions.addEntity(name, config));
  }

  /**
   * Update an entity
   */
  updateEntity(name: string, entity: EntityDefinition): void {
    this.dispatch(DesignActions.updateEntity(name, entity));
  }

  /**
   * Delete an entity
   */
  deleteEntity(name: string): void {
    this.dispatch(DesignActions.deleteEntity(name));
  }

  /**
   * Add a property to an entity
   */
  addProperty(entityName: string, property: PropertyDefinition): void {
    this.dispatch(DesignActions.addProperty(entityName, property));
  }

  /**
   * Update a property
   */
  updateProperty(
    entityName: string,
    propertyIndex: number,
    property: PropertyDefinition
  ): void {
    this.dispatch(
      DesignActions.updateProperty(entityName, propertyIndex, property)
    );
  }

  /**
   * Delete a property
   */
  deleteProperty(entityName: string, propertyIndex: number): void {
    this.dispatch(DesignActions.deleteProperty(entityName, propertyIndex));
  }

  /**
   * Add a relation to an entity
   */
  addRelation(entityName: string, relation: RelationDefinition): void {
    this.dispatch(DesignActions.addRelation(entityName, relation));
  }

  /**
   * Update a relation
   */
  updateRelation(
    entityName: string,
    relationIndex: number,
    relation: RelationDefinition
  ): void {
    this.dispatch(
      DesignActions.updateRelation(entityName, relationIndex, relation)
    );
  }

  /**
   * Delete a relation
   */
  deleteRelation(entityName: string, relationIndex: number): void {
    this.dispatch(DesignActions.deleteRelation(entityName, relationIndex));
  }

  /**
   * Get all entity names
   */
  getEntityNames(): string[] {
    return Array.from(this.getCurrentDocument().entities.keys());
  }

  /**
   * Get all property type names
   */
  getPropertyTypeNames(): string[] {
    return Array.from(this.getCurrentDocument().propertyTypes.keys());
  }
}
