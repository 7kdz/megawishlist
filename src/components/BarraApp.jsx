import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { House, ChevronLeft } from 'lucide-react'
import { metas } from '../data/metas.js'
import { SLUG_PAIS } from '../lib/rutas.js'
import { FAMILIA, IPHONE, enApp, vibrar } from '../lib/plataforma.js'
import Flag from './Flag.jsx'
import { useAtras } from '../lib/atras.js'

const TABS = [
  { id: 'inicio', to: '/', nombre: 'Inicio' },
  { id: 'CO', to: '/colombia', nombre: 'Colombia' },
  { id: 'RU', to: '/rusia', nombre: 'Rusia' },
]

function tabActiva(pathname) {
  const p = pathname.split('/').filter(Boolean)
  if (!p.length) return 'inicio'
  if (SLUG_PAIS[p[0]]) return SLUG_PAIS[p[0]]
  if (p[0] === 'meta') return metas.find((m) => m.id === p[1])?.paises[0] ?? null
  return null
}

// Barra de abajo (solo en pantallas de celular).
// Apple: cápsula de vidrio líquido flotante con "lente" que se desliza a la pestaña y
//        se encoge al bajar por la página, como en iOS 26. Botón redondo de atrás aparte.
// Android: barra de navegación Material pegada abajo, con píldora detrás del ícono.
export default function BarraApp() {
  const { pathname } = useLocation()
  const activa = tabActiva(pathname)
  const atras = useAtras()
  const chica = useEncoger()
  const enInicio = pathname === '/'

  if (FAMILIA === 'android') {
    return (
      <nav className="vidrio fixed inset-x-0 bottom-0 z-60 flex h-(--tab-h) items-start justify-around rounded-t-3xl px-2 pt-3 pb-(--sa-b) md:hidden" aria-label="Secciones">
        {!enInicio && (
          <button onClick={atras} className="pulsable flex w-16 cursor-pointer flex-col items-center gap-1 text-xs font-medium" aria-label="Atrás">
            <span className="grid h-8 w-14 place-items-center rounded-full"><ChevronLeft className="size-6" /></span>
            Atrás
          </button>
        )}
        {TABS.map((t) => (
          <Link key={t.id} to={t.to} onClick={() => vibrar()} className="pulsable flex w-16 flex-col items-center gap-1 text-xs font-medium">
            <span className="relative grid h-8 w-14 place-items-center">
              {activa === t.id && <motion.span layoutId="pildora" className="absolute inset-0 rounded-full bg-(--accent)/20" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
              <span className="relative"><Icono t={t} /></span>
            </span>
            <span className={activa === t.id ? 'font-semibold' : 'text-(--muted)'}>{t.nombre}</span>
          </Link>
        ))}
      </nav>
    )
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-60 flex items-end justify-center gap-2 px-3 pb-[calc(var(--sa-b)+0.6rem)] md:hidden">
      <AnimatePresence>
        {!enInicio && (
          <motion.button
            key="atras" onClick={atras} aria-label="Atrás"
            initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 380 }}
            className={`vidrio pulsable pointer-events-auto grid shrink-0 cursor-pointer place-items-center rounded-full transition-[width,height] duration-300 ${chica ? 'size-11' : 'size-14'}`}
          >
            <ChevronLeft className="size-6" />
          </motion.button>
        )}
      </AnimatePresence>
      <motion.nav
        layout transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className={`vidrio pointer-events-auto flex items-center rounded-full p-1 ${FAMILIA === 'windows' ? 'rounded-2xl' : ''}`}
        aria-label="Secciones"
      >
        {TABS.map((t) => {
          const on = activa === t.id
          return (
            <Link
              key={t.id} to={t.to} aria-label={t.nombre} aria-current={on ? 'page' : undefined}
              className={`pulsable relative flex flex-col items-center justify-center rounded-full transition-[width,height] duration-300 ${chica ? 'h-10 w-14' : 'h-12 w-21'}`}
            >
              {on && (
                <motion.span
                  layoutId="lente"
                  className={`absolute inset-0 ${FAMILIA === 'windows' ? 'rounded-xl' : 'rounded-full'} bg-(--fg)/10 shadow-[inset_0_1px_1px_rgb(255_255_255/0.35)]`}
                  transition={{ type: 'spring', damping: 24, stiffness: 340 }}
                />
              )}
              <span className={`relative transition ${on ? 'text-(--accent)' : ''}`}><Icono t={t} /></span>
              {!chica && <span className={`relative mt-0.5 text-[10px] font-semibold tracking-tight ${on ? 'text-(--accent)' : 'text-(--muted)'}`}>{t.nombre}</span>}
            </Link>
          )
        })}
      </motion.nav>
      {IPHONE && <GestoAtras />}
    </div>
  )
}

function Icono({ t }) {
  return t.id === 'inicio' ? <House className="size-5.5" strokeWidth={2.2} /> : <Flag pais={t.id} className="h-3.5 w-5 rounded-[3px] shadow-sm" />
}

// Se encoge al bajar y vuelve a crecer al subir (o al llegar arriba)
function useEncoger() {
  const [chica, setChica] = useState(false)
  useEffect(() => {
    let ultimo = window.scrollY
    const f = () => {
      const y = window.scrollY
      if (y < 80) setChica(false)
      else if (y > ultimo + 8) setChica(true)
      else if (y < ultimo - 8) setChica(false)
      ultimo = y
    }
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return chica
}

// Deslizar desde el borde izquierdo para ir atrás, como en las apps de iPhone
// (la app instalada no trae ese gesto de Safari).
function GestoAtras() {
  const atras = useAtras()
  const { pathname } = useLocation()
  const inicio = useRef(null)
  const ultimo = useRef(0)
  const irAtras = useRef(atras)
  useEffect(() => { irAtras.current = atras })
  const [dx, setDxEstado] = useState(0)
  useEffect(() => {
    const setDx = (d) => { ultimo.current = d; setDxEstado(d) }
    // en Safari normal ya existe ese gesto; solo hace falta en la app instalada
    if (pathname === '/' || !enApp()) return
    const start = (e) => {
      const t = e.touches[0]
      if (t.clientX < 22 && !document.querySelector('[aria-modal="true"]')) inicio.current = { x: t.clientX, y: t.clientY }
    }
    const move = (e) => {
      if (!inicio.current) return
      const t = e.touches[0]
      const d = t.clientX - inicio.current.x
      if (Math.abs(t.clientY - inicio.current.y) > 60 && d < 30) { inicio.current = null; setDx(0); return }
      setDx(Math.max(0, d))
    }
    const end = () => {
      if (!inicio.current) return
      inicio.current = null
      const d = ultimo.current
      setDx(0)
      if (d > 90) irAtras.current()
    }
    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', end)
    window.addEventListener('touchcancel', end)
    return () => {
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', end)
      window.removeEventListener('touchcancel', end)
    }
  }, [pathname])
  if (!dx) return null
  const listo = dx > 90
  return (
    <div
      className="vidrio pointer-events-none fixed top-1/2 left-0 z-90 grid size-12 place-items-center rounded-full transition-transform duration-150"
      style={{ transform: `translate(${Math.min(dx, 140) - 40}px, -50%) scale(${listo ? 1.12 : 0.9})`, opacity: Math.min(1, dx / 60) }}
    >
      <ChevronLeft className={`size-6 ${listo ? 'text-(--accent)' : ''}`} />
    </div>
  )
}
