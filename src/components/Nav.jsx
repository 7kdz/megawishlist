import { Link, useLocation, useNavigate } from 'react-router-dom'
import Segmentos from './Segmentos.jsx'
import { metas } from '../data/metas.js'
import { PAIS_SLUG, SLUG_PAIS } from '../lib/rutas.js'
import { CATEGORIAS } from '../lib/metas.js'
import Flag from './Flag.jsx'
import { BotonInstalar } from './Instalar.jsx'

// Encabezado de arriba.
// iPhone/iPad: cápsula de vidrio líquido flotando (deja ver la página detrás).
// Resto: barra de vidrio a lo ancho. En el celular los países están en la barra de abajo.
export default function Nav() {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const partes = pathname.split('/').filter(Boolean)
  const idMeta = partes[0] === 'meta' ? partes[1] : partes.length === 3 ? partes[2] : null
  const meta = idMeta ? metas.find((m) => m.id === idMeta) : null
  const pais = SLUG_PAIS[partes[0]] ?? (meta ? meta.paises[0] : null)
  const cat = CATEGORIAS.find((c) => c.id === (meta ? meta.categoria : partes[1]))

  return (
    <header className="encabezado sticky top-0 z-50 pt-(--sa-t) text-(--fg) iphone:px-2">
      <div className="velo-estado" />
      <div className="vidrio iphone:mt-1.5 iphone:rounded-full rounded-none transition-colors duration-500">
        <nav className="mx-auto flex h-12 max-w-7xl items-center gap-2 px-5 text-sm iphone:px-2">
          <Link to="/" className="pulsable flex shrink-0 items-center gap-2.5 font-semibold tracking-tight" aria-label="Inicio">
            <img src="./img/logo.webp" alt="" className="size-8 rounded-full ring-1 ring-(--line)" />
            <span className="hidden sm:inline">Mega Wishlist</span>
          </Link>
          <div className="flex min-w-0 items-center gap-2">
            {pais && (
              <>
                <span className="text-(--muted)">/</span>
                <Link to={`/${PAIS_SLUG[pais]}`} className="flex shrink-0 items-center gap-1.5 text-(--muted) hover:text-(--fg)">
                  <Flag pais={pais} className="h-3 w-4" /> <span className="max-[380px]:hidden">{pais === 'CO' ? 'Colombia' : 'Rusia'}</span>
                </Link>
              </>
            )}
            {pais && cat && (
              <>
                <span className="text-(--muted)">/</span>
                <Link to={`/${PAIS_SLUG[pais]}/${cat.id}`} className="truncate text-(--muted) hover:text-(--fg)">{cat.nombre}</Link>
              </>
            )}
            {meta && <span className="hidden truncate text-(--muted) md:inline"><span className="mx-1.5">/</span>{meta.nombre}</span>}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <BotonInstalar className="hidden md:inline-flex" />
            {/* países: presiona y arrastra la lente entre Colombia y Rusia */}
            <Segmentos
              ariaLabel="País" valor={SLUG_PAIS[partes[0]] ?? null} repetir onChange={(p) => nav(`/${PAIS_SLUG[p]}`)}
              className="hidden md:flex" claseOpcion="flex items-center gap-1.5 rounded-full px-3 py-1"
              opciones={['CO', 'RU'].map((p) => ({ id: p, etiqueta: p === 'CO' ? 'Colombia' : 'Rusia', contenido: <><Flag pais={p} className="h-3 w-4" /> {p === 'CO' ? 'Colombia' : 'Rusia'}</> }))}
            />
            {/* en el celular, a la derecha: botón de instalar si se puede */}
            <BotonInstalar compacto className="md:hidden" />
          </div>
        </nav>
      </div>
    </header>
  )
}
