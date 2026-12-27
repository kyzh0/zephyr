import path from 'path';
import { readFile } from 'node:fs/promises';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Resolved by Vite before the PWA plugin creates its precache manifest.
let htmlEntry: string;

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'capture-html-entry',
      configResolved(config) {
        htmlEntry = path.resolve(config.root, config.build.outDir, 'index.html');
      }
    },
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      // Use the existing manifest.json in public/ rather than generating one
      manifest: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: ['**/Admin*.js', '**/ProtectedRoute*.js'],
        manifestTransforms: [
          async (entries) => {
            const html = await readFile(htmlEntry, 'utf8');
            const startupAssets = new Set(
              Array.from(
                html.matchAll(/(?:src|href)="(?:\/|\.\/)?(assets\/[^"]+)"/g),
                (match) => match[1]
              )
            );
            if (!startupAssets.size) throw new Error('No startup assets found in generated HTML');
            return {
              manifest: entries.filter(
                ({ url }) => !/^assets\/.*\.(?:js|css)$/.test(url) || startupAssets.has(url)
              ),
              warnings: []
            };
          }
        ],
        maximumFileSizeToCacheInBytes: 3000000 // 3MB
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    }
  },
  build: {
    // Enable minification
    minify: 'oxc',
    target: 'esnext',
    sourcemap: false,
    cssCodeSplit: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Keep the app and Mapbox chunks within the service worker's precache limit.
          groups: [{ name: 'mapbox', test: /node_modules[\\/]mapbox-gl[\\/]/ }]
        }
      }
    },
    // Reduce chunk size warnings threshold
    chunkSizeWarningLimit: 500
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router', 'react-router/dom']
  }
});
