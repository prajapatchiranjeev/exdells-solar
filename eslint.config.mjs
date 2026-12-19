import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
export default [
  {ignores:['work/**','public/**','outputs/**','.next/**','backup-before-crm-sync/**','node_modules/**','next-env.d.ts']},
  ...next,...ts,
  {files:['src/**/*.{ts,tsx}'],rules:{'jsx-a11y/alt-text':'error','jsx-a11y/anchor-has-content':'error'}}
];
