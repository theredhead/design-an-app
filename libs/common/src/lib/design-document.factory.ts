import { DesignDocument, createInitialDesignDocument } from './design-document';

/**
 * Factory helpers for creating design documents with the platform defaults
 * (system entities, property types, naming conventions, etc.).
 */
export class DesignDocumentFactory {
  /**
   * Creates the default seeded design document used across the platform.
   * Includes system entities and the standard property types.
   */
  static createInitial(): DesignDocument {
    return createInitialDesignDocument();
  }

  /**
   * Creates a new design document initialized with the platform defaults
   * and overrides the name/description for the caller.
   */
  static createWithDefaults(name: string, description: string): DesignDocument {
    const doc = createInitialDesignDocument();
    doc.name = name;
    doc.description = description;
    doc.version = doc.version || '1.0.0';
    return doc;
  }
}
