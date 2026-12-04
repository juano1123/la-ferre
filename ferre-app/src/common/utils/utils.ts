/**
 * Creates a new object with one or more properties omitted.
 *
 * @template T The type of the input object.
 * @template K The type of the keys to omit.
 * @param obj The input object.
 * @param keys An array of keys to omit.
 * @returns A new object with the specified properties omitted.
 */
export function omit<T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj };
  keys.forEach((key) => {
    delete result[key];
  });
  return result;
}
