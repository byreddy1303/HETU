import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { rmSync } from 'node:fs';

export default defineConfig(({ mode }) => {
  const nativeBuild = mode === 'capacitor';
  const desktopBuild = mode === 'desktop';
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // Packaged desktop builds must work from a clean checkout, without a private .env file.
  const desktopEnv = {
    VITE_BACKEND: 'fastapi',
    VITE_LOCAL_MODE: 'true',
    VITE_API_URL: 'http://127.0.0.1:8765',
    VITE_CLERK_PUBLISHABLE_KEY: ''
  };
  if (desktopBuild) Object.assign(env, desktopEnv);

  if (mode !== 'test') {
    let validUrl = false;
    try {
      const value = env.VITE_API_URL ?? '';
      const parsed = new URL(value, nativeBuild ? undefined : 'https://hetu-app.vercel.app');
      validUrl = ['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password
        && !parsed.search && !parsed.hash && (!nativeBuild || parsed.protocol === 'https:');
    } catch { /* invalid or missing API origin */ }
    const isLocal = env.VITE_LOCAL_MODE === 'true';
    if ((env.VITE_BACKEND && env.VITE_BACKEND !== 'fastapi') || !env.VITE_API_URL || !validUrl
      || (!isLocal && !/^pk_(test|live)_\S+$/.test(env.VITE_CLERK_PUBLISHABLE_KEY ?? ''))) {
      throw new Error('rebuild requires VITE_BACKEND=fastapi, VITE_API_URL and VITE_CLERK_PUBLISHABLE_KEY. Android requires an absolute HTTPS API URL.');
    }
  }

  return {
    base: desktopBuild ? '/' : './',
    ...(desktopBuild ? { define: Object.fromEntries(Object.entries(desktopEnv)
      .map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)])) } : {}),
    plugins: [
      react(),
      VitePWA({
        disable: nativeBuild || desktopBuild,
        registerType: 'autoUpdate',
        manifest: {
          name: 'rebuild',
          short_name: 'rebuild',
          description: 'Find the reason behind every mistake.',
          theme_color: '#F3F7FF',
          background_color: '#F3F7FF',
          display: 'standalone',
          start_url: '/',
          icons: [
            { src: '/rebuild-cobalt-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/rebuild-cobalt-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            {
              src: '/rebuild-cobalt-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          // OAuth navigations and discovery must reach the server, not the cached app.
          navigateFallbackDenylist: [
            /^\/api(?:\/|$)/,
            /^\/__clerk(?:\/|$)/,
            /^\/\.well-known(?:\/|$)/,
            /^\/gate-topper-notes\//
          ],
          importScripts: ['/push-sw.js'],
          globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
          runtimeCaching: [
            {
              urlPattern: ({ url }) =>
                url.origin === self.location.origin && url.pathname.startsWith('/pyq/images/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'air-pyq-images-v1',
                expiration: { maxEntries: 800, maxAgeSeconds: 60 * 60 * 24 * 365 }
              }
            }
          ]
        }
      }),
      ...(nativeBuild
        ? [
            {
              name: 'exclude-hosted-topper-note-pdfs-from-native-bundle',
              closeBundle() {
                // PDFs remain hosted by the web app and open externally on native.
                // Keeping 215 MB of source material out of every APK preserves a
                // practical install size without removing access to the library.
                // Interactive lab pages stay in the APK so their authenticated
                // parent can save progress through the same Python API.
                rmSync(path.resolve(__dirname, 'dist/gate-topper-notes/pdfs'), {
                  recursive: true,
                  force: true
                });
              }
            }
          ]
        : [])
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src')
      }
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '')
        },
        '/__clerk': {
          target: 'http://localhost:8000',
          changeOrigin: true
        }
      }
    }
  };
});
