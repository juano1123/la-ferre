import * as bcrypt from 'bcrypt';

export function compareHash(input: string, hash: string): boolean {
  return bcrypt.compareSync(input, hash);
}
