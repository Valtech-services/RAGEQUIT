import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import gamesLight from './scripts/vite-games-light.mjs'

// https://vite.dev/config/
// A-019 : au prérendu (build SSR), les pages chargées à la demande sont
// importées directement pour que le HTML de chaque page soit complet.
export default defineConfig(({ isSsrBuild }) => ({
  // A-063 : games.js allégé dans le script principal (texte complet chargé sur les fiches).
  plugins: [gamesLight(), react()],
  resolve: {
    alias: isSsrBuild
      ? [{ find: /^\.\/pages\/lazyPages$/, replacement: fileURLToPath(new URL('./src/pages/lazyPages.ssr.jsx', import.meta.url)) }]
      : [],
  },
}))
