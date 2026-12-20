import creditos from '../data/creditos.json'
import { useTema } from '../lib/tema.js'
import { mini } from '../lib/foto.js'

export default function Creditos() {
  useTema({ modo: 'claro' })
  const items = Object.entries(creditos).filter(([, c]) => c.licencia).sort(([a], [b]) => a.localeCompare(b))
  return (
    <main className="mx-auto max-w-4xl px-5 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Créditos de fotos.</h1>
      <p className="mt-3 text-(--muted)">
        Las fotos de los vehículos vienen de Wikimedia Commons bajo licencias libres. Las de los apartamentos vienen de sus anuncios; las de las motos, de Yamaha Colombia y del distribuidor Galgo.
      </p>
      <ul className="mt-10 divide-y divide-(--line) rounded-3xl bg-(--card) px-6 ring-1 ring-(--line)">
        {items.map(([archivo, c]) => (
          <li key={archivo} className="flex flex-col gap-1 py-4 text-sm sm:flex-row sm:items-center sm:gap-4">
            <img src={mini(`./fotos/${archivo}`)} alt="" loading="lazy" decoding="async" className="h-12 w-16 shrink-0 rounded-lg object-cover" />
            <span className="flex-1">{c.autor || 'Autor desconocido'} · <span className="text-(--muted)">{c.licencia}</span></span>
            <a href={c.fuente} target="_blank" rel="noreferrer" className="text-(--accent) hover:underline">Fuente</a>
          </li>
        ))}
      </ul>
    </main>
  )
}
