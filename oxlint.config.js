// oxlint.config.ts
import { defineConfig } from '@oxc/eslint-config';

export default defineConfig({
  // Enable built-in TypeScript rules
  // Oxc includes many rules from typescript-eslint
  rules: {
    'typescript/no-explicit-any': 'warn',
    'typescript/prefer-as-const': 'error',
    // ... other rules
  },
  // Configure environments and globals if needed
  env: {
    browser: true,
    node: true,
  },
  // Apply different configurations to specific file patterns
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      rules: {
        // specific typescript overrides
      },
    },
  ],
});
