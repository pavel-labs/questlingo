import { defineConfig } from 'vitest/config';
import { viteReactCompiler } from './tools/reactCompiler.ts';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'main', include: ['test/**/*.test.ts'] } },
      {
        plugins: [viteReactCompiler],
        test: {
          name: 'renderer',
          include: ['test/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['test/renderer/setup.ts'],
        },
      },
    ],
  },
});
