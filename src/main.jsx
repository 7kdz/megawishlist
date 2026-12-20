import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { iniciarPlataforma } from './lib/plataforma.js'

// marca iPhone / Android / Windows / Mac y si está instalada, antes de pintar nada
iniciarPlataforma()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
