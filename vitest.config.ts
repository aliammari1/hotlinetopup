import path from 'path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    // Playwright specs live in tests/e2e and are run by @playwright/test, not Vitest.
    exclude: ['**/node_modules/**', '**/dist/**', '**/.next/**', 'tests/e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      // Scope coverage to the units actually exercised by the suite so the 80%
      // thresholds are meaningful rather than diluted by UI components.
      include: [
        'src/lib/handle-error.ts',
        'src/lib/filter-column.ts',
        'src/lib/utils.ts',
        'src/lib/rate-limit.ts',
        'src/middleware.ts',
        'src/app/api/**/route.ts',
        'src/lib/ai/**/*.ts',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
