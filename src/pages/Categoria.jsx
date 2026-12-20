import { lazy, Suspense } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, ShieldCheck, Sparkles, MapPin, BedDouble, Bath, Car, Ruler } from 'lucide-react'
import { useTema, TEMAS_CATEGORIA } from '../lib/tema.js'
import { metasDe, CATEGORIAS, precioEn, portada, puesto } from '../lib/metas.js'
import { fmtCorto, PAISES } from '../lib/money.js'
import { SLUG_PAIS, rutaMeta } from '../lib/rutas.js'
// el mapa (Leaflet, pesado) solo se descarga en la página de apartamentos
const MapaVarios = lazy(() => import('../components/MapaVarios.jsx'))
import Flag from '../components/Flag.jsx'
import { foto as fuentes, mini } from '../lib/foto.js'

const ease = [0.22, 1, 0.36, 1]

export default function Categoria() {
  const { pais: slug, categoria } = useParams()
  const pais = SLUG_PAIS[slug]
  const cat = CATEGORIAS.find((c) => c.id === categoria)
  useTema(TEMAS_CATEGORIA[categoria] ?? TEMAS_CATEGORIA.camionetas)
  if (!pais || !cat) return <Navigate to="/" replace />
  const { ahora, despues } = metasDe(pais, categoria)
  const props = { pais, ahora, despues }
  if (categoria === 'camionetas') return <Camionetas {...props} />
  if (categoria === 'motos') return <Motos {...props} />
  return <Apartamentos {...props} />
}

const Precio = ({ m, pais, className = '' }) => {
  const p = precioEn(m, pais)
  if (!p) return null
  return <span className={className}>{fmtCorto(p.precio[p.precio.local], p.precio.local)}</span>
}

/* ─────────── CAMIONETAS: cinematográfico, oscuro ─────────── */
function Camionetas({ pais, ahora, despues }) {
  const todas = [...ahora, ...despues]
  return (
    <main className="text-white">
      <section className="mx-auto max-w-7xl px-5 pt-20 pb-14">
        <p className="text-sm tracking-[0.3em] text-(--accent) uppercase">{PAISES[pais].nombre}</p>
        <h1 className="mt-3 text-7xl font-semibold tracking-tighter sm:text-[10rem] sm:leading-[0.85]">Camionetas.</h1>
      </section>
      {todas.map((m, i) => {
        const izq = i % 2 === 0
        const luego = m.etapa === 'despues'
        return (
          <motion.section
            key={m.id} className="relative mb-3 px-3"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: 1 }}
          >
            <Link to={rutaMeta(m, pais)} className="group relative block h-[85vh] min-h-[520px] overflow-hidden rounded-[36px]">
              <motion.img
                {...fuentes(portada(m, pais), '100vw')} alt={m.nombre} decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease }}
              />
              <div className={`absolute inset-0 ${izq ? 'bg-gradient-to-r' : 'bg-gradient-to-l'} from-black/85 via-black/30 to-transparent`} />
              <div className={`absolute inset-y-0 flex max-w-xl flex-col justify-end p-8 sm:justify-center sm:p-16 ${izq ? 'left-0' : 'right-0 sm:text-right'}`}>
                <span className="font-semibold tabular-nums text-(--accent) text-8xl tracking-tighter opacity-90 sm:text-9xl">
                  {luego ? '··' : String(puesto(m, pais)).padStart(2, '0')}
                </span>
                {luego && <span className={`mt-2 w-fit rounded-full border border-white/30 px-3 py-1 text-xs uppercase tracking-widest ${izq ? '' : 'sm:ml-auto'}`}>Para después</span>}
                <h2 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">{m.nombre}</h2>
                <p className="mt-3 text-lg text-white/70">{m.lema}</p>
                <div className={`mt-8 flex flex-wrap items-center gap-4 ${izq ? '' : 'sm:justify-end'}`}>
                  <Precio m={m} pais={pais} className="text-3xl font-semibold" />
                  {m.versiones.some((v) => v.blindada) && pais === 'CO' && <span className="flex items-center gap-1.5 text-sm text-white/70"><ShieldCheck className="size-4" /> Blindada 2+</span>}
                </div>
                <div className={`mt-6 flex gap-2 ${izq ? '' : 'sm:justify-end'}`}>
                  {m.colores?.map((c) => <span key={c.nombre} title={c.nombre} className="size-5 rounded-full ring-2 ring-white/30" style={{ background: c.hex }} />)}
                </div>
                <span className={`mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition group-hover:gap-3 ${izq ? '' : 'sm:ml-auto'}`}>
                  Descubrir <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          </motion.section>
        )
      })}
      <div className="h-16" />
    </main>
  )
}

