import { NumericTransformer } from './numeric.transformer';

describe('NumericTransformer', () => {
  const transformer = new NumericTransformer();

  describe('to', () => {
    it('should keep numeric values unchanged', () => {
      expect(transformer.to(0)).toBe(0);
      expect(transformer.to(12.345)).toBe(12.345);
    });

    it('should keep null as null', () => {
      expect(transformer.to(null)).toBeNull();
    });

    it('should keep undefined as undefined so column defaults apply', () => {
      expect(transformer.to(undefined)).toBeUndefined();
    });
  });

  describe('from', () => {
    it('should parse numeric strings returned by the database', () => {
      expect(transformer.from('12.345')).toBe(12.345);
    });

    it('should keep numbers unchanged', () => {
      expect(transformer.from(12.345)).toBe(12.345);
    });

    it('should return null for null, undefined and invalid values', () => {
      expect(transformer.from(null)).toBeNull();
      expect(transformer.from(undefined)).toBeNull();
      expect(transformer.from('not-a-number')).toBeNull();
    });
  });
});
