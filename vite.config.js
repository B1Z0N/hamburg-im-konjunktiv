import {defineConfig} from 'vite'

// The portable edition embeds the renderer, data loader and navigation in
// one module. scripts/offline.mjs checks the one-module constraint.
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:925}})
