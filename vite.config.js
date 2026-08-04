import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['@capacitor/filesystem']
  },
  server: {
    port: 5173,
    host: true, // Allow external connections for mobile testing
    proxy: {
      '/api/sefaria': {
        target: 'https://www.sefaria.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/sefaria/, '/api'),
        secure: true,
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json',
          'Referer': 'https://www.sefaria.org'
        }
      }
    }
  },
  build: {
    sourcemap: true,
    minify: mode === 'production',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@headlessui/react', '@heroicons/react']
        }
      }
    }
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(mode)
  },
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx']
  }
}));