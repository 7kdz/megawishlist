import { useLocation, useNavigate } from 'react-router-dom'
import { vibrar } from './plataforma.js'

// Ir atrás: si hay historial, como el botón del navegador; si la app se abrió
// directo en una página, sube un nivel (meta → categoría → país → inicio).
export function useAtras() {
  const loc = useLocation()
  const nav = useNavigate()
  return () => {
    vibrar()
    if (loc.key !== 'default') return nav(-1)
    const p = loc.pathname.split('/').filter(Boolean)
    nav(p[0] === 'meta' || p[0] === 'creditos' ? '/' : '/' + p.slice(0, -1).join('/'))
  }
}
