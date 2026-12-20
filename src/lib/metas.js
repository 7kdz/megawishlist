import { metas } from '../data/metas.js'
import { precioTriple, progreso } from './money.js'

export const CATEGORIAS = [
  { id: 'camionetas', nombre: 'Camionetas', singular: 'Camioneta' },
  { id: 'motos', nombre: 'Motos', singular: 'Moto' },
  { id: 'apartamentos', nombre: 'Apartamentos', singular: 'Apartamento' },
]
export const TIPOS = { carro: 'Camioneta', moto: 'Moto', casa: 'Casa', apartamento: 'Apartamento' }

export const prioridad = (m, pais) => m.prioridad?.[pais] ?? 99

/** Precio de la meta en un país (versión objetivo si es de ese país, si no la primera con precio ahí) */
export function precioEn(m, pais) {
  const obj = m.objetivo ?? { version: 0, pais: m.paises[0] }
  const v = obj.pais === pais ? m.versiones[obj.version] : m.versiones.find((x) => x.precios?.[pais] != null)
  if (!v || v.precios?.[pais] == null) return null
  return { version: v, pais, precio: precioTriple(v, pais) }
}

// Foto principal de una meta; con país, prefiere una foto de ese país (p. ej. una Prado de Colombia en Colombia)
export const portada = (m, pais) =>
  m.portada ??
  (pais && (m.colores?.[0]?.fotoPais?.[pais] ?? (m.galeria?.some((g) => g.pais) ? m.galeria.find((g) => g.pais === pais && g.grupo === 'Exterior')?.src : null))) ??
  m.colores?.[0]?.foto ??
  m.galeria?.[0]?.src

const porPrecio = (pais) => (a, b) => (precioEn(a, pais)?.precio.COP ?? 0) - (precioEn(b, pais)?.precio.COP ?? 0)
const porPrioridad = (pais) => (a, b) => prioridad(a, pais) - prioridad(b, pais)

// orden dentro de una sección: la prioridad; si empatan o no tienen, la más barata primero
const orden = (pais) => (a, b) => porPrioridad(pais)(a, b) || porPrecio(pais)(a, b)

/** Metas de un país (y categoría opcional), cada sección en su orden (prioridad y luego precio). */
export function metasDe(pais, categoria) {
  const lista = metas.filter((m) => m.paises.includes(pais) && (!categoria || m.categoria === categoria))
  const ahora = lista.filter((m) => m.etapa !== 'despues')
  const despues = lista.filter((m) => m.etapa === 'despues')
  if (categoria) return { ahora: ahora.sort(orden(pais)), despues: despues.sort(orden(pais)) }
  // todo el país: por secciones (camionetas, motos, apartamentos), cada una en su orden
  const porSeccion = (xs) => CATEGORIAS.flatMap((c) => xs.filter((m) => m.categoria === c.id).sort(orden(pais)))
  return { ahora: porSeccion(ahora), despues: porSeccion(despues) }
}

/** Puesto de una meta dentro de su sección en un país: 1, 2, 3… (null si es "para después") */
export function puesto(m, pais) {
  if (m.etapa === 'despues' || !m.paises.includes(pais)) return null
  const i = metasDe(pais, m.categoria).ahora.findIndex((x) => x.id === m.id)
  return i < 0 ? null : i + 1
}

export function resumen(lista, pais) {
  const precios = lista.map((m) => precioEn(m, pais)?.precio.COP ?? 0)
  const total = precios.reduce((a, b) => a + b, 0)
  const ahorrado = lista.reduce((s, m) => s + (progreso(m)?.ahorrado ?? 0), 0)
  return { total, ahorrado, pct: total ? (ahorrado / total) * 100 : 0 }
}
