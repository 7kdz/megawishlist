import { Link, useParams, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Clock, ShieldCheck } from 'lucide-react'
import { useTema, TEMAS_PAIS } from '../lib/tema.js'
import { metasDe, resumen, CATEGORIAS, precioEn, portada, TIPOS } from '../lib/metas.js'
import { fmtCorto, progreso } from '../lib/money.js'
import { SLUG_PAIS, PAIS_SLUG, rutaMeta } from '../lib/rutas.js'
import Progress from '../components/Progress.jsx'
import { foto as fuentes, mini } from '../lib/foto.js'

const FRANJAS = {
  CO: [['#FCD116', 2], ['#003893', 1], ['#CE1126', 1]],
  RU: [['#ffffff', 1], ['#0039A6', 1], ['#D52B1E', 1]],
}
const ease = [0.22, 1, 0.36, 1]
// Portada de cada categoría (distinta de la meta #1 que ya sale arriba)
const PORTADAS = {
  CO: { camionetas: './fotos/hilux/oficial-portada.webp', motos: './fotos/xr300l/negra.webp', apartamentos: './fotos/apto-castropol/03.webp' },
  RU: { camionetas: './fotos/prado23/ru-negro-2/ext-01.webp', motos: './fotos/mt09sp/Lifestyle2.webp', apartamentos: './fotos/samara/emb-7.webp' },
}

