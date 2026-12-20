import 'leaflet/dist/leaflet.css'
import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import { useNavigate } from 'react-router-dom'

const icono = (n, color) =>
  L.divIcon({
    className: '',
    html: `<div style="background:${color};color:#fff;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:600 14px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.35);border:3px solid #fff">${n}</div>`,
    iconSize: [34, 34], iconAnchor: [17, 17],
  })

/** puntos: [{ id, to, lat, lon, n, titulo }] */
export default function MapaVarios({ puntos, color = '#b5532f', className = 'h-[420px]' }) {
  const nav = useNavigate()
  const bounds = L.latLngBounds(puntos.map((p) => [p.lat, p.lon])).pad(0.25)
  return (
    <MapContainer bounds={bounds} scrollWheelZoom={false} className={`${className} w-full rounded-[28px]`}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {puntos.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lon]} icon={icono(p.n, color)} eventHandlers={{ click: () => nav(p.to) }}>
          <Tooltip direction="top" offset={[0, -18]}>{p.titulo}</Tooltip>
        </Marker>
      ))}
    </MapContainer>
  )
}
