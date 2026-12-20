import { shade, luminancia } from '../lib/color.js'

// Siluetas que se pintan con el color elegido. Si el color trae foto, se usa la foto.
export default function Figura({ tipo, color, className = '' }) {
  if (color.foto) return <img src={color.foto} alt={color.nombre} className={`${className} object-contain`} />
  const c = color.hex
  const claro = luminancia(c) > 0.72
  const borde = claro ? '#b8bcc2' : shade(c, -25)
  const props = { className, role: 'img', 'aria-label': `${tipo} ${color.nombre}` }
  const sombra = <ellipse cx="200" cy="0" rx="170" ry="9" fill="black" opacity=".14" />

  if (tipo === 'carro')
    return (
      <svg viewBox="0 0 400 170" {...props}>
        <g transform="translate(0 152)">{sombra}</g>
        <path d="M22 120V62q0-24 24-26l200-4q14 0 22 9l28 31 58 10q16 4 16 18v20q0 8-8 8h-31a33 33 0 0 0-66 0H130a33 33 0 0 0-66 0H30q-8 0-8-8z" fill={c} stroke={borde} strokeWidth="2" />
        <path d="M26 106h344" stroke={shade(c, claro ? -30 : 30)} strokeWidth="2" opacity=".5" />
        <path d="M36 46h62v28H36zM108 46v28h88V46zM206 44v30h82l-24-27q-3-3-9-3z" fill="#1c2430" opacity=".88" />
        <rect x="360" y="86" width="16" height="7" rx="3" fill="#fff4d6" />
        <rect x="24" y="88" width="10" height="7" rx="3" fill="#d23a2f" />
        {[97, 313].map((x) => (
          <g key={x}>
            <circle cx={x} cy="126" r="27" fill="#141416" />
            <circle cx={x} cy="126" r="14" fill="#9ba0a6" />
            <circle cx={x} cy="126" r="4" fill="#141416" />
          </g>
        ))}
      </svg>
    )

  if (tipo === 'moto')
    return (
      <svg viewBox="0 0 400 200" {...props}>
        <g transform="translate(0 188)"><ellipse cx="200" cy="0" rx="160" ry="8" fill="black" opacity=".14" /></g>
        {[88, 312].map((x) => (
          <g key={x}>
            <circle cx={x} cy="146" r="40" fill="none" stroke="#141416" strokeWidth="13" />
            <circle cx={x} cy="146" r="22" fill="none" stroke="#9ba0a6" strokeWidth="3" />
            <circle cx={x} cy="146" r="6" fill="#141416" />
          </g>
        ))}
        <path d="M88 146l70-38h60l40 38" fill="none" stroke="#2b2d31" strokeWidth="8" strokeLinejoin="round" />
        <path d="M312 146l-38-90" stroke="#2b2d31" strokeWidth="9" strokeLinecap="round" />
        <path d="M262 52l26-8" stroke="#141416" strokeWidth="7" strokeLinecap="round" />
        <rect x="170" y="104" width="62" height="36" rx="10" fill="#3a3c41" />
        <path d="M150 96q16-30 64-32l48 2q14 2 10 16l-16 22-96 4z" fill={c} stroke={borde} strokeWidth="2" />
        <path d="M100 92l58-6 4 14-56 6q-10 0-6-14z" fill="#1d1e21" />
        <path d="M262 64l34-26 18 6-14 34z" fill={c} stroke={borde} strokeWidth="2" />
        <path d="M290 40l14-16" stroke="#1c2430" strokeWidth="8" strokeLinecap="round" opacity=".8" />
      </svg>
    )

  if (tipo === 'casa')
    return (
      <svg viewBox="0 0 400 230" {...props}>
        <g transform="translate(0 214)">{sombra}</g>
        <rect x="70" y="100" width="260" height="112" fill={c} stroke={borde} strokeWidth="2" />
        <path d="M50 108L200 30l150 78z" fill={shade(c, claro ? -70 : -30)} />
        <rect x="180" y="146" width="40" height="66" rx="3" fill="#2a2420" />
        {[100, 255].map((x) => (
          <rect key={x} x={x} y="130" width="48" height="40" rx="3" fill="#1c2430" opacity=".85" />
        ))}
        <rect x="0" y="212" width="400" height="6" rx="3" fill="#7ea36a" opacity=".55" />
      </svg>
    )

  // apartamento
  return (
    <svg viewBox="0 0 400 260" {...props}>
      <g transform="translate(0 246)"><ellipse cx="200" cy="0" rx="120" ry="8" fill="black" opacity=".14" /></g>
      <rect x="130" y="20" width="140" height="224" rx="4" fill={c} stroke={borde} strokeWidth="2" />
      <rect x="270" y="80" width="70" height="164" rx="4" fill={shade(c, claro ? -25 : 18)} stroke={borde} strokeWidth="2" />
      {Array.from({ length: 7 }).flatMap((_, r) =>
        [0, 1, 2].map((k) => (
          <rect key={`${r}-${k}`} x={146 + k * 40} y={36 + r * 28} width="28" height="18" rx="2" fill="#1c2430" opacity={r === 1 && k === 2 ? 0.35 : 0.82} />
        )),
      )}
      {Array.from({ length: 5 }).map((_, r) => (
        <rect key={r} x="284" y={96 + r * 28} width="42" height="16" rx="2" fill="#1c2430" opacity=".75" />
      ))}
      <rect x="186" y="222" width="28" height="22" fill="#2a2420" />
    </svg>
  )
}
