import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/js/[name]-[hash].js',
        chunkFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: ({ name }) => {
          const assetName = name || '';

          if (assetName.endsWith('.css')) {
            return 'assets/css/[name]-[hash][extname]';
          }

          if (/\.(png|jpe?g|gif|svg|webp|avif|ico)$/i.test(assetName)) {
            return 'assets/images/[name]-[hash][extname]';
          }

          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  },
  server: {
    port: 5173,
    strictPort: true
  }
});
