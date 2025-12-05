import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// PWA plugin temporarily disabled due to type conflicts - can be enabled after fixing dependencies
// import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // VitePWA plugin disabled - install with: npm install vite-plugin-pwa
    // Then uncomment and configure:
    // VitePWA({
    //   registerType: 'autoUpdate',
    //   includeAssets: ['vite.svg'],
    //   manifest: {
    //     name: 'School Event Management System',
    //     short_name: 'School Events',
    //     description: 'Real-time school event updates, RSVPs, and notifications',
    //     theme_color: '#0f172a',
    //     icons: [
    //       {
    //         src: '/vite.svg',
    //         sizes: '192x192',
    //         type: 'image/svg+xml',
    //       },
    //       {
    //         src: '/vite.svg',
    //         sizes: '512x512',
    //         type: 'image/svg+xml',
    //       },
    //     ],
    //   },
    //   workbox: {
    //     globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
    //   },
    // }),
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/messaging'],
          'query-vendor': ['@tanstack/react-query'],
        },
      },
    },
  },
})
