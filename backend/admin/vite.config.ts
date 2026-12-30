import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, Plugin } from 'vite';
import { transform as lightningTransform } from 'lightningcss';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Downlevel Tailwind v4 CSS (oklch / color-mix / modern syntax) to standard rgb/hex
 * so older Android, Samsung, MIUI, and iOS mobile browsers render every color & layout accurately.
 */
function downlevelCssPlugin(): Plugin {
  return {
    name: 'downlevel-css-for-mobile',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset' && file.fileName.endsWith('.css')) {
          const rawCode = typeof file.source === 'string' ? Buffer.from(file.source) : Buffer.from(file.source);
          const result = lightningTransform({
            filename: file.fileName,
            code: rawCode,
            targets: {
              chrome: 87 << 16,
              android: 87 << 16,
              safari: 14 << 16,
              ios_saf: 14 << 16,
            },
            minify: true,
          });
          file.source = result.code.toString();
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), downlevelCssPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    target: ['es2020', 'chrome87', 'safari14'],
    outDir: path.resolve(__dirname, '../../dist'),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
