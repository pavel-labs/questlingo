import { transformAsync } from '@babel/core';
import fs from 'node:fs/promises';
import path from 'node:path';

const REACT_FILES = /[\\/]src[\\/]renderer[\\/].+\.tsx?$/;

// React Compiler memoizes components and hooks, so the code has no useMemo, useCallback and memo.
// It stops the build when a component breaks the rules of React.
async function compile(code: string, file: string) {
  const isJsx = file.endsWith('x');
  const result = await transformAsync(code, {
    filename: file,
    babelrc: false,
    configFile: false,
    sourceMaps: true,
    parserOpts: { plugins: isJsx ? ['typescript', 'jsx'] : ['typescript'] },
    plugins: [['babel-plugin-react-compiler', { panicThreshold: 'all_errors' }]],
  });
  return { code: result?.code ?? code, map: result?.map };
}

export const esbuildReactCompiler = {
  name: 'react-compiler',
  setup(build: import('esbuild').PluginBuild) {
    build.onLoad({ filter: REACT_FILES }, async ({ path: file }) => {
      const { code } = await compile(await fs.readFile(file, 'utf8'), file);
      return { contents: code, loader: path.extname(file) === '.tsx' ? 'tsx' : 'ts' };
    });
  },
} satisfies import('esbuild').Plugin;

export const viteReactCompiler = {
  name: 'react-compiler',
  enforce: 'pre' as const,
  transform: (code: string, file: string) =>
    REACT_FILES.test(file) ? compile(code, file) : undefined,
};
