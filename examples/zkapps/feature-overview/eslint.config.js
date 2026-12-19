import js from '@eslint/js';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import o1js from 'eslint-plugin-o1js';
import globals from 'globals';

export default [
  js.configs.recommended,
  ...tsPlugin.configs['flat/recommended'],
  {
    files: ['**/*.ts'],
    plugins: { o1js },
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      ...o1js.configs.recommended.rules,
      'no-constant-condition': 'off',
      'prefer-const': 'off',
      // A warning, as in typescript-eslint 5's recommended set.
      '@typescript-eslint/no-unused-vars': 'warn',
    },
  },
];
