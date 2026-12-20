import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // GitHub Pages serves the site from https://nangelordonez.github.io/Journal/,
  // so production builds (and `vite preview` of them) live under /Journal/.
  // Local dev stays at the root.
  base: command === 'build' || isPreview ? '/Journal/' : '/',
}))
