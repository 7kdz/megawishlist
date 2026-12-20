import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { useTema } from '../lib/tema.js'
import { metasDe, resumen, CATEGORIAS } from '../lib/metas.js'
import { fmtCorto } from '../lib/money.js'
import { PAIS_SLUG } from '../lib/rutas.js'
import Flag from '../components/Flag.jsx'
import { foto as fuentes } from '../lib/foto.js'

const PANELES = [
  { pais: 'CO', nombre: 'Colombia', foto: './fotos/apto-ciudad-del-rio/10.webp', frase: 'Medellín, la Prado y las motos.' },
  { pais: 'RU', nombre: 'Rusia', foto: './fotos/samara/emb-7.webp', frase: 'Samara, el Volga y la MT-09.' },
]

export default function Inicio() {
  useTema({ modo: 'oscuro', fondo: '#050506', tarjeta: '#111', acento: '#c4e8f4' })
  return (
    <main className="min-h-[calc(100svh-var(--nav-h))] bg-[#050506]">
      <div className="flex flex-col items-center px-5 pt-14 pb-10 text-center">
        <motion.img
          src="./img/logo.webp" alt="" className="size-20 rounded-full ring-2 ring-white/20"
          initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }}
        />
        <motion.h1
          className="mt-6 text-5xl font-semibold tracking-tight text-white sm:text-7xl"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.7 }}
        >
          Mega Wishlist.
        </motion.h1>
        <p className="mt-3 text-lg text-white/50">Elige dónde.</p>
      </div>

      <div className="grid gap-3 px-3 pb-3 md:grid-cols-2">
        {PANELES.map((p, i) => {
          const { ahora, despues } = metasDe(p.pais)
          const r = resumen(ahora, p.pais)
          const cats = CATEGORIAS.filter((c) => ahora.some((m) => m.categoria === c.id))
          return (
            <motion.div key={p.pais} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              <Link to={`/${PAIS_SLUG[p.pais]}`} className="group relative block h-[70vh] min-h-[480px] overflow-hidden rounded-[32px]">
                <img {...fuentes(p.foto, '(min-width: 768px) 50vw, 100vw')} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover transition duration-[1.5s] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />
                <div className="absolute top-6 left-6"><Flag pais={p.pais} className="h-8 w-12 shadow-lg" /></div>
                <div className="absolute top-6 right-6 rounded-full bg-white/15 p-3 text-white backdrop-blur transition group-hover:bg-white group-hover:text-black">
                  <ArrowUpRight className="size-5" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                  <p className="text-white/70">{p.frase}</p>
                  <h2 className="mt-1 text-6xl font-semibold tracking-tight sm:text-8xl">{p.nombre}.</h2>
                  <div className="mt-6 flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-white px-3 py-1.5 font-semibold text-black">{ahora.length} metas</span>
                    <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">{fmtCorto(r.total, 'COP')} en total</span>
                    {cats.map((c) => <span key={c.id} className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">{c.nombre}</span>)}
                    {despues.length > 0 && <span className="rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">+{despues.length} después</span>}
                  </div>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </main>
  )
}
