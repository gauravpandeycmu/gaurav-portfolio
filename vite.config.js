import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Serve the static capstone presentation (public/capstone/index.html) at /capstone
// instead of letting the SPA fallback return the portfolio homepage.
function capstoneIndex() {
  const middleware = (req, res, next) => {
    const [path, query = ''] = req.url.split('?')
    if (path === '/capstone') {
      res.statusCode = 301
      res.setHeader('Location', '/capstone/' + (query ? `?${query}` : ''))
      res.end()
      return
    }
    if (path === '/capstone/') {
      req.url = '/capstone/index.html' + (query ? `?${query}` : '')
    }
    next()
  }
  return {
    name: 'capstone-index',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [capstoneIndex(), react()],
  build: {
    // Enable code splitting and chunk optimization
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'lucide-vendor': ['lucide-react'],
        },
        // Optimize chunk file names for better caching
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    // Optimize chunk size
    chunkSizeWarningLimit: 1000,
    // Enable source maps for production debugging (optional)
    sourcemap: false,
    // Minify
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
        drop_debugger: true,
      },
    },
  },
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'lucide-react'],
  },
})
