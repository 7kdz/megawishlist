// Versiones livianas de las fotos (las crea scripts/fotos.mjs en public/mini/480 y /960).
// foto(src, sizes) → props para <img>: el navegador baja solo el tamaño que necesita
// según el ancho en pantalla (sizes) y la densidad de la pantalla.
import medidas from '../data/fotos.json'

const ANCHOS = [480, 960]
const relDe = (src) => (typeof src === 'string' && src.startsWith('./fotos/') ? src.slice(8) : null)
const version = (rel, a) => `./mini/${a}/${rel.replace(/\.\w+$/, '.webp')}`

// En pantallas 3× (iPhone, Android de gama alta) la diferencia entre 3× y ~2,4× no se ve,
// pero el peso sí: se pide la foto como si ocupara un 80 % del ancho real.
const DENSO = typeof window !== 'undefined' && window.devicePixelRatio > 2.5
// solo cambia el tamaño de cada opción, no las condiciones (min-width: …)
const ajustar = (sizes) => (DENSO ? sizes.split(',').map((parte) => {
  const i = parte.lastIndexOf(')') + 1
  return parte.slice(0, i) + parte.slice(i).replace(/(\d+(?:\.\d+)?)(vw|px)/g, (_, n, u) => `${Math.round(n * 0.8)}${u}`)
}).join(',') : sizes)

export function foto(src, sizes = '100vw') {
  const rel = relDe(src)
  const d = rel && medidas[rel]
  if (!d) return { src }
  const [w] = d
  const set = ANCHOS.filter((a) => w > a * 1.1).map((a) => `${version(rel, a)} ${a}w`)
  if (!set.length) return { src }
  set.push(`${src} ${w}w`)
  return { src, srcSet: set.join(', '), sizes: ajustar(sizes) }
}

// una sola versión chica (miniaturas, muestras de color, listas)
export function mini(src, a = 480) {
  const rel = relDe(src)
  const d = rel && medidas[rel]
  return d && d[0] > a * 1.1 ? version(rel, a) : src
}

// alto/ancho de la foto original (para reservar el espacio antes de que cargue)
export const proporcion = (src) => {
  const d = medidas[relDe(src)]
  return d ? d[0] / d[1] : undefined
}
