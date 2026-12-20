import { useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'motion/react'
import { Download, Share, SquarePlus, X, Check, MonitorDown } from 'lucide-react'
import { useAvisoInstalar, instalar, enApp, IPHONE, OS, SAFARI, vibrar } from '../lib/plataforma.js'

// "Instalar app": en Chrome/Edge/Android abre el instalador del sistema;
// en iPhone, iPad y Safari del Mac no hay instalador, así que muestra los pasos.
export function BotonInstalar({ compacto = false, grande = false, className = '' }) {
  const aviso = useAvisoInstalar()
  const [hoja, setHoja] = useState(false)
  const conPasos = IPHONE || (OS === 'mac' && SAFARI)
  if (enApp() || (!aviso && !conPasos)) return null

  const tocar = async () => {
    vibrar()
    if (aviso) await instalar()
    else setHoja(true)
  }
  return (
    <>
      <button
        onClick={tocar}
        aria-label="Instalar como app"
        className={`pulsable cursor-pointer items-center gap-1.5 rounded-full font-medium ${grande ? 'vidrio-oscuro inline-flex px-5 py-3 text-base' : compacto ? 'grid size-9 place-items-center' : 'px-3 py-1 hover:bg-(--line)'} ${className}`}
      >
        <Download className={grande ? 'size-5' : 'size-4'} />
        {!compacto && <span>{grande ? 'Instalar como app' : 'Instalar'}</span>}
      </button>
      {createPortal(<AnimatePresence>{hoja && <Hoja cerrar={() => setHoja(false)} />}</AnimatePresence>, document.body)}
    </>
  )
}

function Hoja({ cerrar }) {
  const mac = OS === 'mac'
  const pasos = mac
    ? [
        [MonitorDown, <>En la barra de menú, abre <b>Archivo</b>.</>],
        [SquarePlus, <>Elige <b>Añadir al Dock…</b></>],
        [Check, <>Ábrela desde el Dock o Launchpad, como cualquier app.</>],
      ]
    : [
        [Share, <>Toca <b>Compartir</b> {SAFARI ? 'abajo en Safari' : 'en el menú del navegador'} (el cuadro con la flecha).</>],
        [SquarePlus, <>Baja y toca <b>Añadir a pantalla de inicio</b>.</>],
        [Check, <>Toca <b>Añadir</b>. Se abre a pantalla completa, sin barras.</>],
      ]
  return (
    <div className="fixed inset-0 z-120 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Instalar como app">
      <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={cerrar} />
      <motion.div
        drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 600) cerrar() }}
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 320 }}
        className="vidrio relative m-2 w-full max-w-md rounded-[34px] p-6 pb-[calc(1.5rem+var(--sa-b))] text-(--fg) sm:pb-6"
      >
        <div className="mx-auto -mt-2 mb-4 h-1.5 w-10 rounded-full bg-current/20 sm:hidden" />
        <button onClick={cerrar} aria-label="Cerrar" className="pulsable absolute top-4 right-4 grid size-8 cursor-pointer place-items-center rounded-full bg-current/10"><X className="size-4" /></button>
        <img src="./img/app/icon-192.png" alt="" className="size-16 rounded-[18px] shadow-lg" />
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">Tenla como app.</h2>
        <p className="mt-1 text-(--muted)">{mac ? 'Queda en el Dock, en su propia ventana.' : 'Queda en tu pantalla de inicio, a pantalla completa y funciona sin internet con lo que ya viste.'}</p>
        <ol className="mt-6 space-y-4">
          {pasos.map(([Icono, texto], i) => (
            <li key={i} className="flex items-center gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-current/8"><Icono className="size-5 text-(--accent)" /></span>
              <span className="text-[15px] leading-snug">{texto}</span>
            </li>
          ))}
        </ol>
      </motion.div>
    </div>
  )
}
