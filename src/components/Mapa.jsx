import { MapPin, ExternalLink } from 'lucide-react'

export default function Mapa({ lat, lon, titulo, zoom = 0.008 }) {
  const bbox = [lon - zoom, lat - zoom * 0.6, lon + zoom, lat + zoom * 0.6].join(',')
  return (
    <div className="overflow-hidden rounded-[28px] bg-(--card) ring-1 ring-(--line)">
      <iframe
        title={titulo} loading="lazy" className="h-80 w-full border-0"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`}
      />
      <div className="flex items-center justify-between gap-3 p-5">
        <span className="flex items-center gap-2 font-medium"><MapPin className="size-4 text-(--accent)" /> {titulo}</span>
        <a href={`https://www.google.com/maps?q=${lat},${lon}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-(--accent) hover:underline">
          Abrir en Google Maps <ExternalLink className="size-3.5" />
        </a>
      </div>
    </div>
  )
}
