import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import packageJson from './package.json';

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/scheduler')
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/katex')) {
            return 'katex';
          }
          if (
            id.includes('/src/data/stepGuideData') ||
            id.includes('\\src\\data\\stepGuideData')
          ) {
            return 'step-guide-data';
          }
          if (
            id.includes('/src/data/referenceTablesData') ||
            id.includes('\\src\\data\\referenceTablesData')
          ) {
            return 'reference-tables-data';
          }
          // 章ごとのデータファイルを自動で個別チャンクに分割
          const chapterMatch = id.match(/[/\\]src[/\\]data[/\\]chapter(\d+)/);
          if (chapterMatch) {
            return `chapter${chapterMatch[1]}-data`;
          }
          return undefined;
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // globPatterns で public/ の png/svg を自動収集するため重複を排除
      includeAssets: [],
      includeManifestIcons: false,
      workbox: {
        // KaTeX フォントはモダンブラウザ対応の woff2 のみプリキャッシュ
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      manifest: {
        name: '数値シミュレーション ステップ解法',
        short_name: '数値シミュ',
        description:
          '数値シミュレーション 再現性のあるステップ解法マニュアル ／ 試験対策問題集（オフライン対応PWA）',
        theme_color: '#102a43',
        background_color: '#f8fafc',
        display: 'standalone',
        orientation: 'any',
        lang: 'ja',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
});
