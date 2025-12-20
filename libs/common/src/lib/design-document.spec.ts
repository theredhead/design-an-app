import { createInitialDesignDocument } from './design-document';

describe('Design Document', () => {
  describe('createInitialDesignDocument', () => {
    it('should create a design document with initial entities', () => {
      const doc = createInitialDesignDocument();

      expect(doc.name).toBe('Platform Design');
      expect(doc.entities.size).toBeGreaterThan(0);
      expect(doc.propertyTypes.size).toBeGreaterThan(0);
    });

    it('should include Member entity', () => {
      const doc = createInitialDesignDocument();
      const member = doc.entities.get('Member' as any);

      expect(member).toBeDefined();
      expect(member?.isSystemEntity).toBe(true);
      expect(member?.audit).toBe(true);
      expect(member?.softDelete).toBe(true);
    });

    it('should include Group entity', () => {
      const doc = createInitialDesignDocument();
      const group = doc.entities.get('Group' as any);

      expect(group).toBeDefined();
      expect(group?.isSystemEntity).toBe(true);
    });

    it('should include property types', () => {
      const doc = createInitialDesignDocument();

      expect(doc.propertyTypes.has('string' as any)).toBe(true);
      expect(doc.propertyTypes.has('email' as any)).toBe(true);
      expect(doc.propertyTypes.has('datetime' as any)).toBe(true);
      expect(doc.propertyTypes.has('boolean' as any)).toBe(true);
    });
  });
});
