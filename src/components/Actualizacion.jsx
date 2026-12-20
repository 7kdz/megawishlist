import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { RefreshCw, WifiOff } from 'lucide-react'

// Registra el service worker (solo en la versión publicada) y avisa:
//  · cuando hay una versión nueva lista → botón "Actualizar"
//  · cuando no hay internet → que se están viendo las páginas guardadas
export default function Actualizacion() {
  const [espera, setEspera] = useState(null)
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && !navigator.onLine)

  useEffect(() => {
    const on = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    // recarga solo cuando la persona tocó "Actualizar" (no la primera vez que se instala)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!window.__actualizando || window.__recargado) return
      window.__recargado = true
      location.reload()
    })
    // se registra cuando la página ya cargó, para no competir con las fotos de la primera visita
    const registrar = () => navigator.serviceWorker.register('./sw.js').then((reg) => {
      const vigilar = (w) => w && w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) setEspera(w)
      })
      if (reg.waiting && navigator.serviceWorker.controller) setEspera(reg.waiting)
      vigilar(reg.installing)
      reg.addEventListener('updatefound', () => vigilar(reg.installing))
      // revisa si hay versión nueva al volver a la app
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}) })
    }).catch(() => {})
    if (document.readyState === 'complete') setTimeout(registrar, 1500)
    else window.addEventListener('load', () => setTimeout(registrar, 1500), { once: true })
  }, [])

  const aviso = espera ? 'nueva' : offline ? 'offline' : null
  return (
    <AnimatePresence>
      {aviso && (
        <motion.div
          key={aviso}
          initial={{ y: -30, opacity: 0, scale: 0.9 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -30, opacity: 0, scale: 0.9 }}
          transition={{ type: 'spring', damping: 24, stiffness: 320 }}
          className="vidrio fixed top-[calc(var(--nav-h)+0.75rem)] left-1/2 z-70 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 pr-2 pl-4 text-sm whitespace-nowrap text-(--fg)"
          role="status"
        >
          {aviso === 'nueva' ? (
            <>
              <span>Hay una versión nueva</span>
              <button onClick={() => { window.__actualizando = true; espera.postMessage('saltar') }} className="pulsable flex cursor-pointer items-center gap-1.5 rounded-full bg-(--accent) px-3 py-1.5 font-medium text-white">
                <RefreshCw className="size-3.5" /> Actualizar
              </button>
            </>
          ) : (
            <span className="flex items-center gap-2 pr-2"><WifiOff className="size-4 text-(--accent)" /> Sin internet · viendo lo guardado</span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
