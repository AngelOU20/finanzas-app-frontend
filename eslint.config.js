import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: [
      'src/theme/**/*.{js,jsx}',
      'src/layouts/**/*.{js,jsx}',
      'src/components/**/*.{js,jsx}',
      'src/sections/**/*.{js,jsx}',
      'src/_mock/**/*.{js,jsx}',
      'src/assets/**/*.{js,jsx}',
      'src/utils/format-time.js',
      'src/utils/format-number.js',
    ],
    rules: {
      'react-refresh/only-export-components': 'off',
      'no-unused-vars': 'off',
      'no-useless-assignment': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/incompatible-library': 'off',
      'react-hooks/error-boundaries': 'off',
    },
  },
  {
    files: ['src/features/**/routes.jsx', 'src/routes/**/*.{js,jsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    // react-hook-form interactúa mal con el React Compiler — el warning
    // es noise (no es bug). Lo silenciamos en pages/components que usan
    // forms con RHF.
    files: ['src/features/**/pages/**/*.jsx', 'src/features/**/components/**/*.jsx'],
    rules: {
      'react-hooks/incompatible-library': 'off',
    },
  },
])
