import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/tests/**/*.test.ts', 'apps/*/tests/**/*.test.{ts,tsx}'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: 'coverage',
      // Logique métier testée unitairement ; le front et le binaire MCP (stdio) sont testés manuellement
      include: ['packages/*/src/**/*.ts', 'apps/api/src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/seed.ts', 'apps/api/src/index.ts'],
      thresholds: { lines: 80, functions: 80, branches: 70 },
    },
  },
});
