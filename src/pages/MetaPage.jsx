import { useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowRight, ExternalLink, Target, Check, ShieldCheck, Sparkles, Archive, Expand } from 'lucide-react'
import { metas, config } from '../data/metas.js'
import { PAISES, fmt, fmtCorto, precioTriple, progreso } from '../lib/money.js'
import { TIPOS, metasDe, portada, puesto, CATEGORIAS } from '../lib/metas.js'
import { useTema, TEMAS_CATEGORIA } from '../lib/tema.js'
import { SLUG_PAIS, rutaMeta } from '../lib/rutas.js'
import Figura from '../components/Figura.jsx'
import Flag from '../components/Flag.jsx'
import Progress from '../components/Progress.jsx'
import Galeria, { Visor } from '../components/Galeria.jsx'
import Segmentos from '../components/Segmentos.jsx'
import Mapa from '../components/Mapa.jsx'
import Giro360 from '../components/Giro360.jsx'
import { foto as fuentes, mini } from '../lib/foto.js'

const ease = [0.22, 1, 0.36, 1]
const aparecer = {
  initial: { y: 40, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, ease },
}
// Tipografía de títulos según la categoría
const TITULO = {
  camionetas: 'font-sans font-semibold tracking-tight',
  motos: 'font-cond font-extrabold uppercase italic tracking-tight',
  apartamentos: 'font-serif font-light tracking-tight',
}

// muestra de un color: textura, dos tonos o color plano
const fondoColor = (c) => (c.muestra ? { background: `${c.hex} url(${mini(c.muestra)}) center / cover` } : { background: c.hex2 ? `linear-gradient(135deg, ${c.hex} 55%, ${c.hex2} 55%)` : c.hex })

function Titulo({ tit, children, className = '' }) {
  return <motion.h2 {...aparecer} className={`text-4xl sm:text-6xl ${tit} ${className}`}>{children}</motion.h2>
}

// key = id: al pasar a otra meta todo vuelve a empezar (color incluido)
export default function MetaPage() {
  const { id } = useParams()
  return <Meta key={id} />
}

