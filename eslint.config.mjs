import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import ts from 'typescript-eslint';

export default [
  { ignores: ['dist/', '_legacy/', '.astro/', '.vercel/', 'public/', 'node_modules/', 'design/'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  ...astro.configs.recommended,
  { rules: { 'no-undef': 'off', 'prefer-rest-params': 'off' } }, // astro check and tsc cover undefined names; Google's tag needs `arguments`
];
