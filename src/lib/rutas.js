export const PAIS_SLUG = { CO: 'colombia', RU: 'rusia' }
export const SLUG_PAIS = { colombia: 'CO', rusia: 'RU' }

// Dirección de una meta dentro de un país: /rusia/camionetas/prado-vx-2023
// Así "Siguiente" y el menú de arriba se quedan en el país desde donde entraste.
export const rutaMeta = (m, pais) => {
  const p = pais && m.paises.includes(pais) ? pais : m.paises[0]
  return `/${PAIS_SLUG[p]}/${m.categoria}/${m.id}`
}