function Meta() {
  const { id, pais: slug } = useParams()
  const meta = metas.find((m) => m.id === id)
  // país desde el que entré (si la meta está en ese país); si no, el primero
  const pais = meta?.paises.includes(SLUG_PAIS[slug]) ? SLUG_PAIS[slug] : meta?.paises[0]
  useTema(meta?.tema ?? TEMAS_CATEGORIA[meta?.categoria] ?? TEMAS_CATEGORIA.camionetas)
  // empieza en el primer color del que hay fotos en este país (si las fotos dicen el país)
  const [ci, setCi] = useState(() => Math.max(0, meta?.colores?.findIndex((c) => meta.galeria?.some((g) => g.color === c.nombre && g.pais === pais)) ?? 0))
  // visor a pantalla completa para la portada y las fotos de versiones: { fotos, i }
  const [visor, setVisor] = useState(null)
  const setVisorI = useCallback((v) => setVisor((s) => { const i = typeof v === 'function' ? v(s.i) : v; return i == null ? null : { ...s, i } }), [])
  if (!meta) {
    return (
      <main className="py-32 text-center">
        <p className="text-(--muted)">Esa meta no existe.</p>
        <Link to="/" className="mt-4 inline-block text-(--accent)">Volver al inicio</Link>
      </main>
    )
  }
  const tit = TITULO[meta.categoria]
  const colores = meta.colores?.length ? meta.colores : [{ nombre: '', hex: '#888' }]
  const color = colores[ci]
  const p = progreso(meta)
  const objIdx = meta.objetivo?.version ?? 0
  const esVivienda = meta.tipo === 'apartamento' || meta.tipo === 'casa'
  const foto = color.fotoPais?.[pais] ?? color.foto ?? portada(meta)
  const conGiro = colores.filter((c) => c.giro?.length)
  // la portada abre el visor con ella y las fotos de ese color (o todas si no hay)
  const abrirPortada = () => {
    if (!foto) return
    const colorDe = (g) => g.color ?? g.grupo
    const deEste = (meta.galeria ?? []).filter((g) => (!g.pais || g.pais === pais) && (colores.length < 2 || colorDe(g) === color.nombre))
    const resto = deEste.length ? deEste : (meta.galeria ?? [])
    setVisor({ fotos: [{ src: foto, alt: `${meta.nombre}${color.nombre ? ' · ' + color.nombre : ''}` }, ...resto.filter((g) => g.src !== foto)], i: 0 })
  }
  const secciones = [
    conGiro.length > 0 && ['giro', '360°'],
    meta.galeria?.length && ['galeria', 'Fotos'],
    esVivienda ? ['ficha', 'Ficha'] : ['versiones', meta.versiones.length > 1 ? 'Versiones' : 'Ficha'],
    ['precio', 'Precio'],
    p && ['meta', 'Cuánto falta'],
  ].filter(Boolean)

  return (
    <main>
      {/* ───── HERO ───── */}
      {meta.categoria === 'motos' ? (
        <HeroMoto meta={meta} foto={foto} color={color} tit={tit} abrir={abrirPortada} />
      ) : (
        <HeroFoto meta={meta} foto={foto} color={color} tit={tit} abrir={abrirPortada} />
      )}

      {/* ───── barra fija con secciones y colores ───── */}
      {/* en iPhone es una segunda cápsula de vidrio; en el resto, una barra a lo ancho */}
      <div className="sticky top-(--nav-h) z-40 iphone:px-2 iphone:pt-1.5">
        <div className="vidrio iphone:rounded-full">
          <div className="no-scrollbar mx-auto flex h-14 max-w-7xl items-center gap-5 overflow-x-auto px-5 text-sm iphone:h-12 iphone:px-4">
            <span className={`shrink-0 text-lg max-sm:hidden ${tit}`}>{meta.nombre}</span>
            <div className="flex shrink-0 items-center gap-5 sm:ml-auto">
              {secciones.map(([a, t]) => <a key={a} href={`#${a}`} onClick={(e) => { e.preventDefault(); document.getElementById(a)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} className="pulsable text-(--muted) hover:text-(--fg)">{t}</a>)}
            </div>
            {colores.length > 1 && (
              <div className="flex shrink-0 items-center max-sm:order-first max-sm:border-r max-sm:pr-3 sm:border-l sm:pl-4 border-(--line)">
                {/* presiona y arrastra el anillo entre colores */}
                <Segmentos
                  ariaLabel="Colores" valor={ci} onChange={setCi} mantener
                  claseLente="lente-anillo" claseOpcion="grid size-9 place-items-center rounded-full"
                  opciones={colores.map((c, i) => ({
                    id: i, etiqueta: `Color ${c.nombre}`,
                    contenido: <span className="block size-6.5 rounded-full ring-1 ring-(--line) sm:size-6" style={fondoColor(c)} />,
                  }))}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ───── 360° ───── */}
      {conGiro.length > 0 && (
        <section id="giro" className="overflow-hidden py-20">
          <div className="mx-auto max-w-7xl px-5">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Titulo tit={tit}>Dale la vuelta.</Titulo>
                <p className="mt-3 text-(--muted)">360° · {(color.giro ? color : conGiro[0]).nombre}</p>
              </div>
              {conGiro.length > 1 && (
                <Segmentos
                  ariaLabel="Color del 360" valor={ci} onChange={setCi} mantener
                  className="vidrio rounded-full p-1" claseOpcion="flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 text-sm font-medium"
                  opciones={conGiro.map((c) => ({
                    id: colores.indexOf(c), etiqueta: c.nombre,
                    contenido: <><span className="size-6 rounded-full ring-1 ring-black/10" style={fondoColor(c)} />{c.nombre}</>,
                  }))}
                />
              )}
            </div>
            <motion.div {...aparecer} className="mt-6">
              <Giro360 key={(color.giro ? color : conGiro[0]).nombre} frames={(color.giro ? color : conGiro[0]).giro} alt={meta.nombre} />
            </motion.div>
          </div>
        </section>
      )}

      {/* ───── LO QUE MÁS ME IMPORTA ───── */}
      {meta.importa?.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-24">
          <div className="grid gap-px overflow-hidden rounded-[28px] bg-(--line) sm:grid-cols-3">
            {meta.importa.map((x, i) => (
              <motion.div key={x.titulo} {...aparecer} transition={{ ...aparecer.transition, delay: i * 0.08 }} className="bg-(--bg) p-8 sm:p-10">
                <div className="text-sm font-medium tracking-widest text-(--muted) uppercase">{x.titulo}</div>
                <div className={`mt-3 text-6xl text-(--accent) sm:text-7xl ${tit}`}>{x.valor}</div>
                <div className="mt-3 text-(--muted)">{x.detalle}</div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ───── GALERÍA ───── */}
      {meta.galeria?.length > 0 && (
        <section id="galeria" className="py-20">
          <div className="mx-auto max-w-7xl px-5">
            <Titulo tit={tit}>{esVivienda ? 'Cada rincón.' : 'Todos los ángulos.'}</Titulo>
            {meta.notaFotos && <p className="mt-3 text-(--muted)">{meta.notaFotos}</p>}
            <div className="mt-10"><Galeria fotos={meta.galeria} color={colores.length > 1 ? color.nombre : null} colores={colores.map((c) => c.nombre)} pais={pais} /></div>
          </div>
        </section>
      )}

      {/* ───── VIVIENDA o VERSIONES ───── */}
      {esVivienda ? (
        <Vivienda meta={meta} tit={tit} />
      ) : (
        <section id="versiones" className="bg-(--card) py-24">
          <div className="mx-auto max-w-7xl px-5">
            {meta.versiones.length > 1
              ? <Versiones meta={meta} color={color} objIdx={objIdx} tit={tit} abrir={(fotos, i) => setVisor({ fotos, i })} />
              : <Ficha v={meta.versiones[0]} tit={tit} />}
          </div>
        </section>
      )}

      {/* ───── PRECIO POR PAÍS ───── */}
      <section id="precio" className="mx-auto max-w-7xl px-5 py-24">
        <Titulo tit={tit}>Precio{meta.paises.length > 1 ? ' en cada país' : ''}.</Titulo>
        <p className="mt-3 text-(--muted)">Aproximados y redondeados hacia arriba · 1 USD = {fmt(config.tasas.COP, 'COP')} = {fmt(config.tasas.RUB, 'RUB')}</p>
        <div className={`mt-12 grid gap-10 ${meta.paises.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {meta.paises.map((c) => (
            <motion.div key={c} {...aparecer}>
              <div className="flex items-center gap-3 border-b border-(--line) pb-4">
                <Flag pais={c} className="h-5 w-8" />
                <h3 className="text-xl font-semibold">{PAISES[c].nombre}</h3>
              </div>
              {meta.versiones.map((v, i) => {
                const pr = precioTriple(v, c)
                if (!pr) return null
                const otras = ['COP', 'RUB', 'USD'].filter((m) => m !== pr.local)
                return (
                  <div key={v.nombre} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-(--line) py-6">
                    <span className="flex items-center gap-2 text-(--muted)">
                      {v.nombre}
                      {i === objIdx && meta.objetivo?.pais === c && <Target className="size-4 text-(--accent)" />}
                    </span>
                    <div className="text-right">
                      <div className={`text-4xl ${tit}`}>{fmt(pr[pr.local], pr.local)}</div>
                      <div className="mt-1 text-sm text-(--muted)">{otras.map((m) => `≈ ${fmtCorto(pr[m], m)}`).join('  ·  ')}</div>
                    </div>
                  </div>
                )
              })}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── CUÁNTO ME FALTA (invertido) ───── */}
      {p && (
        <section id="meta" className="bg-(--fg) py-24 text-(--bg)">
          <div className="mx-auto max-w-5xl px-5">
            <div className="grid items-end gap-10 md:grid-cols-2">
              <div>
                <motion.h2 {...aparecer} className={`text-4xl sm:text-6xl ${tit}`}>Cuánto me falta.</motion.h2>
                <p className="mt-3 opacity-60">{p.version.nombre} en {PAISES[p.pais].nombre}</p>
              </div>
              <div className={`text-8xl text-(--accent) md:text-right sm:text-9xl ${tit}`}>{p.pct.toFixed(p.pct < 10 ? 1 : 0)}%</div>
            </div>
            <Progress pct={p.pct} className="mt-10 h-3" track="bg-current/15" />
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              <Cifra label="Meta" valor={fmt(p.meta, 'COP')} sub={`≈ ${fmt(p.meta / config.tasas.COP, 'USD')}`} />
              <Cifra label={<><Check className="size-4" /> Ahorrado</>} valor={fmt(p.ahorrado, 'COP')} sub={`≈ ${fmt(p.ahorrado / config.tasas.COP, 'USD')}`} />
              <Cifra label={<><Target className="size-4" /> Falta</>} valor={fmt(p.falta, 'COP')} sub={`≈ ${fmt(p.falta / config.tasas.COP, 'USD')}`} />
            </div>
          </div>
        </section>
      )}

      {/* ───── NOTAS ───── */}
      {(meta.notas || meta.link) && (
        <section className="mx-auto max-w-4xl px-5 py-20 text-center">
          {meta.notas && <motion.p {...aparecer} className={`text-2xl leading-snug sm:text-3xl ${meta.categoria === 'apartamentos' ? 'font-serif italic' : ''}`}>“{meta.notas}”</motion.p>}
          {meta.link && (
            <a href={meta.link} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-1.5 text-(--accent) hover:underline">
              Ver referencia <ExternalLink className="size-4" />
            </a>
          )}
        </section>
      )}

      <Siguiente meta={meta} pais={pais} tit={tit} />
      <AnimatePresence>{visor && <Visor fotos={visor.fotos} i={visor.i} setI={setVisorI} />}</AnimatePresence>
    </main>
  )
}

function HeroFoto({ meta, foto, color, tit, abrir }) {
  if (color.recorte) return <HeroRecorte meta={meta} foto={foto} color={color} tit={tit} abrir={abrir} />
  return (
    <section className="relative h-[min(calc(100svh-var(--nav-h)),62vw)] min-h-[520px] overflow-hidden">
      <AnimatePresence mode="popLayout">
        <motion.img
          key={foto} {...fuentes(foto, '100vw')} fetchPriority="high" alt={`${meta.nombre} ${color.nombre}`}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30" />
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-14 text-white">
        <Etiquetas meta={meta} />
        <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease }} className={`mt-4 max-w-4xl text-6xl text-balance sm:text-8xl ${tit}`}>
          {meta.nombre}
        </motion.h1>
        {meta.lema && <p className={`mt-4 max-w-2xl text-xl text-white/80 sm:text-2xl ${meta.categoria === 'apartamentos' ? 'font-serif italic' : ''}`}>{meta.lema}</p>}
        {color.nombre && meta.colores?.length > 1 && <p className="mt-6 text-sm text-white/60">Color: <span className="text-white">{color.nombre}</span> · cámbialo en la barra de abajo</p>}
      </div>
      {foto && (
        <button onClick={abrir} className="vidrio-oscuro pulsable absolute right-5 bottom-14 hidden cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium sm:flex">
          <Expand className="size-4" /> Ver en grande
        </button>
      )}
      <button onClick={abrir} aria-label="Ver la foto en grande" className="absolute inset-0 -z-0 cursor-zoom-in sm:hidden" />
    </section>
  )
}

// Para fotos de estudio con fondo transparente: el carro "flota" sobre el fondo del tema
function HeroRecorte({ meta, foto, color, tit, abrir }) {
  return (
    <section className="relative overflow-hidden pt-10 pb-12">
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 55% at 50% 62%, var(--card), transparent 70%)' }} />
      <div className="relative mx-auto max-w-7xl px-5">
        <Etiquetas meta={meta} />
        <motion.h1 initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease }} className={`mt-4 max-w-4xl text-6xl text-balance sm:text-8xl ${tit}`}>
          {meta.nombre}
        </motion.h1>
        {meta.lema && <p className="mt-4 max-w-2xl text-xl text-(--muted) sm:text-2xl">{meta.lema}</p>}
        <div className="relative mt-4">
          <div className="absolute inset-x-[18%] bottom-[22%] h-[7%] rounded-[50%] bg-black/30 blur-2xl" />
          <AnimatePresence mode="wait">
            <motion.img
              key={foto} {...fuentes(foto, '(min-width: 1280px) 1240px, 100vw')} fetchPriority="high" alt={`${meta.nombre} ${color.nombre}`}
              onClick={abrir} className="relative mx-auto max-h-[62vh] w-full cursor-zoom-in object-contain"
              initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.7, ease }}
            />
          </AnimatePresence>
        </div>
        {color.nombre && meta.colores?.length > 1 && <p className="text-center text-sm text-(--muted)">Color: <span className="text-(--fg)">{color.nombre}</span> · cámbialo en la barra de abajo</p>}
      </div>
    </section>
  )
}

function HeroMoto({ meta, foto, color, tit, abrir }) {
  // Foto vertical: título a un lado y la moto al otro, sin franjas vacías
  if (color.vertical) {
    return (
      <section className="relative overflow-hidden pt-10 pb-16">
        <div className="pointer-events-none absolute -bottom-10 left-0 font-cond text-[22vw] leading-none font-extrabold text-(--accent) uppercase italic opacity-15 select-none">
          {meta.nombre.split(' ').slice(-1)[0]}
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 md:grid-cols-[1.15fr_0.85fr]">
          <div>
            <Etiquetas meta={meta} />
            <motion.h1 initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease }} className={`mt-4 text-7xl leading-[0.85] sm:text-8xl lg:text-9xl ${tit}`}>
              {meta.nombre}
            </motion.h1>
            {meta.lema && <p className="mt-6 max-w-md text-xl text-(--muted)">{meta.lema}</p>}
            {color.nombre && meta.colores?.length > 1 && <p className="mt-8 text-sm text-(--muted)">Color: <span className="text-(--fg)">{color.nombre}</span> · cámbialo en la barra de abajo</p>}
          </div>
          <AnimatePresence mode="wait">
            <motion.img
              key={foto} {...fuentes(foto, '(min-width: 768px) 40vw, 100vw')} fetchPriority="high" alt={`${meta.nombre} ${color.nombre}`}
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.7, ease }}
              onClick={abrir} className="mx-auto max-h-[78vh] w-auto cursor-zoom-in rounded-[32px] object-cover shadow-2xl shadow-black/40"
            />
          </AnimatePresence>
        </div>
      </section>
    )
  }
  return (
    <section className="relative overflow-hidden pt-10 pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-6 text-center font-cond text-[22vw] leading-none font-extrabold text-(--accent) uppercase italic opacity-15 select-none">
        {meta.nombre.split(' ').slice(-1)[0]}
      </div>
      <div className="relative mx-auto max-w-7xl px-5">
        <Etiquetas meta={meta} />
        <motion.h1 initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease }} className={`mt-4 text-7xl leading-[0.85] sm:text-9xl ${tit}`}>
          {meta.nombre}
        </motion.h1>
        {meta.lema && <p className="mt-4 max-w-xl text-xl text-(--muted)">{meta.lema}</p>}
        <AnimatePresence mode="wait">
          <motion.div key={foto} initial={{ opacity: 0, x: 80 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -80 }} transition={{ duration: 0.6, ease }} className="mt-10 overflow-hidden rounded-[32px] bg-(--card) shadow-2xl shadow-black/30">
            {foto ? <img {...fuentes(foto, '(min-width: 1280px) 1240px, 100vw')} fetchPriority="high" alt={`${meta.nombre} ${color.nombre}`} onClick={abrir} className="max-h-[70vh] w-full cursor-zoom-in object-contain" /> : <Figura tipo="moto" color={color} className="mx-auto max-h-[60vh] w-full p-10" />}
          </motion.div>
        </AnimatePresence>
        {color.nombre && <p className="mt-4 text-center text-sm text-(--muted)">{color.nombre}</p>}
      </div>
    </section>
  )
}

function Etiquetas({ meta }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
      <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur ring-1 ring-current/20">{TIPOS[meta.tipo]}</span>
      {meta.paises.map((c) => [c, puesto(meta, c)]).filter(([, n]) => n).map(([c, n]) => (
        <span key={c} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 backdrop-blur ring-1 ring-current/20"><Flag pais={c} className="h-3 w-4" /> #{n} en {CATEGORIAS.find((x) => x.id === meta.categoria)?.nombre.toLowerCase()}</span>
      ))}
      {meta.estado && <span className="flex items-center gap-1 rounded-full bg-(--accent) px-3 py-1 text-white"><Sparkles className="size-3.5" /> {meta.estado}</span>}
      {meta.etapa === 'despues' && <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur ring-1 ring-current/20">Para después</span>}
    </div>
  )
}

function Cifra({ label, valor, sub }) {
  return (
    <div className="border-t border-current/20 pt-4">
      <div className="flex items-center gap-1.5 text-sm opacity-60">{label}</div>
      <div className="mt-2 text-2xl font-semibold">{valor}</div>
      <div className="text-sm opacity-50">{sub}</div>
    </div>
  )
}

function Versiones({ meta, color, objIdx, tit, abrir }) {
  return (
    <>
      <Titulo tit={tit}>Compara versiones.</Titulo>
      <div className={`mt-14 grid gap-10 ${meta.versiones.length > 2 ? 'md:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {meta.versiones.map((v, i) => {
          const foto = v.foto ?? color.foto
          const obj = i === objIdx
          return (
            <motion.div key={v.nombre} {...aparecer} transition={{ ...aparecer.transition, delay: i * 0.1 }} className={`rounded-[28px] p-5 ${obj ? 'ring-2 ring-(--accent)' : ''}`}>
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-(--bg)">
                {foto ? (
                  <button onClick={() => { const conFoto = meta.versiones.map((x) => ({ src: x.foto ?? color.foto, alt: x.nombre })).filter((x) => x.src); abrir(conFoto, Math.max(0, conFoto.findIndex((x) => x.alt === v.nombre))) }} className="group h-full w-full cursor-zoom-in" aria-label={`Ver ${v.nombre} en grande`}>
                    <img {...fuentes(foto, '(min-width: 768px) 33vw, 100vw')} alt={v.nombre} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  </button>
                ) : <Figura tipo={meta.tipo} color={color} className="h-full w-full p-6" />}
              </div>
              <div className="mt-5 flex min-h-7 flex-wrap items-center gap-2">
                {obj && <span className="inline-flex items-center gap-1 rounded-full bg-(--accent) px-3 py-1 text-xs font-semibold text-white"><Target className="size-3.5" /> Mi objetivo</span>}
                {v.blindada && <span className="inline-flex items-center gap-1 rounded-full bg-(--bg) px-3 py-1 text-xs font-semibold"><ShieldCheck className="size-3.5" /> Blindada</span>}
              </div>
              <h3 className={`mt-3 text-3xl ${tit}`}>{v.nombre}</h3>
              {v.subtitulo && <p className="mt-1 text-(--muted)">{v.subtitulo}</p>}
              <div className="mt-3 space-y-1">
                {meta.paises.map((c) => {
                  const pr = precioTriple(v, c)
                  return pr && <p key={c} className="flex items-center gap-2 text-sm"><Flag pais={c} className="h-3 w-4" /> {fmtCorto(pr[pr.local], pr.local)}</p>
                })}
              </div>
              <dl className="mt-6 divide-y divide-(--line) border-t border-(--line)">
                {Object.entries(v.specs).map(([k, val]) => (
                  <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                    <dt className="text-(--muted)">{k}</dt>
                    <dd className="text-right font-medium">{val}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          )
        })}
      </div>
    </>
  )
}

function Ficha({ v, tit }) {
  const specs = Object.entries(v.specs)
  return (
    <>
      <Titulo tit={tit}>Ficha técnica.</Titulo>
      {v.subtitulo && <p className="mt-3 text-(--muted)">{v.nombre} · {v.subtitulo}</p>}
      <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[28px] bg-(--line) md:grid-cols-3">
        {specs.map(([k, val], i) => (
          <motion.div key={k} {...aparecer} transition={{ ...aparecer.transition, delay: (i % 3) * 0.06 }} className="bg-(--card) p-6 sm:p-8">
            <div className="text-xs tracking-widest text-(--muted) uppercase">{k}</div>
            <div className={`mt-2 text-2xl sm:text-3xl ${tit}`}>{val}</div>
          </motion.div>
        ))}
      </div>
    </>
  )
}

function Vivienda({ meta, tit }) {
  const d = meta.ficha ?? {}
  const pais = meta.paises[0]
  const otros = metasDe(pais, 'apartamentos').ahora.filter((m) => m.anuncio)
  return (
    <>
      <section id="ficha" className="bg-(--card) py-24">
        <div className="mx-auto max-w-7xl px-5">
          <Titulo tit={tit}>La ficha.</Titulo>
          <dl className="mt-12 grid grid-cols-2 gap-x-10 md:grid-cols-4">
            {Object.entries(d).map(([k, v], i) => (
              <motion.div key={k} {...aparecer} transition={{ ...aparecer.transition, delay: (i % 4) * 0.05 }} className="border-t border-(--line) py-6">
                <dt className="text-xs tracking-widest text-(--muted) uppercase">{k}</dt>
                <dd className={`mt-2 text-3xl ${tit}`}>{v}</dd>
              </motion.div>
            ))}
          </dl>
          {meta.amenidades?.length > 0 && (
            <motion.div {...aparecer} className="mt-10 flex flex-wrap gap-2">
              {meta.amenidades.map((a) => <span key={a} className="rounded-full border border-(--line) px-4 py-2 text-sm">{a}</span>)}
            </motion.div>
          )}
          {meta.descripcion && <motion.p {...aparecer} className="mt-10 max-w-3xl font-serif text-xl leading-relaxed text-(--muted)">{meta.descripcion}</motion.p>}
        </div>
      </section>

      {meta.ubicacion && (
        <section className="mx-auto max-w-7xl px-5 py-24">
          <Titulo tit={tit}>Dónde queda.</Titulo>
          <motion.div {...aparecer} className="mt-10">
            <Mapa lat={meta.ubicacion.lat} lon={meta.ubicacion.lon} titulo={meta.ubicacion.nombre} zoom={meta.ubicacion.zoom} />
          </motion.div>
        </section>
      )}

      {meta.anuncio && (
        <section className="mx-auto max-w-7xl px-5 pb-24">
          <motion.div {...aparecer} className="flex flex-col gap-5 rounded-[28px] bg-(--fg) p-8 text-(--bg) sm:flex-row sm:items-center">
            <Archive className="size-8 shrink-0 text-(--accent)" />
            <div className="flex-1">
              <div className="text-lg font-semibold">Anuncio original en {meta.anuncio.fuente}</div>
              <p className="mt-1 text-sm opacity-60">Código {meta.anuncio.codigo} · datos y fotos guardados el {meta.anuncio.guardado}. Si lo venden y el anuncio desaparece, todo sigue aquí.</p>
            </div>
            <a href={meta.anuncio.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--accent) px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90">
              Ver anuncio <ExternalLink className="size-4" />
            </a>
          </motion.div>
        </section>
      )}

      {otros.length > 1 && (
        <section className="bg-(--card) py-24">
          <div className="mx-auto max-w-7xl px-5">
            <Titulo tit={tit}>Frente a los otros.</Titulo>
            <div className="no-scrollbar mt-10 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead className="text-xs tracking-widest text-(--muted) uppercase">
                  <tr className="border-b border-(--line)">
                    {['Apartamento', 'Precio', 'Área', 'Hab.', 'Baños', 'Parq.', '$/m²'].map((h) => <th key={h} className="py-3 pr-4 font-medium">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {otros.map((m) => {
                    const pm = progreso(m)
                    const yo = m.id === meta.id
                    return (
                      <tr key={m.id} className={`border-b border-(--line) ${yo ? 'text-(--accent)' : ''}`}>
                        <td className={`py-4 pr-4 text-xl ${tit}`}><Link to={rutaMeta(m)} className="hover:underline">{m.zona}</Link></td>
                        <td className="py-4 pr-4 font-medium">{fmtCorto(pm.meta, 'COP')}</td>
                        <td className="py-4 pr-4">{m.m2} m²</td>
                        <td className="py-4 pr-4">{m.ficha?.Habitaciones}</td>
                        <td className="py-4 pr-4">{m.ficha?.Baños}</td>
                        <td className="py-4 pr-4">{m.ficha?.Parqueaderos}</td>
                        <td className="py-4">{fmtCorto(pm.meta / m.m2, 'COP')}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

function Siguiente({ meta, pais, tit }) {
  const { ahora, despues } = metasDe(pais, meta.categoria)
  const lista = [...ahora, ...despues]
  const i = lista.findIndex((m) => m.id === meta.id)
  const sig = lista[(i + 1) % lista.length]
  if (!sig || sig.id === meta.id) return null
  return (
    <Link to={rutaMeta(sig, pais)} className="group relative block h-[50vh] min-h-[320px] overflow-hidden">
      <img {...fuentes(portada(sig, pais), '100vw')} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-[1.5s] group-hover:scale-105" />
      <div className="absolute inset-0 bg-black/55 transition group-hover:bg-black/40" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white">
        <span className="text-sm tracking-[0.3em] text-white/70 uppercase">Siguiente</span>
        <span className={`mt-3 text-5xl sm:text-7xl ${tit}`}>{sig.nombre}</span>
        <ArrowRight className="mt-6 size-8 transition group-hover:translate-x-2" />
      </div>
    </Link>
  )
}
