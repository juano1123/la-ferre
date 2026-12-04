export class NumericTransformer {
  to(value?: number | null): number | null | undefined {
    if (value === null) return null;
    return value;
  }

  from(value?: string | number | null): number | null {
    if (value === null || value === undefined) return null;
    if (typeof value === 'number') return value;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
}

export const numericTransformer = new NumericTransformer();
