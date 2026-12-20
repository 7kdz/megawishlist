// Banderas en SVG (Windows no muestra los emoji de banderas)
export default function Flag({ pais, className = 'h-3.5 w-5' }) {
  const franjas =
    pais === 'CO'
      ? [['#FCD116', 0, 2], ['#003893', 2, 1], ['#CE1126', 3, 1]]
      : [['#ffffff', 0, 4 / 3], ['#0039A6', 4 / 3, 4 / 3], ['#D52B1E', 8 / 3, 4 / 3]]
  return (
    <svg viewBox="0 0 6 4" className={`${className} shrink-0 rounded-[2px] ring-1 ring-black/10`} aria-label={pais}>
      {franjas.map(([c, y, h]) => <rect key={c} x="0" y={y} width="6" height={h} fill={c} />)}
    </svg>
  )
}