export default function Pais() {
  const { pais: slug } = useParams()
  const pais = SLUG_PAIS[slug]
  useTema(TEMAS_PAIS[pais] ?? TEMAS_PAIS.CO)
  if (!pais) return <Navigate to="/" replace />

  const nombre = pais === 'CO' ? 'Colombia' : 'Rusia'
  const { ahora, despues } = metasDe(pais)
  // mi número 1: el primero de la primera sección (camionetas)
  const top = ahora[0]
  const r = resumen(ahora, pais)
  const pTop = top && precioEn(top, pais)

  return (
    <main>
      {/* franja de la bandera */}
      <div className="flex h-2">{FRANJAS[pais].map(([c, f]) => <div key={c} style={{ background: c, flex: f }} className="ring-1 ring-black/5" />)}</div>

      <section className="mx-auto max-w-7xl px-5 pt-16 pb-10">
        <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease }} className="text-7xl font-semibold tracking-tighter sm:text-[9rem] sm:leading-[0.9]">
          {nombre}.
        </motion.h1>
        <div className="mt-8 flex flex-wrap gap-x-12 gap-y-4">
          <Dato valor={ahora.length} label="metas" />
          <Dato valor={fmtCorto(r.total, 'COP')} label="en total" />
          <Dato valor={`${r.pct.toFixed(0)}%`} label="ahorrado" />
        </div>
      </section>

      {/* MI NÚMERO 1 */}
      {top && (
        <section className="mx-auto max-w-7xl px-5 pb-16">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease }}>
            <Link to={rutaMeta(top, pais)} className="group relative block aspect-[4/5] overflow-hidden rounded-[36px] sm:aspect-[21/9]">
              <img {...fuentes(portada(top, pais), '(min-width: 1280px) 1240px, 100vw')} alt={top.nombre} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover transition duration-[1.5s] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent sm:bg-gradient-to-r sm:from-black/80 sm:via-black/30" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-white sm:inset-y-0 sm:flex sm:max-w-xl sm:flex-col sm:justify-center sm:p-14">
                <span className="w-fit rounded-full bg-white px-3 py-1 text-xs font-bold tracking-wide text-black uppercase">Mi número 1</span>
                <h2 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">{top.nombre}</h2>
                <p className="mt-3 text-lg text-white/75">{top.lema}</p>
                {pTop && <p className="mt-6 text-2xl font-semibold">{fmtCorto(pTop.precio[pTop.precio.local], pTop.precio.local)} <span className="text-base font-normal text-white/60">· {pTop.version.nombre}</span></p>}
                {top.versiones.some((v) => v.blindada) && pais === 'CO' && (
                  <span className="mt-3 inline-flex w-fit items-center gap-1.5 text-sm text-white/80"><ShieldCheck className="size-4" /> Blindaje nivel 2+</span>
                )}
                <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-medium backdrop-blur transition group-hover:bg-white group-hover:text-black">
                  Ver la meta <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          </motion.div>
        </section>
      )}

      {/* CATEGORÍAS (bento) */}
      <section className="mx-auto max-w-7xl px-5 pb-20">
        <h2 className="mb-6 text-3xl font-semibold tracking-tight">Por categoría.</h2>
        <div className="grid auto-rows-[260px] gap-4 md:grid-cols-3">
          {CATEGORIAS.map((c, i) => {
            const items = metasDe(pais, c.id)
            const todos = [...items.ahora, ...items.despues]
            if (!todos.length) return null
            const grande = i === 0
            const foto = PORTADAS[pais]?.[c.id] ?? portada(items.ahora[0] ?? todos[0], pais)
            return (
              <motion.div
                key={c.id} className={grande ? 'md:col-span-2 md:row-span-2' : ''}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease }}
              >
                <Link to={`/${PAIS_SLUG[pais]}/${c.id}`} className="group relative block h-full overflow-hidden rounded-[28px]">
                  <img {...fuentes(foto, grande ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 100vw')} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white">
                    <div>
                      <div className="text-sm text-white/70">{todos.length} {todos.length === 1 ? 'meta' : 'metas'}</div>
                      <div className={`${grande ? 'text-5xl' : 'text-3xl'} font-semibold tracking-tight`}>{c.nombre}</div>
                    </div>
                    <span className="rounded-full bg-white/15 p-3 backdrop-blur transition group-hover:bg-white group-hover:text-black"><ArrowUpRight className="size-5" /></span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* EN ORDEN */}
      <section className="bg-(--card) py-20">
        <div className="mx-auto max-w-5xl px-5">
          <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">En orden.</h2>
          <p className="mt-2 text-(--muted)">Cada sección en su orden: lo primero que voy a tener en {nombre} y lo que sigue.</p>
          {/* cada sección con su propio orden, desde el 1 */}
          {CATEGORIAS.map((c) => {
            const lista = ahora.filter((m) => m.categoria === c.id)
            if (!lista.length) return null
            return (
          <div key={c.id} className="mt-12">
          <Link to={`/${PAIS_SLUG[pais]}/${c.id}`} className="group flex items-center justify-between border-b-2 border-(--fg) pb-3">
            <h3 className="text-2xl font-semibold tracking-tight">{c.nombre}</h3>
            <span className="flex items-center gap-1 text-sm text-(--muted) group-hover:text-(--fg)">{lista.length} {lista.length === 1 ? 'meta' : 'metas'} <ArrowRight className="size-4" /></span>
          </Link>
          <ol>
            {lista.map((m, i) => {
              const p = precioEn(m, pais)
              const pr = progreso(m)
              return (
                <motion.li key={m.id} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04, duration: 0.5 }}>
                  <Link to={rutaMeta(m, pais)} className="group grid grid-cols-[3.5rem_5rem_1fr_auto] items-center gap-4 border-b border-(--line) py-5 sm:grid-cols-[5rem_8rem_1fr_auto] sm:gap-6">
                    <span className="text-4xl font-semibold tracking-tighter text-(--accent) tabular-nums sm:text-6xl">{String(i + 1).padStart(2, '0')}</span>
                    <img src={mini(portada(m, pais))} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-(--muted) uppercase">{TIPOS[m.tipo]}{m.estado ? ` · ${m.estado}` : ''}</div>
                      <div className="truncate text-lg font-semibold tracking-tight sm:text-2xl">{m.nombre}</div>
                      {pr && <Progress pct={pr.pct} className="mt-2 h-1 max-w-xs" track="bg-(--line)" />}
                    </div>
                    <div className="text-right">
                      {p && <div className="font-semibold sm:text-lg">{fmtCorto(p.precio[p.precio.local], p.precio.local)}</div>}
                      <ArrowRight className="ml-auto size-4 text-(--muted) transition group-hover:translate-x-1 group-hover:text-(--fg)" />
                    </div>
                  </Link>
                </motion.li>
              )
            })}
          </ol>
          </div>
            )
          })}
        </div>
      </section>

      {despues.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20">
          <div className="flex items-center gap-3"><Clock className="size-6 text-(--muted)" /><h2 className="text-3xl font-semibold tracking-tight">Para después.</h2></div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {despues.map((m) => {
              const p = precioEn(m, pais)
              return (
                <Link key={m.id} to={rutaMeta(m, pais)} className="group flex items-center gap-5 rounded-3xl bg-(--card) p-4 ring-1 ring-(--line) transition hover:shadow-lg">
                  <img src={mini(portada(m, pais))} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-36 rounded-2xl object-cover grayscale transition group-hover:grayscale-0" />
                  <div>
                    <div className="text-lg font-semibold tracking-tight">{m.nombre}</div>
                    <div className="text-sm text-(--muted)">{m.lema}</div>
                    {p && <div className="mt-2 text-sm font-medium">{fmtCorto(p.precio[p.precio.local], p.precio.local)}</div>}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </main>
  )
}

function Dato({ valor, label }) {
  return (
    <div>
      <div className="text-4xl font-semibold tracking-tight">{valor}</div>
      <div className="text-sm text-(--muted)">{label}</div>
    </div>
  )
}
