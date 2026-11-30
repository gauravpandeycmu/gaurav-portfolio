import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Serve the static capstone decks before the portfolio SPA fallback.
function capstoneIndex() {
  const middleware = (req, res, next) => {
    const [path, query = ''] = req.url.split('?')
    const deckPath = path.replace(/\/$/, '')
    if (deckPath !== '/capstone' && deckPath !== '/capstone/midterm') return next()

    if (path === deckPath) {
      res.statusCode = 301
      res.setHeader('Location', deckPath + '/' + (query ? `?${query}` : ''))
      res.end()
      return
    }
    req.url = deckPath + '/index.html' + (query ? `?${query}` : '')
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
