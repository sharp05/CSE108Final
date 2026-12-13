import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  // Skip code downloaded from Animate UI and React Bits
  globalIgnores([
    'src/components/animate-ui',
    'src/components/react-bits',
    'src/hooks/use-controlled-state.jsx',
    'src/hooks/use-is-in-view.jsx',
    'src/lib/get-strict-context.jsx',
  ]),
  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]);
