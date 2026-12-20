import { HashRouter, Routes, Route, useLocation, Link, Navigate } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { motion, MotionConfig } from 'motion/react'
import Nav from './components/Nav.jsx'
import BarraApp from './components/BarraApp.jsx'
import Actualizacion from './components/Actualizacion.jsx'
import Inicio from './pages/Inicio.jsx'
import { FAMILIA, IPHONE } from './lib/plataforma.js'

// Cada página se descarga solo cuando se abre (la portada carga más rápido).
// Si después de publicar una versión nueva falla la descarga de una página vieja, recarga una vez.
const perezosa = (f) => lazy(() => f().catch((e) => {
  if (!sessionStorage.getItem('recargado')) { sessionStorage.setItem('recargado', '1'); location.reload() }
  throw e
}))
const Pais = perezosa(() => import('./pages/Pais.jsx'))
const Categoria = perezosa(() => import('./pages/Categoria.jsx'))
const MetaPage = perezosa(() => import('./pages/MetaPage.jsx'))
const Creditos = perezosa(() => import('./pages/Creditos.jsx'))

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    sessionStorage.removeItem('recargado')
  }, [pathname])
  return null
}

// Entrada de cada página según la plataforma:
// iPhone: llega desde la derecha con resorte (como al entrar a una pantalla en iOS)
// Android: sube y aparece (eje compartido de Material). Escritorio: aparece suave.
const ENTRADA = IPHONE
  ? { initial: { x: 36, opacity: 0 }, transition: { type: 'spring', damping: 30, stiffness: 260, opacity: { duration: 0.25 } } }
  : FAMILIA === 'android'
    ? { initial: { y: 24, opacity: 0 }, transition: { duration: 0.35, ease: [0.2, 0, 0, 1] } }
    : { initial: { y: 10, opacity: 0 }, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }

function Paginas() {
  const { pathname } = useLocation()
  return (
    // overflow-x-clip: la entrada desde la derecha no ensancha la página (y no rompe las barras fijas)
    <div className="overflow-x-clip">
    <motion.div key={pathname} initial={ENTRADA.initial} animate={{ x: 0, y: 0, opacity: 1 }} transition={ENTRADA.transition}>
      <Suspense fallback={<main className="min-h-dvh" />}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/meta/:id" element={<MetaPage />} />
          <Route path="/creditos" element={<Creditos />} />
          <Route path="/:pais" element={<Pais />} />
          <Route path="/:pais/:categoria" element={<Categoria />} />
          <Route path="/:pais/:categoria/:id" element={<MetaPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </motion.div>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ScrollTop />
        <Nav />
        <Paginas />
        <footer className="border-t border-(--line) pt-10 pb-[calc(var(--tab-h)+2.5rem)] text-center text-xs text-(--muted) md:pb-10">
          Mega Wishlist · precios aproximados, redondeados hacia arriba ·{' '}
          <Link to="/creditos" className="underline hover:text-(--fg)">créditos de fotos</Link>
        </footer>
        <BarraApp />
        <Actualizacion />
      </HashRouter>
    </MotionConfig>
  )
}
