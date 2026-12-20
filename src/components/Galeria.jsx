import { useEffect, useState, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react'
import Segmentos from './Segmentos.jsx'
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react'
import { foto as fuentes, mini } from '../lib/foto.js'

// fotos: [{ src, grupo, alt, color, pais }]
// color: el color elegido arriba. Cada foto es de un color si tiene `color`
// o si su grupo se llama como ese color; las que no (interior, detalles) salen siempre.
// Si del color elegido no hay ninguna foto, se muestran todas (los ángulos del color que sí hay).
// pais: si las fotos dicen de qué país son, primero salen las del país desde el que entré.
const NOMBRE_PAIS = { CO: 'Colombia', RU: 'Rusia' }
export default function Galeria({ fotos, color = null, colores = [], pais = null }) {
  const colorDe = useCallback((f) => f.color ?? (colores.includes(f.grupo) ? f.grupo : null), [colores])
  const enPais = fotos.filter((f) => !f.pais || !pais || f.pais === pais)
  let delColor = color ? enPais.filter((f) => colorDe(f) === color) : []
  let deOtroPais = null
  if (color && !delColor.length) {
    delColor = fotos.filter((f) => colorDe(f) === color)
    if (delColor.length) deOtroPais = NOMBRE_PAIS[delColor[0].pais] ?? null
  }
  const base = delColor.length ? [...delColor, ...enPais.filter((f) => !colorDe(f))] : enPais
  const otrosColores = [...new Set(enPais.map(colorDe).filter(Boolean))]

  const grupos = ['Todas', ...new Set(base.map((f) => f.grupo).filter(Boolean))]
  const [elegido, setGrupo] = useState('Todas')
  const grupo = grupos.includes(elegido) ? elegido : 'Todas'
  const [abierta, setAbierta] = useState(null)
  const lista = grupo === 'Todas' ? base : base.filter((f) => f.grupo === grupo)

  return (
    <div>
      {deOtroPais && <p className="mb-5 text-sm text-(--muted)">En {NOMBRE_PAIS[pais]} no tengo una en {color}; estas son de {deOtroPais}.</p>}
      {color && !delColor.length && otrosColores.length > 0 && (
        <p className="mb-5 text-sm text-(--muted)">No tengo fotos en {color}; aquí están todos los ángulos en {otrosColores.join(' y ')}.</p>
      )}
      {grupos.length > 2 && (
        // presiona y arrastra la lente para cambiar de grupo; si no caben, la fila se desliza
        <div className="no-scrollbar mb-6 max-w-full overflow-x-auto">
          <Segmentos
            ariaLabel="Grupos de fotos" valor={grupo} onChange={setGrupo} mantener
            className="vidrio w-fit rounded-full p-1"
            claseOpcion="whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium"
            claseActiva="font-semibold"
            opciones={grupos.map((g) => ({
              id: g, etiqueta: g,
              contenido: <>{g} <span className="opacity-50">{g === 'Todas' ? base.length : base.filter((f) => f.grupo === g).length}</span></>,
            }))}
          />
        </div>
      )}
      {/* miniaturas completas (sin recortar); al tocar una se abre grande en el visor */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {lista.map((f, i) => (
          <motion.button
            layout key={f.src} onClick={() => setAbierta(i)}
            className={`group relative cursor-zoom-in overflow-hidden rounded-2xl bg-(--card) ring-1 ring-(--line) ${i === 0 && lista.length > 4 ? 'col-span-2 row-span-2' : ''}`}
            initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          >
            <img {...fuentes(f.src, i === 0 && lista.length > 4 ? '(min-width: 1024px) 50vw, (min-width: 640px) 66vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw')} alt={f.alt ?? ''} loading="lazy" decoding="async" className="aspect-3/2 h-full w-full object-contain transition duration-500 group-hover:scale-105" />
            <span className="absolute right-2 bottom-2 rounded-full bg-black/50 p-1.5 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
              <Expand className="size-3.5" />
            </span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {abierta != null && <Visor fotos={lista} i={abierta} setI={setAbierta} />}
      </AnimatePresence>
    </div>
  )
}

// Visor a pantalla completa. Va en un portal directo en <body>, así nada de la página
// (animaciones, contenedores con transform) lo puede recortar o descuadrar.
// La foto siempre cabe entera en la pantalla. Deslizar a los lados = otra foto;
// deslizar hacia abajo = cerrar (como Fotos en iPhone). Teclado: ← → Esc.
export function Visor({ fotos, i, setI }) {
  const n = fotos.length
  const [dir, setDir] = useState(0)
  const ir = useCallback((d) => { setDir(d); setI((x) => (x + d + n) % n) }, [n, setI])
  const cerrar = useCallback(() => setI(null), [setI])
  const y = useMotionValue(0)
  const fondo = useTransform(y, [0, 320], [1, 0.15])
  const escala = useTransform(y, [0, 320], [1, 0.82])
  const tira = useRef(null)

  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1) }
    window.addEventListener('keydown', k)
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = antes }
  }, [ir, cerrar])
  // la miniatura actual siempre a la vista
  useEffect(() => { tira.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }, [i])
  // precarga la anterior y la siguiente para que pasar sea instantáneo
  useEffect(() => { for (const d of [1, -1]) { const im = new Image(); im.src = fotos[(i + d + n) % n].src } }, [i, n, fotos])

  const f = fotos[i]
  return createPortal(
    <motion.div
      role="dialog" aria-modal="true" aria-label="Fotos"
      className="fixed inset-0 z-100 flex touch-none flex-col text-white select-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
    >
      <motion.div className="absolute inset-0 bg-black" style={{ opacity: fondo }} onClick={cerrar} />
      <div className="relative flex items-center justify-between gap-3 px-4 pt-[calc(var(--sa-t)+0.75rem)] pb-3 text-sm">
        <span className="vidrio-oscuro rounded-full px-3 py-1.5 tabular-nums">{i + 1} / {n}</span>
        {f.alt && <span className="truncate text-white/70">{f.alt}</span>}
        <button onClick={cerrar} className="vidrio-oscuro pulsable grid size-10 shrink-0 cursor-pointer place-items-center rounded-full" aria-label="Cerrar"><X className="size-5" /></button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {/* la capa de afuera se arrastra; la de adentro hace el cambio de foto */}
        <motion.div
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          style={{ y, scale: escala }}
          drag dragSnapToOrigin dragElastic={0.7} dragMomentum={false}
          onDragEnd={(_, d) => {
            const { x: ox, y: oy } = d.offset
            if (oy > 110 && oy > Math.abs(ox)) return cerrar()
            if (n > 1 && Math.abs(ox) > 70 && Math.abs(ox) > Math.abs(oy)) ir(ox < 0 ? 1 : -1)
          }}
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.img
              key={f.src} {...fuentes(f.src, '100vw')} alt={f.alt ?? ''} draggable={false} custom={dir}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain px-2 sm:px-20"
              variants={{
                entra: (d) => ({ x: d > 0 ? '55%' : d < 0 ? '-55%' : 0, opacity: 0, scale: d === 0 ? 0.94 : 1 }),
                centro: { x: 0, opacity: 1, scale: 1 },
                sale: (d) => ({ x: d > 0 ? '-55%' : d < 0 ? '55%' : 0, opacity: 0 }),
              }}
              initial="entra" animate="centro" exit="sale"
              transition={{ type: 'spring', damping: 32, stiffness: 300, opacity: { duration: 0.2 } }}
            />
          </AnimatePresence>
        </motion.div>
        {n > 1 && (
          <>
            <button onClick={() => ir(-1)} className="vidrio-oscuro pulsable absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full sm:grid" aria-label="Anterior"><ChevronLeft /></button>
            <button onClick={() => ir(1)} className="vidrio-oscuro pulsable absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full sm:grid" aria-label="Siguiente"><ChevronRight /></button>
          </>
        )}
      </div>

      {n > 1 && (
        <div ref={tira} className="no-scrollbar relative flex touch-pan-x gap-1.5 overflow-x-auto px-4 pt-3 pb-[calc(var(--sa-b)+0.75rem)]">
          {fotos.map((x, k) => (
            <button
              key={x.src} onClick={() => { setDir(k > i ? 1 : -1); setI(k) }} aria-label={`Foto ${k + 1}`}
              className={`shrink-0 cursor-pointer overflow-hidden rounded-lg transition-all duration-300 ${k === i ? 'w-20 opacity-100 ring-2 ring-white' : 'w-12 opacity-45 hover:opacity-100'}`}
            >
              <img src={mini(x.src)} alt="" loading="lazy" decoding="async" className="h-14 w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </motion.div>,
    document.body,
  )
}
