import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Service worker hecho en el build: guarda la app (HTML, JS, CSS, íconos) para abrir
// sin internet, y las fotos según se van viendo. Cada build cambia la versión y la app
// muestra "Hay una versión nueva".
function serviceWorker() {
  return {
    name: 'metas-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const app = Object.keys(bundle).filter((f) => /\.(js|css|html)$/.test(f))
      const fijos = ['./', 'manifest.webmanifest', 'img/logo.png', 'img/favicon.png', 'img/app/icon-192.png', 'img/app/icon-512.png', 'img/app/apple-touch-icon.png']
      const lista = [...fijos, ...app]
      const contenido = Object.values(bundle).map((b) => b.code ?? (typeof b.source === 'string' ? b.source : b.fileName)).join('|')
      const version = createHash('sha1').update(lista.join('|') + contenido).digest('hex').slice(0, 10)
      const plantilla = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8')
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: plantilla.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(lista)),
      })
    },
  }
}

// base './' → funciona en GitHub Pages con cualquier nombre de repositorio
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serviceWorker()],
})
