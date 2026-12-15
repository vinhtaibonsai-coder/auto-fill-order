import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.{test,spec}.js'],
    exclude: ['**/node_modules/**', '**/.agents/**', '**/dist/**', '**/extension/**']
  }
});
