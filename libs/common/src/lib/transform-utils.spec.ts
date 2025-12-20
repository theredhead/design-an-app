import { SchemaTransformer } from './transform-utils';
import { createInitialDesignDocument } from './design-document';

describe('SchemaTransformer', () => {
  describe('generateSchema', () => {
    it('should generate PostgreSQL schema', () => {
      const doc = createInitialDesignDocument();
      const transformer = new SchemaTransformer('postgresql');
      const schema = transformer.generateSchema(doc);

      expect(schema).toContain('CREATE TABLE');
      expect(schema).toBeTruthy();
    });

    it('should generate MySQL schema', () => {
      const doc = createInitialDesignDocument();
      const transformer = new SchemaTransformer('mysql');
      const schema = transformer.generateSchema(doc);

      expect(schema).toContain('CREATE TABLE');
      expect(schema).toBeTruthy();
    });

    it('should include primary key column', () => {
      const doc = createInitialDesignDocument();
      const transformer = new SchemaTransformer('postgresql');
      const schema = transformer.generateSchema(doc);

      expect(schema).toContain(doc.rowIdentityName);
    });

    it('should include audit columns when entity has audit flag', () => {
      const doc = createInitialDesignDocument();
      const transformer = new SchemaTransformer('postgresql');
      const schema = transformer.generateSchema(doc);

      // Member entity has audit enabled
      expect(schema).toContain('createdAt');
      expect(schema).toContain('updatedAt');
    });

    it('should include soft delete columns when entity has softDelete flag', () => {
      const doc = createInitialDesignDocument();
      const transformer = new SchemaTransformer('postgresql');
      const schema = transformer.generateSchema(doc);

      // Member entity has softDelete enabled
      expect(schema).toContain('isDeleted');
      expect(schema).toContain('deletedAt');
    });
  });
});
