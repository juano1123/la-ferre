import eslint from '@eslint/js';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';
import prettier from 'eslint-plugin-prettier';
import globals from 'globals';

export default [
  eslint.configs.recommended,
  {
    files: ['**/*.ts'],
    ignores: [
      'src/database/migrations/*.ts',
      'src/config/database/orm.ts',
      'src/config/database/seedConfig.ts',
      'src/main.ts',
      'src/generated/i18n.generated.ts',
    ],
    languageOptions: {
      parser: tsparser,
      parserOptions: { project: './tsconfig.json', tsconfigRootDir: process.cwd(), sourceType: 'module' },
      globals: { ...globals.node, ...globals.jest, NodeJS: true, Express: true, AWS: true },
    },
    plugins: { '@typescript-eslint': tseslint, prettier: prettier },
    rules: {
      ...tseslint.configs.recommended.rules,
      '@typescript-eslint/interface-name-prefix': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
];
