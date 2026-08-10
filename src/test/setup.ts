import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// RTL doesn't auto-clean under `globals: true` in every config — be explicit.
afterEach(() => {
  cleanup();
});
