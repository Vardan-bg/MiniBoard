import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import { globalIgnores } from 'eslint/config';

export default [
  globalIgnores([
    '**/node_modules/',
    '**/dist/',
    '**/build/',
    '**/.next/',
    '**/coverage/',
    '**/out/',
  ]),

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['**/*.{config,conf}.{js,cjs,mjs,ts}'],
    languageOptions: {
      globals: globals.node,
    },
  },

  {
    files: ['apps/web/src/**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: [
      'apps/api/src/**/*.{js,jsx,ts,tsx}',
      'apps/worker/src/**/*.{js,jsx,ts,tsx}',
      'packages/*/src/**/*.{js,jsx,ts,tsx}',
    ],
    languageOptions: {
      globals: globals.node,
    },
  },
];
