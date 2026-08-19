import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';
import { mockupPreviewPlugin } from './mockupPreviewPlugin';

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    'PORT environment variable is required but was not provided.',
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    'BASE_PATH environment variable is required but was not provided.',
  );
}

export default defineConfig({
  base: basePath,
  plugins: [
    mockupPreviewPlugin(),
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
  ],
  resolve: {
    alias: {
      'tailwindcss': path.resolve(
        import.meta.dirname,
        '../../node_modules/.pnpm/tailwindcss@4.3.3/node_modules/tailwindcss/index.css',
      ),
      'tw-animate-css': path.resolve(
        import.meta.dirname,
        '../../node_modules/.pnpm/tw-animate-css@1.4.0/node_modules/tw-animate-css/dist/tw-animate.css',
      ),
      '@': path.resolve(import.meta.dirname, 'src'),
      '@workspace/lexicon-study-system/styles.css': path.resolve(
        import.meta.dirname,
        '../lexicon-study-system/src/index.css',
      ),
      '@workspace/lexicon-study-system/components': path.resolve(
        import.meta.dirname,
        '../lexicon-study-system/src/components/index.tsx',
      ),
      '@workspace/lexicon-study-system': path.resolve(
        import.meta.dirname,
        '../lexicon-study-system/src/index.ts',
      ),
    },
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist'),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
      allow: [
        path.resolve(import.meta.dirname),
        path.resolve(import.meta.dirname, '../lexicon-study-system'),
        path.resolve(import.meta.dirname, '../../node_modules'),
      ],
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
