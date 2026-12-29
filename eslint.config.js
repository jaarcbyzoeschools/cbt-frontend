import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Shown as a warning, not an error, for now. Most of these are the
      // usual "load data when the page opens" pattern (the loader sets
      // isLoading before its request) or "clear the subject list when
      // the class changes". They work; React just prefers a pattern that
      // saves one redraw. Fix them as each page is reworked, then set
      // this back to 'error'.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])
