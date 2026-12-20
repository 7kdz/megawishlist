import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, animate, useMotionValue, useVelocity, useTransform, useSpring } from 'motion/react'
import { vibrar } from '../lib/plataforma.js'

// Control segmentado con lente de vidrio líquido (como las barras de iOS 26):
//  · tocar una opción → la lente se desliza hasta ella
//  · presionar y arrastrar → la lente crece, sigue al dedo (se estira con la velocidad)
//    y agranda la opción que tiene debajo; al soltar, elige esa opción
//  · mantener = true: en filas que se pueden deslizar, para arrastrar la lente hay que
//    mantener presionado un instante (si no, el dedo desliza la fila normalmente)
//  · teclado: Tab + Enter/Espacio en cada opción, flechas para moverse
//
// opciones: [{ id, etiqueta, contenido }]   etiqueta = texto para lectores de pantalla
const RESORTE = { type: 'spring', stiffness: 420, damping: 34, mass: 0.9 }

export default function Segmentos({
  opciones, valor, onChange,
  className = '', claseOpcion = '', claseLente = '', claseActiva = '',
  mantener = false, ariaLabel, lenteAncho = 1, repetir = false,
}) {
  const caja = useRef(null)
  const refs = useRef([])
  const gesto = useRef(null)
  const iniciado = useRef(false)
  const [presionado, setPresionado] = useState(false)
  const [sobre, setSobre] = useState(null)
  const idx = opciones.findIndex((o) => o.id === valor)

  const x = useMotionValue(0)
  const w = useMotionValue(0)
  const visible = useMotionValue(idx >= 0 ? 1 : 0)
  // gelatina: se estira a lo ancho cuanto más rápido se mueve y se aplasta de alto
  const vel = useVelocity(x)
  const estiraX = useSpring(useTransform(vel, (v) => 1 + Math.min(Math.abs(v) / 2600, 0.22)), { stiffness: 500, damping: 30 })
  const estiraY = useTransform(estiraX, (s) => 1 - (s - 1) * 0.55)

  const medir = (i) => {
    const el = refs.current[i]
    return el ? { x: el.offsetLeft, w: el.offsetWidth } : null
  }

  // lente en reposo: sobre la opción elegida
  const ubicar = (suave = true) => {
    if (gesto.current?.activo) return
    const r = medir(idx)
    if (!r) { animate(visible, 0, { duration: 0.2 }); return }
    const ancho = r.w * lenteAncho
    const destinoX = r.x + (r.w - ancho) / 2
    if (!suave || !iniciado.current) { x.set(destinoX); w.set(ancho); visible.set(1); iniciado.current = true; return }
    animate(x, destinoX, RESORTE)
    animate(w, ancho, RESORTE)
    animate(visible, 1, { duration: 0.2 })
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => ubicar(), [idx, opciones.length, presionado])
  useEffect(() => {
    const ro = new ResizeObserver(() => ubicar(false))
    if (caja.current) ro.observe(caja.current)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  // mientras se arrastra con el dedo, la página no se desplaza
  useEffect(() => {
    const el = caja.current
    if (!el) return
    const tm = (e) => { if (gesto.current?.activo) e.preventDefault() }
    el.addEventListener('touchmove', tm, { passive: false })
    return () => el.removeEventListener('touchmove', tm)
  }, [])

  const indiceEn = (local) => {
    let mejor = 0, dist = Infinity
    refs.current.forEach((el, i) => {
      if (!el) return
      const c = el.offsetLeft + el.offsetWidth / 2
      const d = Math.abs(local - c)
      if (d < dist) { dist = d; mejor = i }
    })
    return mejor
  }
  const local = (clientX) => {
    const b = caja.current.getBoundingClientRect()
    return clientX - b.left + caja.current.scrollLeft
  }
  const mover = (clientX) => {
    const l = local(clientX)
    const i = indiceEn(l)
    const r = medir(i)
    const ancho = Math.max(r?.w ?? 40, 40) * 1.05
    const max = caja.current.scrollWidth - ancho
    x.set(Math.max(0, Math.min(max, l - ancho / 2)))
    animate(w, ancho, { type: 'spring', stiffness: 600, damping: 40 })
    visible.set(1)
    if (gesto.current) gesto.current.sobre = i
    setSobre((s) => { if (s !== i) vibrar(5); return i })
  }
  const empezar = (e) => {
    const g = gesto.current
    if (!g) return
    g.activo = true
    setPresionado(true)
    try { caja.current.setPointerCapture(g.pid) } catch { /* el puntero ya se soltó */ }
    mover(e?.clientX ?? g.x)
  }
  const terminar = (elegir) => {
    const g = gesto.current
    if (!g) return
    clearTimeout(g.timer)
    gesto.current = null
    setPresionado(false)
    setSobre(null)
    if (elegir != null && opciones[elegir] && (repetir || opciones[elegir].id !== valor)) { vibrar(); onChange(opciones[elegir].id) }
    else requestAnimationFrame(() => ubicar())
  }

  const down = (e) => {
    if (e.button !== 0) return
    const tactil = e.pointerType !== 'mouse'
    gesto.current = { pid: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, activo: false, tactil }
    // con el dedo, si la fila se desliza: mantener presionado para agarrar la lente
    if (mantener && tactil) gesto.current.timer = setTimeout(() => { vibrar(10); empezar() }, 230)
  }
  const move = (e) => {
    const g = gesto.current
    if (!g || e.pointerId !== g.pid) return
    g.x = e.clientX
    if (g.activo) return mover(e.clientX)
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0
    if (mantener && g.tactil) {
      if (Math.hypot(dx, dy) > 9) { clearTimeout(g.timer); gesto.current = null } // está deslizando la fila
    } else if (Math.abs(dx) > 5) {
      empezar(e)
    } else if (Math.abs(dy) > 12) {
      gesto.current = null
    }
  }
  const up = (e) => {
    const g = gesto.current
    if (!g || e.pointerId !== g.pid) return
    if (g.activo) terminar(g.sobre ?? indiceEn(local(e.clientX)))
    else terminar(indiceEn(local(e.clientX))) // toque normal
  }
  const cancel = () => terminar(null)

  const tecla = (e, i) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const j = (i + d + opciones.length) % opciones.length
    refs.current[j]?.focus()
    onChange(opciones[j].id)
  }

  return (
    <div
      ref={caja} role="radiogroup" aria-label={ariaLabel}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={(e) => e.target === caja.current && gesto.current?.activo && cancel()}
      onContextMenu={(e) => e.preventDefault()}
      className={`segmentos relative isolate flex select-none ${mantener ? '' : 'touch-none'} ${className}`}
      data-presionado={presionado ? '' : undefined}
    >
      <motion.span
        aria-hidden
        className={`lente pointer-events-none absolute inset-y-0 left-0 -z-10 ${claseLente}`}
        style={{ x, width: w, opacity: visible, scaleX: estiraX, scaleY: estiraY }}
        animate={{ scale: presionado ? 1.14 : 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 22 }}
      />
      {opciones.map((o, i) => {
        const activa = o.id === valor
        return (
          <button
            key={o.id} ref={(el) => (refs.current[i] = el)} type="button"
            role="radio" aria-checked={activa} aria-label={o.etiqueta} title={o.etiqueta}
            tabIndex={activa || (idx < 0 && i === 0) ? 0 : -1}
            onClick={(e) => { if (e.detail === 0) onChange(o.id) }} // solo teclado; el toque lo maneja el gesto
            onKeyDown={(e) => tecla(e, i)}
            className={`relative cursor-pointer transition-[transform,color,opacity] duration-200 ${presionado && sobre === i ? 'scale-[1.14]' : ''} ${activa ? claseActiva : ''} ${claseOpcion}`}
          >
            {o.contenido}
          </button>
        )
      })}
    </div>
  )
}
