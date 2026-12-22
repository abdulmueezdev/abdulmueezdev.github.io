import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { reticle } from '@reticlehq/vite-plugin';

function sectionPages() {
  return {
    name: 'section-pages',
    apply: 'build' as const,
    async closeBundle() {
      const html = await readFile(resolve('dist/index.html'), 'utf8')
      for (const route of ['work', 'skills', 'profile', 'contact']) {
        const directory = resolve('dist', route)
        await mkdir(directory, { recursive: true })
        await writeFile(resolve(directory, 'index.html'), html)
      }
    },
  }
}

export default defineConfig({
  plugins: [reticle(), react(), sectionPages()],
  base: '/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
})
