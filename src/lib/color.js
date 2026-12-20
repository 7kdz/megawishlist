export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const ch = (s) => Math.max(0, Math.min(255, ((n >> s) & 255) + amt))
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`
}
export function luminancia(hex) {
  const n = parseInt(hex.slice(1), 16)
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}
/** Fondo del "escenario": claro para colores oscuros, más hondo para colores claros */
export function fondoEscenario(hex) {
  return luminancia(hex) > 0.72
    ? 'radial-gradient(120% 90% at 50% 20%, #d9eef6 0%, #9fd3e6 100%)'
    : 'radial-gradient(120% 90% at 50% 20%, #ffffff 0%, #d6edf5 100%)'
}
