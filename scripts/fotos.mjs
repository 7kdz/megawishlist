// Prepara las fotos para que la página cargue rápido:
//  · public/mini/480/… y public/mini/960/…: versiones más livianas de cada foto de public/fotos
//    (el navegador elige la que necesita según el tamaño de pantalla)
//  · src/data/fotos.json: ancho y alto de cada foto (evita saltos al cargar)
// Solo rehace lo que cambió. Corre solo antes de "npm run dev" y "npm run build",
// o a mano con "npm run fotos" después de agregar fotos.
import sharp from 'sharp'
import { readdirSync, statSync, mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'

const RAIZ = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const FOTOS = join(RAIZ, 'public/fotos')
const MINI = join(RAIZ, 'public/mini')
const DATOS = join(RAIZ, 'src/data/fotos.json')
const ANCHOS = [480, 960]
sharp.cache(false)

const archivos = []
;(function recorrer(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f)
    if (statSync(p).isDirectory()) recorrer(p)
    else if (/\.(webp|png|jpe?g|avif)$/i.test(f)) archivos.push(p)
  }
})(FOTOS)

const antes = existsSync(DATOS) ? JSON.parse(readFileSync(DATOS, 'utf8')) : {}
const datos = {}
let hechas = 0
for (const p of archivos) {
  const rel = relative(FOTOS, p).replaceAll('\\', '/')
  const peso = statSync(p).size
  const previo = antes[rel]
  const salidas = ANCHOS.map((a) => join(MINI, String(a), rel.replace(/\.\w+$/, '.webp')))
  // misma foto (mismo peso) y sus versiones ya existen → no hay nada que hacer
  if (previo && previo[2] === peso && salidas.every((s, i) => previo[0] <= ANCHOS[i] * 1.1 || existsSync(s))) {
    datos[rel] = previo
    continue
  }
  const buf = readFileSync(p)
  const { width, height } = await sharp(buf).metadata()
  for (const [i, a] of ANCHOS.entries()) {
    if (width <= a * 1.1) continue // la original ya es casi de ese tamaño
    mkdirSync(dirname(salidas[i]), { recursive: true })
    // los cuadros de los 360 se ven en movimiento: aguantan más compresión
    const giro = rel.includes('/360/')
    await sharp(buf).resize({ width: a }).webp({ quality: giro ? 62 : a <= 480 ? 68 : 74, alphaQuality: giro ? 70 : 85, effort: 5 }).toFile(salidas[i])
  }
  datos[rel] = [width, height, peso]
  hechas++
}

// borra versiones de fotos que ya no existen
let borradas = 0
if (existsSync(MINI)) {
  const validos = new Set(Object.keys(datos).map((r) => r.replace(/\.\w+$/, '.webp')))
  ;(function limpiar(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f)
      if (statSync(p).isDirectory()) { limpiar(p); if (!readdirSync(p).length) rmSync(p, { recursive: true }); continue }
      const rel = relative(MINI, p).replaceAll('\\', '/').split('/').slice(1).join('/')
      if (!validos.has(rel)) { rmSync(p); borradas++ }
    }
  })(MINI)
}

const ordenado = Object.fromEntries(Object.entries(datos).sort(([a], [b]) => a.localeCompare(b)))
const texto = JSON.stringify(ordenado)
if (texto !== JSON.stringify(antes)) writeFileSync(DATOS, texto)
console.log(`fotos: ${archivos.length} · nuevas o cambiadas: ${hechas} · versiones viejas borradas: ${borradas}`)