/* ─────────── MOTOS: deportivo, condensado, carrusel ─────────── */
function Motos({ pais, ahora, despues }) {
  const todas = [...ahora, ...despues]
  const filas = [
    ['Motor', (m) => m.importa?.find((x) => x.titulo === 'Motor')?.valor ?? '—'],
    ['Peso', (m) => m.versiones[0].specs.Peso ?? '—'],
    ['Asiento', (m) => m.versiones[0].specs['Altura del asiento'] ?? '—'],
    ['Precio', (m) => { const p = precioEn(m, pais); return p ? fmtCorto(p.precio[p.precio.local], p.precio.local) : '—' }],
  ]
  return (
    <main className="overflow-hidden">
      <section className="relative mx-auto max-w-7xl px-5 pt-16 pb-6">
        <h1 className="font-cond text-[7rem] leading-[0.8] font-extrabold tracking-tight uppercase italic sm:text-[14rem]">
          Motos<span className="text-(--accent)">.</span>
        </h1>
        <p className="mt-4 max-w-md text-lg text-(--muted)">{todas.length} motos para {PAISES[pais].nombre}.<span className={todas.length > 4 ? '' : 'lg:hidden'}> Desliza →</span></p>
      </section>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-(--margen) pt-6 pb-14 scroll-px-(--margen)" style={{ '--margen': 'max(1.25rem, calc((100vw - 80rem) / 2 + 1.25rem))' }}>
        {todas.map((m, i) => {
          const t = m.tema ?? {}
          const oscuro = t.modo === 'oscuro'
          return (
            <motion.div
              key={m.id} className="w-[78vw] shrink-0 snap-start sm:w-[320px] lg:w-[calc((min(100vw,80rem)-2.5rem-3.75rem)/4)]"
              initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.7, ease }}
            >
              <Link to={rutaMeta(m, pais)} className="group flex h-full flex-col overflow-hidden rounded-[28px] shadow-xl shadow-black/10 transition hover:-translate-y-2" style={{ background: t.fondo, color: oscuro ? '#fff' : '#0b0b0d' }}>
                <div className="relative aspect-[4/3] overflow-hidden bg-white">
                  <img {...fuentes(portada(m, pais), '(min-width: 1024px) 25vw, 320px')} alt={m.nombre} loading="lazy" decoding="async" className={`h-full w-full transition duration-700 group-hover:scale-105 ${(!m.portada && m.colores?.[0]?.vertical) ? 'object-cover' : 'object-contain p-4 pt-10'}`} />
                  <span className="absolute top-3 left-4 font-cond text-4xl font-extrabold italic drop-shadow-[0_2px_6px_rgba(0,0,0,.45)]" style={{ color: (!m.portada && m.colores?.[0]?.vertical) ? '#fff' : t.acento ?? '#0b0b0d' }}>
                    {puesto(m, pais) ? `#${puesto(m, pais)}` : ''}
                  </span>
                  <span className="absolute top-4 right-4 flex gap-1">{m.paises.map((p) => <Flag key={p} pais={p} />)}</span>
                  {m.estado && <span className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-black/80 px-3 py-1 text-xs font-semibold text-white"><Sparkles className="size-3.5" /> {m.estado}</span>}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="h-1 w-12 rounded-full" style={{ background: t.acento }} />
                  <h2 className="mt-4 font-cond text-3xl leading-none font-extrabold uppercase">{m.nombre}</h2>
                  <p className="mt-2 text-sm opacity-70">{m.lema}</p>
                  <div className="mt-auto flex items-end justify-between pt-6">
                    <Precio m={m} pais={pais} className="font-cond text-3xl font-semibold" />
                    <span className="flex size-11 items-center justify-center rounded-full transition group-hover:scale-110" style={{ background: t.acento, color: '#fff' }}><ArrowUpRight className="size-5" /></span>
                  </div>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>

      <section className="bg-ink py-20 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="font-cond text-6xl font-extrabold uppercase italic">Cara a cara</h2>
          <div className="no-scrollbar mt-10 overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed text-left">
              <thead>
                <tr>
                  <th className="w-32" />
                  {todas.map((m) => (
                    <th key={m.id} className="px-3 pb-6 align-bottom">
                      <Link to={rutaMeta(m, pais)} className="block">
                        <img src={mini(portada(m, pais))} alt="" loading="lazy" decoding="async" className={`mb-3 aspect-[4/3] w-full rounded-xl bg-white ${(!m.portada && m.colores?.[0]?.vertical) ? 'object-cover' : 'object-contain p-2'}`} />
                        <span className="font-cond text-xl leading-tight font-semibold uppercase">{m.nombre}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.map(([k, fn]) => (
                  <tr key={k} className="border-t border-white/10">
                    <td className="py-4 text-sm text-white/50 uppercase">{k}</td>
                    {todas.map((m) => <td key={m.id} className="px-3 py-4 font-cond text-2xl font-semibold">{fn(m)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}

/* ─────────── APARTAMENTOS: editorial, serif, mapa ─────────── */
function Apartamentos({ pais, ahora }) {
  const conMapa = ahora.filter((m) => m.ubicacion?.lat && m.anuncio)
  const ciudad = pais === 'CO' ? 'Medellín' : 'Samara'
  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 pt-20 pb-12">
        <p className="font-serif text-xl text-(--accent) italic">{ciudad}, {PAISES[pais].nombre}</p>
        <h1 className="mt-2 font-serif text-7xl font-light tracking-tight sm:text-[9rem] sm:leading-[0.9]">Apartamentos</h1>
        {ahora.length > 1 && <p className="mt-6 max-w-lg text-lg text-(--muted)">{ahora.length} opciones, de menor a mayor precio. Todos los datos y fotos quedan guardados aunque el anuncio desaparezca.</p>}
      </section>

      {conMapa.length > 1 && (
        <section className="mx-auto max-w-7xl px-5 pb-16">
          <Suspense fallback={<div className="h-[420px] w-full animate-pulse rounded-[28px] bg-(--card)" />}>
            <MapaVarios
              color="#b5532f"
              puntos={conMapa.map((m, i) => ({ id: m.id, to: rutaMeta(m, pais), lat: m.ubicacion.lat, lon: m.ubicacion.lon, n: i + 1, titulo: `${m.zona} · ${fmtCorto(precioEn(m, pais).precio.COP, 'COP')}` }))}
            />
          </Suspense>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 pb-20">
        {ahora.map((m, i) => {
          const p = precioEn(m, pais)
          const f = m.ficha ?? {}
          const izq = i % 2 === 0
          return (
            <motion.article
              key={m.id} className="border-t border-(--line) py-12"
              initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, ease }}
            >
              <Link to={rutaMeta(m, pais)} className={`group grid items-center gap-8 md:grid-cols-[1.4fr_1fr] ${izq ? '' : 'md:[&>*:first-child]:order-2'}`}>
                <div className="relative overflow-hidden rounded-[4px]">
                  <img {...fuentes(portada(m, pais), '(min-width: 768px) 58vw, 100vw')} alt={m.nombre} loading={i ? 'lazy' : undefined} decoding="async" className="aspect-[4/3] w-full object-cover transition duration-1000 group-hover:scale-105" />
                  {m.galeria?.length > 1 && (
                    <div className="absolute right-3 bottom-3 flex gap-1.5">
                      {m.galeria.slice(1, 4).map((g) => <img key={g.src} src={mini(g.src)} alt="" loading="lazy" decoding="async" className="size-16 rounded-[3px] object-cover ring-2 ring-white" />)}
                      {m.galeria.length > 4 && <span className="grid size-16 place-items-center rounded-[3px] bg-black/60 text-sm font-medium text-white ring-2 ring-white">+{m.galeria.length - 4}</span>}
                    </div>
                  )}
                </div>
                <div>
                  <span className="font-serif text-7xl font-light text-(--accent)">{String(i + 1).padStart(2, '0')}</span>
                  <h2 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">{m.zona}</h2>
                  <p className="mt-3 font-serif text-lg text-(--muted) italic">{m.lema}</p>
                  {p && <p className="mt-6 font-serif text-4xl">{fmtCorto(p.precio[p.precio.local], p.precio.local)}</p>}
                  <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    {m.m2 && <span className="flex items-center gap-2"><Ruler className="size-4 text-(--accent)" /> {m.m2} m²</span>}
                    {f.Habitaciones && <span className="flex items-center gap-2"><BedDouble className="size-4 text-(--accent)" /> {f.Habitaciones} hab.</span>}
                    {f.Baños && <span className="flex items-center gap-2"><Bath className="size-4 text-(--accent)" /> {f.Baños} baños</span>}
                    {(f.Parqueaderos ?? f.Parqueadero) && <span className="flex items-center gap-2"><Car className="size-4 text-(--accent)" /> {f.Parqueaderos ?? f.Parqueadero}</span>}
                    {m.ubicacion && <span className="col-span-2 flex items-center gap-2 text-(--muted)"><MapPin className="size-4 text-(--accent)" /> {m.ubicacion.nombre}</span>}
                  </div>
                  <span className="mt-8 inline-flex items-center gap-2 border-b border-(--fg) pb-1 text-sm font-medium transition group-hover:gap-3">
                    Ver el apartamento <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            </motion.article>
          )
        })}
      </section>
    </main>
  )
}

