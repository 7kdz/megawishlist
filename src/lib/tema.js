import { useLayoutEffect } from 'react'

/** tema: { modo: 'claro'|'oscuro', fondo, tarjeta, acento } → variables CSS */
export function varsDe(tema = {}) {
  const oscuro = tema.modo === 'oscuro'
  return {
    '--bg': tema.fondo ?? (oscuro ? '#0b0b0d' : '#f5f5f7'),
    '--fg': tema.texto ?? (oscuro ? '#f5f5f7' : '#0b0b0d'),
    '--muted': oscuro ? 'rgb(255 255 255 / 0.6)' : 'rgb(0 0 0 / 0.55)',
    '--card': tema.tarjeta ?? (oscuro ? '#17181b' : '#ffffff'),
    '--line': oscuro ? 'rgb(255 255 255 / 0.1)' : 'rgb(0 0 0 / 0.08)',
    '--accent': tema.acento ?? '#d23a2f',
  }
}

/** Aplica el tema a toda la página (fondo del body y barra de arriba) */
export function useTema(tema) {
  const key = JSON.stringify(tema)
  useLayoutEffect(() => {
    const v = varsDe(tema)
    for (const [k, val] of Object.entries(v)) document.documentElement.style.setProperty(k, val)
    document.documentElement.dataset.modo = tema.modo === 'oscuro' ? 'oscuro' : 'claro'
    document.documentElement.style.colorScheme = tema.modo === 'oscuro' ? 'dark' : 'light'
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => m.setAttribute('content', v['--bg']))
    // a partir del primer tema ya se puede animar el cambio de colores
    if (!document.documentElement.dataset.listo) setTimeout(() => { document.documentElement.dataset.listo = '1' }, 300)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

export const TEMAS_PAIS = {
  CO: { modo: 'claro', fondo: '#f6f1e6', tarjeta: '#fffbf2', acento: '#003893' },
  RU: { modo: 'claro', fondo: '#eef1f6', tarjeta: '#ffffff', acento: '#d52b1e' },
}
export const TEMAS_CATEGORIA = {
  camionetas: { modo: 'oscuro', fondo: '#0a0a0b', tarjeta: '#151518', acento: '#c9a96e' },
  motos: { modo: 'claro', fondo: '#ececec', tarjeta: '#ffffff', acento: '#e4002b' },
  apartamentos: { modo: 'claro', fondo: '#f4eee5', tarjeta: '#fffaf3', acento: '#b5532f' },
}
