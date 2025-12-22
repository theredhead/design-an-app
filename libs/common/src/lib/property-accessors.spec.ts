import {
  StringAccessor,
  EmailAccessor,
  DateTimeAccessor,
  BooleanAccessor,
  NumberAccessor,
} from './property-accessors';

describe('Property Accessors', () => {
  describe('StringAccessor', () => {
    it('should validate string values', () => {
      const accessor = new StringAccessor();
      expect(accessor.validate('test')).toBe(true);
      expect(accessor.validate(123 as unknown as string)).toBe(false);
    });

    it('should return null as default value', () => {
      const accessor = new StringAccessor();
      expect(accessor.getDefaultValue()).toBe(null);
    });
  });

  describe('EmailAccessor', () => {
    it('should validate email addresses', () => {
      const accessor = new EmailAccessor();
      expect(accessor.validate('test@example.com')).toBe(true);
      expect(accessor.validate('invalid-email')).toBe(false);
      expect(accessor.validate('test@')).toBe(false);
    });

    it('should throw error when writing invalid email', () => {
      const accessor = new EmailAccessor();
      expect(() => accessor.write({}, 'email', 'invalid')).toThrow();
    });
  });

  describe('DateTimeAccessor', () => {
    it('should validate Date objects', () => {
      const accessor = new DateTimeAccessor();
      expect(accessor.validate(new Date())).toBe(true);
      expect(accessor.validate(new Date('invalid'))).toBe(false);
      expect(accessor.validate('2023-01-01' as unknown as Date)).toBe(false);
    });
  });

  describe('BooleanAccessor', () => {
    it('should validate boolean values', () => {
      const accessor = new BooleanAccessor();
      expect(accessor.validate(true)).toBe(true);
      expect(accessor.validate(false)).toBe(true);
      expect(accessor.validate('true' as unknown as boolean)).toBe(false);
    });

    it('should return false as default value', () => {
      const accessor = new BooleanAccessor();
      expect(accessor.getDefaultValue()).toBe(false);
    });
  });

  describe('NumberAccessor', () => {
    it('should validate number values', () => {
      const accessor = new NumberAccessor();
      expect(accessor.validate(123)).toBe(true);
      expect(accessor.validate(0)).toBe(true);
      expect(accessor.validate(NaN)).toBe(false);
      expect(accessor.validate('123' as unknown as number)).toBe(false);
    });
  });
});
