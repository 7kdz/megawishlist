/* Service worker de Mega Wishlist (plantilla: el build pone la versión y la lista).
   · App (HTML, JS, CSS, íconos): guardada al instalar → abre sin internet.
   · Páginas: primero internet; sin conexión, la copia guardada.
   · Fotos: se muestran de la copia guardada al instante y se actualizan por detrás.
   · Mapa (OpenStreetMap): igual que las fotos, para ver lo que ya se abrió. */
const VERSION = '__VERSION__'
const APP = 'metas-app-' + VERSION
const FOTOS = 'metas-fotos'
const MAPA = 'metas-mapa'
const PRECACHE = __PRECACHE__
const MAX_FOTOS = 900
const MAX_MAPA = 300

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(PRECACHE)))
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('metas-app-') && k !== APP) await caches.delete(k)
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable()
    await self.clients.claim()
  })())
})

// la página pide pasar a la versión nueva (botón "Actualizar")
self.addEventListener('message', (e) => { if (e.data === 'saltar') self.skipWaiting() })

async function recortar(nombre, max) {
  const c = await caches.open(nombre)
  const k = await c.keys()
  for (let i = 0; i < k.length - max; i++) await c.delete(k[i])
}

// copia guardada al instante; por detrás trae la nueva
async function guardadaYActualiza(e, nombre, max) {
  const c = await caches.open(nombre)
  const guardada = await c.match(e.request)
  const red = fetch(e.request).then(async (r) => {
    if (r.ok || r.type === 'opaque') { await c.put(e.request, r.clone()); recortar(nombre, max) }
    return r
  })
  if (guardada) { e.waitUntil(red.catch(() => {})); return guardada }
  return red
}

self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET') return
  const u = new URL(r.url)

  if (u.origin !== location.origin) {
    if (u.hostname.endsWith('tile.openstreetmap.org')) e.respondWith(guardadaYActualiza(e, MAPA, MAX_MAPA))
    return
  }

  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const pre = await e.preloadResponse
        if (pre) return pre
        return await fetch(r)
      } catch {
        return (await caches.match(new URL('./', self.registration.scope).href)) ?? Response.error()
      }
    })())
    return
  }

  if (u.pathname.includes('/fotos/') || u.pathname.includes('/mini/')) { e.respondWith(guardadaYActualiza(e, FOTOS, MAX_FOTOS)); return }

  // archivos de la app y fuentes: primero lo guardado (tienen el hash en el nombre)
  e.respondWith((async () => {
    const guardada = await caches.match(r)
    if (guardada) return guardada
    const res = await fetch(r)
    if (res.ok) { const c = await caches.open(APP); c.put(r, res.clone()) }
    return res
  })())
})
