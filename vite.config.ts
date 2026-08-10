// `vitest/config` re-exports defineConfig with the `test` block typed in.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      // Only the utilities themselves are the subject of coverage — demo and setup are not.
      include: ['src/hooks/**/*.ts', 'src/components/**/*.tsx'],
      exclude: ['**/*.test.*'],
    },
  },
});
