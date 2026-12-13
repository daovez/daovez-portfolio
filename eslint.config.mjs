import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import ts from 'typescript-eslint';

export default [
  { ignores:['dist/**','node_modules/**','.astro/**','.audit/**','public/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions:{ globals:{
      console:'readonly', process:'readonly', Buffer:'readonly', URL:'readonly',
      document:'readonly', window:'readonly', navigator:'readonly',
      requestAnimationFrame:'readonly', cancelAnimationFrame:'readonly',
      ResizeObserver:'readonly', IntersectionObserver:'readonly',
      fetch:'readonly', Response:'readonly', setTimeout:'readonly',
    } },
    rules:{ '@typescript-eslint/no-explicit-any':'error' },
  },
];
