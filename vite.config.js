import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Production optimisations:
//  - route-level code splitting happens via React.lazy() in src/App.jsx
//  - vendor code (react, router) is split into its own long-cache chunk
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 250,
    rollupOptions: {
      output: {
        // Long-cache vendor chunks: app code changes often, react/router rarely.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-vendor';
          if (/node_modules\/(react-router|react-router-dom|@remix-run)\//.test(id)) return 'router';
          return undefined;
        },
      },
    },
  },
});
