import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 3300,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  server: { port: 3000 },
  preview: { port: 3001 },
})
