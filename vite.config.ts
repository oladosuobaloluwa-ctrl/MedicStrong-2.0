import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    base: '/MedicStrong-2.0/',
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: '/MedicStrong-2.0/',
          name: 'MEDICSTRONG — Preclinical Medical Education',
          short_name: 'MedicStrong',
          description: 'Preclinical medical education platform featuring high-yield anatomy visuals, OINA master plates, clinical scenario quizzes, and offline study.',
          theme_color: '#1D4ED8',
          background_color: '#F8FAFC',
          display: 'standalone',
          start_url: '/MedicStrong-2.0/',
          scope: '/MedicStrong-2.0/',
          icons: [
            {
              src: '/MedicStrong-2.0/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/MedicStrong-2.0/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/MedicStrong-2.0/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            },
            {
              src: '/MedicStrong-2.0/icon.svg',
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'any'
            }
          ]
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          navigateFallbackDenylist: [/\/api\//, /\/__/, /\/models\//, /\/draco\//, /\/atlas\//],
          maximumFileSizeToCacheInBytes: 15 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: [
            '**/vendor-three*',
            '**/vendor-pdf*',
            '**/vendor-zip*',
            '**/vendor-firebase-firestore*',
            '**/ThreeDAnatomyAtlas*',
            '**/FilesReaderView*',
            '**/TopicDetailView*',
            '**/MedicalSchoolsPastQuestionsView*',
            '**/offlineTutor*',
            '**/data-*'
          ],
          runtimeCaching: [
            {
              urlPattern: /\/assets\/.*\.(?:js|css|jpg|png|woff2)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'medicstrong-assets-cache',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /\/(models|draco|atlas)\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'medicstrong-3d-assets-cache',
                expiration: {
                  maxEntries: 25,
                  maxAgeSeconds: 60 * 60 * 24 * 60
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              // Cache all topic requests including topic details, anatomy visuals, deep dives, and mnemonics
              urlPattern: /\/api\/topics\/.*/i,
              handler: 'NetworkFirst',
              options: {
                networkTimeoutSeconds: 3,
                cacheName: 'medicstrong-topics-api-cache',
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              // Never cache user auth or session endpoints in the Service Worker
              urlPattern: /\/api\/(user|auth)\/.*/i,
              handler: 'NetworkOnly'
            },
            {
              urlPattern: /\/api\/subjects.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'medicstrong-subjects-api-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ]
        },
        devOptions: {
          enabled: false,
          type: 'module'
        }
      })
    ],
    build: {
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/three/')) {
              return 'vendor-three';
            }
            if (id.includes('node_modules/pdfjs-dist/')) {
              return 'vendor-pdf';
            }
            if (id.includes('node_modules/jszip/')) {
              return 'vendor-zip';
            }
            if (id.includes('node_modules/firebase/auth') || id.includes('node_modules/@firebase/auth')) {
              return 'vendor-firebase-auth';
            }
            if (id.includes('node_modules/firebase/firestore') || id.includes('node_modules/@firebase/firestore')) {
              return 'vendor-firebase-firestore';
            }
            if (id.includes('node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
          }
        }
      }
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || '.', '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
