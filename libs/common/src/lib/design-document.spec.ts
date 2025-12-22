import { DesignDocumentFactory } from './design-document.factory';
import { asEntityName, asPropertyTypeName } from './design-document';

describe('Design Document', () => {
  describe('DesignDocumentFactory.createInitial', () => {
    it('should create a design document with initial entities', () => {
      const doc = DesignDocumentFactory.createInitial();

      expect(doc.name).toBe('Platform Design');
      expect(doc.entities.size).toBeGreaterThan(0);
      expect(doc.propertyTypes.size).toBeGreaterThan(0);
    });

    it('should include Member entity', () => {
      const doc = DesignDocumentFactory.createInitial();
      const member = doc.entities.get(asEntityName('Member'));

      expect(member).toBeDefined();
      expect(member?.isSystemEntity).toBe(true);
      expect(member?.audit).toBe(true);
      expect(member?.softDelete).toBe(true);
    });

    it('should include Group entity', () => {
      const doc = DesignDocumentFactory.createInitial();
      const group = doc.entities.get(asEntityName('Group'));

      expect(group).toBeDefined();
      expect(group?.isSystemEntity).toBe(true);
    });

    it('should include property types', () => {
      const doc = DesignDocumentFactory.createInitial();

      expect(doc.propertyTypes.has(asPropertyTypeName('string'))).toBe(true);
      expect(doc.propertyTypes.has(asPropertyTypeName('email'))).toBe(true);
      expect(doc.propertyTypes.has(asPropertyTypeName('datetime'))).toBe(true);
      expect(doc.propertyTypes.has(asPropertyTypeName('boolean'))).toBe(true);
    });
  });
});
