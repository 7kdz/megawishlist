// Qué aparato es y si la página está abierta como app instalada.
// Se marca en <html> (data-os, data-familia, data-app) para que el CSS cambie el diseño:
//   apple   → iPhone, iPad y Mac: vidrio líquido, cápsulas flotantes, animaciones con resorte
//   android → Material: barras sólidas, indicador en píldora, vibración corta
//   windows → acrílico: vidrio más denso y esquinas menos redondas
import { useSyncExternalStore } from 'react'

const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
const tactil = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1

export const OS = /iPhone|iPod/.test(ua)
  ? 'ios'
  : /iPad/.test(ua) || (/Macintosh/.test(ua) && tactil)
    ? 'ipados'
    : /Android/.test(ua)
      ? 'android'
      : /Macintosh|Mac OS X/.test(ua)
        ? 'mac'
        : /Windows/.test(ua)
          ? 'windows'
          : 'otro'

export const FAMILIA = ['ios', 'ipados', 'mac'].includes(OS) ? 'apple' : OS
export const IPHONE = OS === 'ios' || OS === 'ipados' // Apple con pantalla táctil
// Safari de verdad (no Chrome/Firefox/Edge para iOS, que no dejan instalar)
export const SAFARI = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Chromium|Edg\//.test(ua)

const MODOS = '(display-mode: standalone), (display-mode: window-controls-overlay), (display-mode: fullscreen), (display-mode: minimal-ui)'
export const enApp = () =>
  typeof window !== 'undefined' && (window.matchMedia(MODOS).matches || window.navigator.standalone === true)

// ── evento de instalación (Chrome, Edge, Android): se guarda para usarlo cuando toquen "Instalar"
let aviso = null
const oyentes = new Set()
const avisar = () => oyentes.forEach((f) => f())
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aviso = e; avisar() })
  window.addEventListener('appinstalled', () => { aviso = null; marcar(); avisar() })
}
export function useAvisoInstalar() {
  return useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f) }, () => aviso, () => null)
}
export async function instalar() {
  if (!aviso) return false
  aviso.prompt()
  const { outcome } = await aviso.userChoice
  aviso = null
  avisar()
  return outcome === 'accepted'
}

export function marcar() {
  const h = document.documentElement
  h.dataset.os = OS
  h.dataset.familia = FAMILIA
  if (enApp()) h.dataset.app = ''
  else delete h.dataset.app
}

export function iniciarPlataforma() {
  marcar()
  window.matchMedia(MODOS).addEventListener?.('change', marcar)
}

// vibración cortita al tocar (solo Android; iPhone no la permite en la web)
export const vibrar = (ms = 8) => { if (OS === 'android') navigator.vibrate?.(ms) }

export const sinAnimaciones = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
