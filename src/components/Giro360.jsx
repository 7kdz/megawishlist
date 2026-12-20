import { useCallback, useEffect, useRef, useState } from 'react'
import { mini } from '../lib/foto.js'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, Rotate3d } from 'lucide-react'

// Visor 360°: una serie de fotos del carro alrededor (una cada pocos grados).
// Se gira arrastrando (mouse o dedo), con las flechas o con el teclado.
// frames: ['./fotos/.../00.webp', ...]  (0 = de frente, en orden de giro)
export default function Giro360({ frames: originales, alt = '', inicio = 2 }) {
  // basta la versión de 960 px salvo en pantallas grandes de alta densidad (Mac Retina)
  const [frames] = useState(() => (Math.min(window.screen?.width || window.innerWidth, window.innerWidth, 1240) * (window.devicePixelRatio || 1) <= 1300 ? originales.map((f) => mini(f, 960)) : originales))
  const n = frames.length
  // no baja los cuadros hasta que el visor está cerca de verse
  const [cerca, setCerca] = useState(false)
  const [i, setI] = useState(inicio % n)
  const [cargadas, setCargadas] = useState(0)
  const [tocado, setTocado] = useState(false)
  const arrastre = useRef(null)
  const caja = useRef(null)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCerca(true); io.disconnect() } }, { rootMargin: '500px' })
    if (caja.current) io.observe(caja.current)
    return () => io.disconnect()
  }, [])

  // precarga del set completo (al cambiar de color el componente se monta de nuevo)
  useEffect(() => {
    if (!cerca) return
    let vivo = true
    let listo = 0
    frames.forEach((src) => {
      const im = new Image()
      im.onload = im.onerror = () => vivo && setCargadas(++listo)
      im.src = src
    })
    return () => { vivo = false }
  }, [frames, cerca])

  const listo = cargadas >= n
  const ir = useCallback((d) => setI((x) => (((x + d) % n) + n) % n), [n])

  // una vuelta de presentación cuando ya cargó, hasta que lo toquen
  useEffect(() => {
    if (!listo || tocado) return
    let k = 0
    const t = setInterval(() => {
      ir(1)
      if (++k >= n) clearInterval(t)
    }, 90)
    return () => clearInterval(t)
  }, [listo, tocado, ir, n])

  const down = (e) => {
    setTocado(true)
    arrastre.current = { x: e.clientX, i }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const a = arrastre.current
    if (!a) return
    const paso = (caja.current?.offsetWidth ?? 800) / n / 1.2
    const d = Math.round((a.x - e.clientX) / paso)
    setI((((a.i + d) % n) + n) % n)
  }
  const up = () => { arrastre.current = null }
  const tecla = (e) => {
    if (e.key === 'ArrowLeft') { setTocado(true); ir(-1) }
    if (e.key === 'ArrowRight') { setTocado(true); ir(1) }
  }

  return (
    <div>
      <div
        ref={caja} tabIndex={0} onKeyDown={tecla} role="slider" aria-label={`${alt}: girar 360°`} aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round((i * 360) / n)}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        className="relative aspect-16/8 w-full cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing"
      >
        {/* sombra en el piso */}
        <div className="absolute inset-x-[16%] bottom-[24%] h-[7%] rounded-[50%] bg-black/30 blur-2xl" />
        {(cerca ? frames : [frames[i]]).map((src, j) => { const k = cerca ? j : i; return (
          <img
            key={src} src={src} alt={k === i ? alt : ''} draggable={false} decoding="async" loading={cerca ? undefined : 'lazy'}
            className={`pointer-events-none absolute inset-0 h-full w-full object-contain ${k === i ? 'opacity-100' : 'opacity-0'}`}
          />
        ) })}

        <AnimatePresence>
          {!listo && (
            <motion.div exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-0 mx-auto h-0.5 max-w-xs overflow-hidden rounded-full bg-current/10">
              <div className="h-full bg-(--accent) transition-all" style={{ width: `${(cargadas / n) * 100}%` }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button onClick={() => { setTocado(true); ir(-1) }} aria-label="Girar a la izquierda" className="grid size-10 cursor-pointer place-items-center rounded-full ring-1 ring-(--line) transition hover:bg-(--card)">
          <ChevronLeft className="size-5" />
        </button>
        <div className="flex items-center gap-2 text-sm text-(--muted)">
          <Rotate3d className="size-4 text-(--accent)" />
          <span>Arrastra para girar</span>
          <span className="w-10 text-right tabular-nums">{Math.round((i * 360) / n)}°</span>
        </div>
        <button onClick={() => { setTocado(true); ir(1) }} aria-label="Girar a la derecha" className="grid size-10 cursor-pointer place-items-center rounded-full ring-1 ring-(--line) transition hover:bg-(--card)">
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  )
}
