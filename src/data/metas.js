// ─────────────────────────────────────────────────────────────
//  MIS METAS GRANDES · este es el único archivo que hay que editar
// ─────────────────────────────────────────────────────────────
//
//  Precios: en la moneda del país → CO en pesos (COP) · RU en rublos (RUB).
//  La página calcula sola las otras monedas con las tasas de abajo.
//  Todos son aproximados y redondeados hacia arriba (consultados en dic. 2026).
//
//  prioridad: { CO: 1, RU: 1 } → puesto dentro de su sección en cada país (motos, camionetas y apartamentos van cada uno desde el 1).
//  etapa: 'despues' → sale en la sección "Después".
//  ahorrado: lo que llevas guardado para esa meta, en COP.
//  objetivo: qué versión y en qué país cuenta para "cuánto me falta".
//  colores[].foto y galeria[].src: fotos guardadas en /public/fotos/...

export const config = {
  // 1 USD = ...  (actualízalas de vez en cuando)
  tasas: { COP: 4000, RUB: 82 },
}

const F = (ruta) => `./fotos/${ruta}`
// color (opcional): de qué color es la foto, para que la galería muestre solo las del color elegido.
// Si el grupo ya se llama como el color, no hace falta.
const fotos = (carpeta, nombres, grupo, color) => nombres.map((n) => ({ src: F(`${carpeta}/${n}`), grupo, ...(color && { color }) }))
const serie = (carpeta, n, grupo) =>
  Array.from({ length: n }, (_, i) => ({ src: F(`${carpeta}/${String(i + 1).padStart(2, '0')}.webp`), grupo }))
// Fotos para el visor 360°: carpeta con 00.webp, 01.webp… (00 = de frente, en orden de giro)
const giro = (carpeta, n = 18) => Array.from({ length: n }, (_, i) => F(`${carpeta}/${String(i).padStart(2, '0')}.webp`))

// ───────────── CAMIONETAS ─────────────

// Fotos de una Prado real en venta: carpeta con ext-01…, int-01… (exterior e interior)
const prado = (carpeta, ext, int, color, pais, cual) => [
  ...Array.from({ length: ext }, (_, i) => ({ src: F(`prado23/${carpeta}/ext-${String(i + 1).padStart(2, '0')}.webp`), grupo: 'Exterior', color, pais, alt: cual })),
  ...Array.from({ length: int }, (_, i) => ({ src: F(`prado23/${carpeta}/int-${String(i + 1).padStart(2, '0')}.webp`), grupo: 'Interior', color, pais, alt: cual })),
]

const prado2023 = {
  id: 'prado-vx-2023',
  tema: { modo: 'oscuro', fondo: '#0c0d0f', tarjeta: '#17181c', acento: '#c9a96e' },
  categoria: 'camionetas',
  tipo: 'carro',
  nombre: 'Toyota Prado VX 2023',
  lema: 'La primera. En Colombia y en Rusia.',
  prioridad: { CO: 1, RU: 1 },
  paises: ['CO', 'RU'],
  colores: [
    { nombre: 'Negro', hex: '#111214', foto: F('prado23/ru-negro-3/ext-01.webp') },
    { nombre: 'Blanco perla', hex: '#f1f0ea', foto: F('prado23/co-blanco/ext-01.webp'), fotoPais: { RU: F('prado23/ru-blanco-2/ext-01.webp') } },
    { nombre: 'Gris', hex: '#6f7276', foto: F('prado23/co-gris/ext-01.webp') },
  ],
  galeria: [
    // Colombia (MercadoLibre)
    ...prado('co-gris', 9, 4, 'Gris', 'CO', 'VX gris oscuro · Colombia'),
    ...prado('co-blanco', 12, 9, 'Blanco perla', 'CO', 'VX diésel blanco perla · Colombia'),
    ...prado('co-plata-vx', 6, 4, 'Gris', 'CO', 'VX 4.0 plata · Colombia'),
    ...prado('co-plata-txl', 8, 8, 'Gris', 'CO', 'TX-L plata · Colombia'),
    // Rusia (Avito)
    ...prado('ru-negro-3', 5, 11, 'Negro', 'RU', 'Negra · Tambov'),
    ...prado('ru-negro-1', 6, 11, 'Negro', 'RU', 'Negra · Moscú'),
    ...prado('ru-negro-2', 9, 12, 'Negro', 'RU', 'Negra, interior negro y café · Moscú'),
    ...prado('ru-blanco-2', 10, 12, 'Blanco perla', 'RU', 'Blanca · Rostov'),
    ...prado('ru-blanco-1', 12, 11, 'Blanco perla', 'RU', 'Blanca · Nizhni Nóvgorod'),
  ],
  notaFotos: 'Prados reales en venta: en Colombia (MercadoLibre) y en Rusia (Avito). Cambia el color arriba para ver cada una, por fuera y por dentro.',
  importa: [
    { titulo: 'Blindaje', valor: '2+', detalle: 'Ya blindada o para blindar' },
    { titulo: 'Motor', valor: '2.8 L', detalle: 'Turbodiésel, 204 hp' },
    { titulo: 'Tracción', valor: '4×4', detalle: 'Permanente, con bloqueo' },
  ],
  versiones: [
    {
      nombre: 'VX 2023',
      subtitulo: 'Usada, sin blindar',
      foto: F('prado23/ru-blanco-2/ext-01.webp'),
      specs: {
        Motor: '2.8 L turbodiésel',
        Potencia: '204 hp · 500 Nm',
        Caja: 'Automática de 6',
        Tracción: '4×4 permanente',
        Puestos: '7',
        Blindaje: 'Se puede blindar (≈ $70 M)',
      },
      precios: { CO: 380_000_000, RU: 9_800_000 },
    },
    {
      nombre: 'VX 2023 blindada',
      subtitulo: 'Blindaje nivel 2+',
      blindada: true,
      foto: F('prado23/co-gris/ext-01.webp'),
      specs: {
        Motor: '2.8 L turbodiésel',
        Potencia: '204 hp · 500 Nm',
        Caja: 'Automática de 6',
        Tracción: '4×4 permanente',
        Puestos: '7',
        Blindaje: 'Nivel 2+ (armas cortas)',
      },
      precios: { CO: 420_000_000 },
    },
    {
      nombre: 'TX-L 2023',
      subtitulo: 'Opción en Rusia',
      foto: F('prado23/co-plata-txl/ext-01.webp'),
      specs: {
        Motor: '2.8 L turbodiésel',
        Potencia: '204 hp · 500 Nm',
        Caja: 'Automática de 6',
        Tracción: '4×4 permanente',
        Puestos: '7',
        Blindaje: 'No',
      },
      precios: { RU: 8_500_000 },
    },
  ],
  objetivo: { version: 1, pais: 'CO' },
  ahorrado: 0,
  notas:
    'En Colombia, si es posible, blindada nivel 2+ (o comprarla ya blindada). En Rusia, VX o TX-L, cualquiera de las dos, pero 2023. El color no importa: negra, blanca o gris.',
  link: 'https://carros.tucarro.com.co/toyota/prado/2023/es-blindado/',
}

const hilux = {
  id: 'hilux-srx',
  tema: { modo: 'oscuro', fondo: '#111214', tarjeta: '#1b1c1f', acento: '#e0322b' },
  categoria: 'camionetas',
  tipo: 'carro',
  nombre: 'Toyota Hilux SRX',
  lema: 'Doble cabina, 2.8 diésel, 4×4. Nueva.',
  prioridad: { CO: 2 },
  paises: ['CO'],
  colores: [
    { nombre: 'Gris metálico', hex: '#3a3a3a', muestra: F('hilux/muestras/gris-metalico.webp'), foto: F('hilux/oficial-portada.webp') },
    { nombre: 'Blanco perla', hex: '#e8e3d6', muestra: F('hilux/muestras/blanco-perla-metalizado.webp'), foto: F('hilux/oficial-blanco-perla.webp'), recorte: true },
  ],
  galeria: [
    ...fotos('hilux', ['portada', 'exterior-3', 'exterior-4', 'exterior-8', 'exterior-6', 'exterior-5', 'exterior-7'].map((n) => 'oficial-' + n + '.webp'), 'Exterior', 'Gris metálico'),
    ...fotos('hilux', ['07', '09', '08', '01', '02', '06', '10', '11', '13', '03', '04', '05', '14', '15', '12'].map((n) => 'oficial-interior-' + n + '.webp'), 'Interior'),
    ...fotos('hilux', ['oficial-blanco-perla.webp'], 'Blanco perla'),
  ],
  notaFotos: 'Fotos oficiales de Toyota Colombia: Hilux SRX en gris metálico, por fuera y por dentro.',
  importa: [
    { titulo: 'Motor', valor: '2.8 L', detalle: 'Turbodiésel 1GD, 204 hp' },
    { titulo: 'Torque', valor: '500 Nm', detalle: 'Con caja automática' },
    { titulo: 'Tracción', valor: '4×4', detalle: 'Con reductora y bloqueo trasero' },
  ],
  versiones: [
    {
      nombre: 'DC SRX 2.8 Diésel 4×4 AT',
      subtitulo: '0 km · modelo 2027',
      specs: {
        Motor: '2.8 L turbodiésel',
        Potencia: '204 hp',
        Torque: '500 Nm',
        Caja: 'Automática de 6',
        Tracción: '4×4 con reductora',
        Cabina: 'Doble, 5 puestos',
        Remolque: 'Hasta 3.500 kg',
        Carga: '≈ 1.000 kg',
        Tanque: '80 L',
      },
      precios: { CO: 300_000_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'Nueva. Gris metálico o blanco perla.',
  link: 'https://www.toyota.com.co/vehiculos/pick-ups/hilux/version/dc-srx-2-8diesel-4-x-4-at',
}

const prado2027 = {
  id: 'prado-vx-2027',
  tema: { modo: 'claro', fondo: '#ebe9e4', tarjeta: '#f7f6f3', acento: '#5b6b4f' },
  categoria: 'camionetas',
  tipo: 'carro',
  nombre: 'Land Cruiser Prado 2027',
  lema: 'La nueva generación. TX-L o VX, en el color que yo quiera.',
  etapa: 'despues',
  prioridad: { CO: 3 },
  paises: ['CO'],
  colores: [
    { nombre: 'Blanco perlado', hex: '#ecebe5', foto: F('prado27/txl-blanco-perlado.webp'), recorte: true },
    { nombre: 'Super blanco', hex: '#f8f8f6', foto: F('prado27/txl-super-blanco.webp'), recorte: true },
    { nombre: 'Gris oscuro', hex: '#4b4e51', foto: F('prado27/txl-gris-oscuro.webp'), recorte: true },
    { nombre: 'Negro mica', hex: '#141516', foto: F('prado27/txl-negro-mica.webp'), recorte: true },
    { nombre: 'Bronce metálico', hex: '#8d8678', foto: F('prado27/txl-bronce-metalico.webp'), recorte: true },
  ],
  galeria: [
    ...fotos('prado27', ['portada', 'exterior-19', 'exterior-02', 'exterior-11', 'exterior-10', 'exterior-22', 'exterior-21', 'exterior-20', 'exterior-01', 'exterior-03', 'exterior-05', 'exterior-06', 'exterior-07', 'exterior-08', 'exterior-09', 'exterior-18'].map((n) => 'oficial-' + n + '.webp'), 'En la montaña', 'Gris oscuro'),
    ...fotos('prado27', ['16', '15', '17', '12', '13', '14'].map((n) => 'oficial-exterior-' + n + '.webp'), 'Detalles', 'Gris oscuro'),
    ...fotos('prado27', ['02', '03', '04', '01', '10', '06', '07', '05', '11', '08', '09'].map((n) => 'oficial-interior-' + n + '.webp'), 'Interior'),
    ...fotos('prado27', ['txl-blanco-perlado.webp'], 'Estudio', 'Blanco perlado'),
    ...fotos('prado27', ['txl-super-blanco.webp'], 'Estudio', 'Super blanco'),
    ...fotos('prado27', ['txl-gris-oscuro.webp'], 'Estudio', 'Gris oscuro'),
    ...fotos('prado27', ['txl-negro-mica.webp'], 'Estudio', 'Negro mica'),
    ...fotos('prado27', ['txl-bronce-metalico.webp'], 'Estudio', 'Bronce metálico'),
  ],
  notaFotos: 'Fotos oficiales de Toyota Colombia del Land Cruiser Prado de la generación nueva (250).',
  importa: [
    { titulo: 'Motor', valor: '2.8 L', detalle: 'Turbodiésel, 204 hp' },
    { titulo: 'Pantalla', valor: '12,3"', detalle: 'Multimedia y tablero digital' },
    { titulo: 'Caja', valor: '8', detalle: 'Velocidades, automática' },
  ],
  versiones: [
    {
      nombre: 'TX-L 2.8 Diésel 4×4 AT',
      subtitulo: '0 km · generación 250',
      foto: F('prado27/txl.webp'),
      specs: {
        Motor: '2.8 L turbodiésel',
        Potencia: '204 hp',
        Torque: '500 Nm',
        Caja: 'Automática de 8',
        Tracción: '4×4 permanente',
        Puestos: '7',
        Pantalla: '12,3"',
      },
      precios: { CO: 420_000_000 },
    },
    {
      nombre: 'VX 2.8 Diésel 4×4 AT',
      subtitulo: '0 km · la tope de gama',
      foto: F('prado27/vx.webp'),
      specs: {
        Motor: '2.8 L turbodiésel',
        Potencia: '204 hp',
        Torque: '500 Nm',
        Caja: 'Automática de 8',
        Tracción: '4×4 permanente',
        Puestos: '7',
        Pantalla: '12,3"',
      },
      precios: { CO: 490_000_000 },
    },
  ],
  objetivo: { version: 1, pais: 'CO' },
  ahorrado: 0,
  notas: 'TX-L o VX 2027, en el color que yo quiera. Precios estimados.',
  link: 'https://www.toyota.com.co',
}

const tundra = {
  id: 'tundra',
  tema: { modo: 'claro', fondo: '#efeeeb', tarjeta: '#ffffff', acento: '#d9772b' },
  categoria: 'camionetas',
  tipo: 'carro',
  nombre: 'Toyota Tundra TRD Pro',
  lema: 'Híbrida, 437 hp y suspensión FOX. La mejor Tundra, sin ser la Capstone.',
  etapa: 'despues',
  prioridad: { CO: 4 },
  paises: ['CO'],
  colores: [
    { nombre: 'Solar Octane', hex: '#d9822b', foto: F('tundra/360/naranja/13.webp'), recorte: true, giro: giro('tundra/360/naranja') },
    { nombre: 'Gris magnético', hex: '#45474a', foto: F('tundra/360/gris/13.webp'), recorte: true, giro: giro('tundra/360/gris') },
  ],
  galeria: [
    ...fotos('tundra', ['trd-pro-lado.webp', '360/naranja/02.webp', '360/naranja/07.webp', '360/naranja/09.webp'], 'Solar Octane'),
    ...fotos('tundra', ['360/gris/02.webp', '360/gris/16.webp', '360/gris/07.webp', '360/gris/00.webp'], 'Gris magnético'),
    ...fotos('tundra', ['trd-interior-2.webp', 'trd-interior-1.webp', 'trd-interior-4.webp', 'trd-interior-3.webp'], 'Interior rojo'),
  ],
  notaFotos: 'Tundra TRD Pro Hybrid 2027. Arriba la puedes girar en los dos colores.',
  importa: [
    { titulo: 'Motor', valor: '437 hp', detalle: 'V6 3.4 biturbo híbrido i-FORCE MAX' },
    { titulo: 'Suspensión', valor: 'FOX', detalle: 'Amortiguadores internal bypass de 2.5"' },
    { titulo: 'Interior', valor: 'Rojo', detalle: 'Cuero TRD Pro y techo panorámico' },
  ],
  versiones: [
    {
      nombre: 'TRD Pro',
      subtitulo: 'i-FORCE MAX · la más 4×4',
      foto: F('tundra/trd-pro-lado.webp'),
      specs: {
        Motor: 'V6 3.4 biturbo híbrido',
        Potencia: '437 hp',
        Torque: '790 Nm',
        Caja: 'Automática de 10',
        Tracción: '4×4 con bloqueo trasero',
        Suspensión: 'FOX 2.5" internal bypass',
        Interior: 'Cuero rojo',
      },
      precios: { CO: 560_000_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'La TRD Pro: la más preparada para el barro de todas las Tundra. La Capstone no.',
  link: 'https://www.toyota.com/tundra/',
}

// ───────────── MOTOS ─────────────

const xr300l = {
  id: 'xr300l-tornado',
  tema: { modo: 'oscuro', fondo: '#0b0b0c', tarjeta: '#18181a', acento: '#e4002b' },
  categoria: 'motos',
  tipo: 'moto',
  nombre: 'Honda XR 300L Tornado',
  lema: 'La nueva. Negra.',
  estado: 'Próximamente en Colombia',
  prioridad: { CO: 3 },
  paises: ['CO'],
  // vista previa en tarjetas y listas: la roja (horizontal, como las otras motos)
  portada: F('xr300l/roja.webp'),
  colores: [
    { nombre: 'Negro', hex: '#151618', foto: F('xr300l/negra.webp'), vertical: true },
    { nombre: 'Rojo', hex: '#d0121b', foto: F('xr300l/roja.webp') },
  ],
  galeria: [
    ...fotos('xr300l', ['negra.webp'], 'La negra', 'Negro'),
    ...fotos('xr300l', ['roja.webp', 'roja-2.webp'], 'Roja', 'Rojo'),
    ...fotos('xr300l', ['motor', 'inyeccion', 'frenos-abs', 'susp-delantera', 'susp-trasera', 'tijera', 'luces'].map((n) => 'det-' + n + '.webp'), 'Cómo está hecha'),
  ],
  importa: [
    { titulo: 'Motor', valor: '293 cc', detalle: 'Monocilíndrico, inyección' },
    { titulo: 'Frenos', valor: 'ABS', detalle: 'Disco adelante y atrás' },
    { titulo: 'Uso', valor: 'Doble', detalle: 'Ciudad y trocha' },
  ],
  versiones: [
    {
      nombre: 'XR 300L Tornado',
      subtitulo: 'Nueva generación',
      specs: {
        Motor: '293,5 cc, 1 cilindro',
        Refrigeración: 'Por aire',
        Caja: '6 velocidades',
        Frenos: 'Disco 240 mm + ABS',
        Rines: '21" / 18"',
        Peso: '≈ 150 kg',
        'Altura del asiento': '≈ 870 mm',
        Arranque: 'Eléctrico',
      },
      precios: { CO: 32_000_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'La quiero negra. Todavía no está en Colombia, pero sale pronto.',
  notaFotos: 'La primera es la negra que quiero. Las demás son oficiales de Honda Colombia.',
  link: 'https://motos.honda.com.co',
}

const yz250x = {
  id: 'yz250x',
  tema: { modo: 'oscuro', fondo: '#081634', tarjeta: '#0f2250', acento: '#4d8bff' },
  categoria: 'motos',
  tipo: 'moto',
  nombre: 'Yamaha YZ250X',
  lema: 'Dos tiempos. Pura trocha.',
  prioridad: { CO: 4, RU: 1 },
  paises: ['CO', 'RU'],
  colores: [{ nombre: 'Azul Yamaha', hex: '#1d4fb0', foto: F('yz250x/estudio-2027.webp') }],
  galeria: [
    ...fotos('yz250x', ['estudio-2027.webp', 'principal.webp'], 'Estudio'),
    ...fotos('yz250x', ['pista.webp', 'yrt-04.webp', 'yrt-03.webp', 'yrt-09.webp', 'yrt-02.webp', 'yrt-06.webp', 'yrt-01.webp', 'yrt-05.webp', 'yrt-07.webp', 'yrt-08.webp'], 'En la trocha'),
    ...fotos('yz250x', ['det-0021.webp', 'det-41925.webp', 'det-0199.webp', 'det-41894.webp', 'det-41920.webp', 'det-41907.webp'], 'Detalles'),
  ],
  importa: [
    { titulo: 'Motor', valor: '249 cc', detalle: '2 tiempos, refrigerado por líquido' },
    { titulo: 'Peso', valor: '104 kg', detalle: 'Con tanque lleno' },
    { titulo: 'Suspensión', valor: '300 mm', detalle: 'Recorrido adelante (315 atrás)' },
  ],
  versiones: [
    {
      nombre: 'YZ250X 2027',
      subtitulo: 'Enduro / cross country',
      specs: {
        Motor: '249 cc, 2 tiempos',
        Caja: '5 velocidades',
        Arranque: 'Pedal',
        'Altura del asiento': '970 mm',
        Peso: '104 kg',
        Tanque: '8 L',
        Frenos: 'Disco 270 / 245 mm',
        'Distancia al piso': '355 mm',
      },
      precios: { CO: 39_500_000, RU: 1_150_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'En Colombia y en Rusia.',
  link: 'https://yamahayamamotos.com.co/motocicletas/motocross/yz250x/',
}

const xtz250 = {
  id: 'xtz250',
  tema: { modo: 'oscuro', fondo: '#0e0f10', tarjeta: '#1a1b1d', acento: '#d9b21f' },
  categoria: 'motos',
  tipo: 'moto',
  nombre: 'Yamaha XTZ 250',
  lema: 'Para todo terreno, todos los días.',
  prioridad: { CO: 1 },
  paises: ['CO'],
  colores: [
    { nombre: 'Blanco', hex: '#ecedee', foto: F('xtz250/blanco.webp'), giro: giro('xtz250/360/blanco', 32) },
    { nombre: 'Negro y amarillo', hex: '#18191b', hex2: '#d6d21c', foto: F('xtz250/negro.webp') },
    { nombre: 'Negro y rojo', hex: '#18191b', hex2: '#c8102e', foto: F('xtz250/negro-rojo.webp') },
    { nombre: 'Rojo', hex: '#c8102e', foto: F('xtz250/rojo.webp') },
  ],
  // Cada foto con el color de la moto que sale; los detalles neutros (motor, frenos, tablero) salen en todos
  galeria: [
    ...fotos('xtz250', ['blanco.webp', 'blanco-2.webp', '360/blanco/04.webp', '360/blanco/12.webp', '360/blanco/16.webp', '360/blanco/24.webp'], 'Estudio', 'Blanco'),
    ...fotos('xtz250', ['blanco-4.webp'], 'Detalles', 'Blanco'),
    ...fotos('xtz250', ['negro.webp', 'negro-3.webp'], 'Estudio', 'Negro y amarillo'),
    ...fotos('xtz250', ['det-10.webp'], 'Detalles', 'Negro y amarillo'),
    ...fotos('xtz250', ['negro-rojo.webp'], 'Estudio', 'Negro y rojo'),
    ...fotos('xtz250', ['noche-1.webp', 'noche-4.webp', 'noche-2.webp', 'noche-3.webp'], 'En la calle', 'Negro y rojo'),
    ...fotos('xtz250', ['det-01.webp', 'det-04.webp'], 'Detalles', 'Negro y rojo'),
    ...fotos('xtz250', ['rojo.webp'], 'Estudio', 'Rojo'),
    ...fotos('xtz250', ['rojo-2.webp'], 'Detalles', 'Rojo'),
    ...fotos('xtz250', ['banner.webp', 'caracteristicas.webp'], 'En la calle'),
    ...fotos('xtz250', ['02', '03', '05', '08', '09'].map((n) => 'det-' + n + '.webp'), 'Detalles'),
  ],
  notaFotos: 'Fotos oficiales de Yamaha Colombia e Incolmotos Yamaha (modelo 2027).',
  importa: [
    { titulo: 'Motor', valor: '249 cc', detalle: 'Monocilíndrico, inyección, 20,7 hp' },
    { titulo: 'Tanque', valor: '14 L', detalle: 'Para ir lejos' },
    { titulo: 'Rin', valor: '21"', detalle: 'Adelante, 18" atrás · ABS adelante' },
  ],
  versiones: [
    {
      nombre: 'XTZ 250 2027',
      subtitulo: 'Doble propósito',
      specs: {
        Motor: '249 cc, 4 tiempos',
        Potencia: '20,7 hp · 20,5 Nm',
        Caja: '5 velocidades',
        Arranque: 'Eléctrico',
        'Altura del asiento': '875 mm',
        Peso: '152 kg',
        Tanque: '14 L',
        Frenos: 'Disco, ABS adelante',
        'Distancia al piso': '270 mm',
      },
      precios: { CO: 25_900_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'En Colombia. Precio de Yamaha Colombia: $25.900.000 con IVA (sin matrícula ni SOAT).',
  link: 'https://yamahayamamotos.com.co/motocicletas/todoterreno/xtz250/',
}

const crf250r = {
  id: 'crf250r',
  tema: { modo: 'claro', fondo: '#f5f5f4', tarjeta: '#ffffff', acento: '#d21f26' },
  categoria: 'motos',
  tipo: 'moto',
  nombre: 'Honda CRF250R',
  lema: 'Motocross puro. Cuatro tiempos, nacida para la pista.',
  prioridad: { CO: 5, RU: 2 },
  paises: ['CO', 'RU'],
  colores: [{ nombre: 'Rojo Honda', hex: '#d21f26', foto: F('crf250r/oficial.webp') }],
  galeria: [
    ...fotos('crf250r', ['oficial.webp'], 'Completa'),
    ...fotos('crf250r', ['detalle-2.webp', 'detalle-4.webp', 'detalle-1.webp', 'detalle-3.webp'], 'Detalles'),
  ],
  importa: [
    { titulo: 'Motor', valor: '249 cc', detalle: '4 tiempos, Unicam, refrigerado por líquido' },
    { titulo: 'Arranque', valor: 'Eléctrico', detalle: 'Sin patada' },
    { titulo: 'Uso', valor: 'Cross', detalle: 'Hecha para pista de motocross' },
  ],
  versiones: [
    {
      nombre: 'CRF250R 2027',
      subtitulo: 'Motocross',
      specs: {
        Motor: '249 cc, 4 tiempos',
        Refrigeración: 'Líquida',
        Arranque: 'Eléctrico',
        'Altura del asiento': '965 mm',
        Peso: '≈ 108 kg',
        Escape: 'Doble',
        Tanque: '6,3 L',
        'Rin trasero': '19"',
      },
      precios: { CO: 45_690_000, RU: 1_200_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'La de doble exosto, como la vende Honda Colombia. Precio según Galgo ($45.690.000 con IVA); el de Rusia es un estimado.',
  link: 'https://motos.honda.com.co/motos-honda/enduro-motocross/CRF-250R',
}

const nmax = {
  id: 'nmax',
  tema: { modo: 'claro', fondo: '#eef1f5', tarjeta: '#ffffff', acento: '#1f45a8' },
  categoria: 'motos',
  tipo: 'moto',
  nombre: 'Yamaha NMAX 155',
  lema: 'Para el día a día. Aquí y allá.',
  prioridad: { CO: 2, RU: 3 },
  paises: ['CO', 'RU'],
  colores: [
    { nombre: 'Blanco', hex: '#f2f2f0', foto: F('nmax-fl/Imagen_principal.webp') },
    { nombre: 'Gris', hex: '#6f7378', foto: F('nmax-fl/Galeria7.webp') },
    { nombre: 'Negro', hex: '#2a2b2e', foto: F('nmax-fl/Galeria9.webp') },
    { nombre: 'Rojo', hex: '#c8302c', foto: F('nmax-fl/Galeria8.webp') },
  ],
  galeria: [
    ...fotos('nmax-fl', ['Imagen_principal.webp', 'Galeria1.webp', 'Galeria3.webp', 'Galeria6.webp', 'Galeria2.webp', 'Galeria4.webp'], 'Blanco'),
    ...fotos('nmax-fl', ['Galeria7.webp'], 'Gris'),
    ...fotos('nmax-fl', ['Galeria9.webp'], 'Negro'),
    ...fotos('nmax-fl', ['Galeria8.webp'], 'Rojo'),
    ...fotos('nmax-fl', ['Galeria5.webp'], 'Detalles'),
  ],
  importa: [
    { titulo: 'Motor', valor: '155 cc', detalle: 'VVA, refrigerado por líquido' },
    { titulo: 'Frenos', valor: 'ABS', detalle: 'Doble canal' },
    { titulo: 'Conectada', valor: 'App', detalle: 'Y-Connect por Bluetooth' },
  ],
  versiones: [
    {
      nombre: 'NMAX 155 Connected',
      subtitulo: 'Nueva generación',
      specs: {
        Motor: '155 cc, VVA',
        Caja: 'Automática (CVT)',
        Frenos: 'ABS doble canal',
        Tablero: 'Digital, con app',
        Baúl: 'Bajo el asiento',
        'Control de tracción': 'Sí',
        Peso: '≈ 131 kg',
        'Altura del asiento': '765 mm',
      },
      precios: { CO: 17_000_000, RU: 650_000 },
    },
  ],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
  notas: 'Una en Colombia y otra en Rusia. Color por elegir.',
  link: 'https://www.incolmotos-yamaha.com.co',
}

const mt09sp = {
  id: 'mt09-sp',
  tema: { modo: 'oscuro', fondo: '#07090d', tarjeta: '#11151c', acento: '#d4a72c' },
  categoria: 'motos',
  tipo: 'moto',
  nombre: 'Yamaha MT-09 SP 2027',
  lema: '0 km. Tres cilindros, Öhlins y Brembo.',
  prioridad: { RU: 4 },
  paises: ['RU'],
  colores: [{ nombre: 'Icon Performance', hex: '#5d6168', foto: F('mt09sp/Imagen_principal.webp') }],
  galeria: [
    ...fotos('mt09sp', ['Imagen_principal.webp'], 'Estudio'),
    ...fotos('mt09sp', ['Lifestyle1.webp', 'Lifestyle2.webp', 'Lifestyle3.webp'], 'Detalles'),
  ],
  importa: [
    { titulo: 'Motor', valor: '890 cc', detalle: '3 cilindros CP3, 119 hp' },
    { titulo: 'Suspensión', valor: 'Öhlins', detalle: 'Atrás, ajustable; KYB adelante' },
    { titulo: 'Frenos', valor: 'Stylema', detalle: 'Brembo, discos de 298 mm' },
  ],
  versiones: [
    {
      nombre: 'MT-09 SP 2027',
      subtitulo: '0 km',
      specs: {
        Motor: '890 cc, 3 cilindros',
        Potencia: '119 hp',
        Torque: '93 Nm',
        Caja: '6 velocidades + quickshifter',
        Suspensión: 'KYB / Öhlins',
        Frenos: 'Brembo Stylema',
        Peso: '≈ 190 kg',
      },
      precios: { RU: 2_200_000 },
    },
  ],
  objetivo: { version: 0, pais: 'RU' },
  ahorrado: 0,
  notas: 'En Rusia, 0 km, modelo 2027.',
  link: 'https://www.yamaha-motor.eu',
}

// ───────────── APARTAMENTOS ─────────────

const GUARDADO = '19 dic. 2026'
const TEMA_MEDELLIN = { modo: 'claro', fondo: '#f4eee5', tarjeta: '#fffaf3', acento: '#b5532f' }

const aptoAltos = {
  id: 'apto-altos-del-poblado',
  tema: TEMA_MEDELLIN,
  categoria: 'apartamentos',
  tipo: 'apartamento',
  nombre: 'Apartamento en Altos del Poblado',
  zona: 'Altos del Poblado',
  lema: 'Nuevo, cerca del Intercontinental y del Túnel de Oriente.',
  prioridad: { CO: 1 },
  paises: ['CO'],
  m2: 67,
  portada: F('apto-altos-del-poblado/01.webp'),
  galeria: serie('apto-altos-del-poblado', 19),
  ficha: {
    Precio: '$630 M',
    Área: '67 m²',
    Habitaciones: '2 + estudio',
    Baños: 2,
    Parqueaderos: '1 doble',
    Estrato: 6,
    Administración: '$510.000',
    Antigüedad: '0 a 5 años',
  },
  amenidades: ['Portería 24 h', 'Piscina adultos y niños', 'Squash', 'Zonas verdes', 'Zona de mascotas', 'Juegos infantiles', 'Salón social', 'Cuarto útil', 'Balcón'],
  descripcion:
    '2 alcobas, estudio que se puede volver tercera habitación, alcoba principal con vestier y baño privado, balcón, red de gas y calentador. Cerca del Hotel Intercontinental y del Túnel de Oriente.',
  ubicacion: { nombre: 'Altos del Poblado, Medellín', lat: 6.2144046, lon: -75.556915 },
  anuncio: { fuente: 'Metrocuadrado', codigo: '16509-M7235889', guardado: GUARDADO, url: 'https://www.metrocuadrado.com/inmueble/venta-apartamento-medellin-altos-del-poblado-2-habitaciones-2-banos-2-garajes/16509-M7235889' },
  versiones: [{ nombre: 'Altos del Poblado', specs: {}, precios: { CO: 630_000_000 } }],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
}

const aptoColores = {
  id: 'apto-los-colores',
  tema: TEMA_MEDELLIN,
  categoria: 'apartamentos',
  tipo: 'apartamento',
  nombre: 'Apartamento en Los Colores',
  zona: 'Los Colores',
  lema: 'Para estrenar, con terraza y vista.',
  prioridad: { CO: 2 },
  paises: ['CO'],
  m2: 104,
  portada: F('apto-los-colores/12.webp'),
  galeria: serie('apto-los-colores', 15),
  ficha: {
    Precio: '$950 M',
    Área: '104 m² (79 privados)',
    Habitaciones: 2,
    Baños: 2,
    Parqueaderos: 1,
    Piso: 5,
    Estrato: 4,
    Administración: '$644.000',
  },
  amenidades: ['Para estrenar', 'Terraza con vista', 'Piscina climatizada', 'Zona húmeda', 'Gimnasio', 'Sala de cine', 'Salón de juegos', 'Salón social', 'Portería 24/7 biométrica', 'Puerta blindada', '2 ascensores', 'Cuarto útil'],
  descripcion:
    'Dos habitaciones (la principal con vestier), dos baños con acabados de lujo, sala-comedor, cocina integral, zona de ropas y una terraza amplia con buena vista.',
  ubicacion: { nombre: 'Los Colores, Medellín', lat: 6.261961, lon: -75.587776 },
  anuncio: { fuente: 'Metrocuadrado', codigo: '21683-M7274980', guardado: GUARDADO, url: 'https://www.metrocuadrado.com/inmueble/venta-apartamento-medellin-cuarta-brigada-2-habitaciones-2-banos-1-garajes/21683-M7274980' },
  versiones: [{ nombre: 'Los Colores', specs: {}, precios: { CO: 950_000_000 } }],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
}

const aptoCiudadRio = {
  id: 'apto-ciudad-del-rio',
  tema: TEMA_MEDELLIN,
  categoria: 'apartamentos',
  tipo: 'apartamento',
  nombre: 'Apartamento en Ciudad del Río',
  zona: 'Ciudad del Río',
  lema: 'Piso 20, con vista al MAMM.',
  prioridad: { CO: 3 },
  paises: ['CO'],
  m2: 105,
  portada: F('apto-ciudad-del-rio/10.webp'),
  galeria: serie('apto-ciudad-del-rio', 23),
  ficha: {
    Precio: '$1.120 M',
    Área: '105 m² (95 privados)',
    Habitaciones: '3 + cuarto útil',
    Baños: 3,
    Parqueaderos: '2 individuales',
    Piso: '20 de 26',
    Estrato: 5,
    Administración: '$686.000',
  },
  amenidades: ['Piso alto', 'Vista al MAMM (occidente)', 'Cuarto útil', '2 parqueaderos individuales', 'Libre de hipoteca', 'Listo para escriturar'],
  descripcion:
    'Apartamento de 105 m² en piso alto con vista hacia el MAMM. 3 habitaciones, cuarto útil, 3 baños y 2 parqueaderos individuales. Edificio de 1 a 8 años. Predial ≈ $7 M al año.',
  ubicacion: { nombre: 'Ciudad del Río (Simesa), Medellín', lat: 6.2233777, lon: -75.5727206 },
  anuncio: { fuente: 'Finca Raíz', codigo: '194506898', guardado: GUARDADO, url: 'https://www.fincaraiz.com.co/apartamento-en-venta-en-ciudad-del-rio-medellin/194506898' },
  versiones: [{ nombre: 'Ciudad del Río', specs: {}, precios: { CO: 1_120_000_000 } }],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
}

const aptoCastropol = {
  id: 'apto-castropol',
  tema: TEMA_MEDELLIN,
  categoria: 'apartamentos',
  tipo: 'apartamento',
  nombre: 'Apartamento en Castropol',
  zona: 'Castropol, El Poblado',
  lema: '177 m², todas las habitaciones con baño y vestier.',
  prioridad: { CO: 4 },
  paises: ['CO'],
  m2: 177,
  portada: F('apto-castropol/03.webp'),
  galeria: serie('apto-castropol', 19),
  ficha: {
    Precio: '$1.750 M',
    Área: '177 m²',
    Habitaciones: '3 + servicio',
    Baños: 5,
    Parqueaderos: '1 doble',
    Estrato: 6,
    Administración: '$500.000',
    Antigüedad: '10 a 20 años',
  },
  amenidades: ['Unidad cerrada', 'Portería 24/7', 'Piscina climatizada', 'Turco', 'Gimnasio', 'Squash', 'Cancha de fútbol', 'Zona de asados', 'Salón de fiestas', 'Juegos infantiles', 'Estudio', 'Balcón'],
  descripcion:
    '3 habitaciones más la de servicio, todas con baño y vestier, estudio, sala, comedor, cocina integral abierta y balcón. Unidad cerrada con muchas zonas comunes.',
  ubicacion: { nombre: 'Castropol, El Poblado, Medellín', lat: 6.2129536, lon: -75.56776 },
  anuncio: { fuente: 'Metrocuadrado', codigo: '11976-M6215213', guardado: GUARDADO, url: 'https://www.metrocuadrado.com/inmueble/venta-apartamento-medellin-castropol-4-habitaciones-5-banos-2-garajes/11976-M6215213' },
  versiones: [{ nombre: 'Castropol', specs: {}, precios: { CO: 1_750_000_000 } }],
  objetivo: { version: 0, pais: 'CO' },
  ahorrado: 0,
}

const aptoSamara = {
  id: 'apto-samara',
  tema: { modo: 'claro', fondo: '#edf2f6', tarjeta: '#ffffff', acento: '#2f5d8a' },
  categoria: 'apartamentos',
  tipo: 'apartamento',
  nombre: 'Apartamento en Samara',
  zona: 'Samara',
  lema: 'Con un parqueadero grande. Todavía sin elegir.',
  prioridad: { RU: 1 },
  paises: ['RU'],
  portada: F('samara/emb-7.webp'),
  galeria: [
    ...fotos('samara', ['emb-7.webp', 'nab-1.webp', 'emb-1.webp', 'emb-2.webp', 'emb-0.webp'], 'De día'),
    ...fotos('samara', ['emb-3.webp', 'emb-4.webp', 'emb-5.webp'], 'De noche'),
  ],
  notaFotos: 'Fotos de la ciudad mientras elijo el apartamento.',
  ficha: {
    Ciudad: 'Samara',
    Habitaciones: '2 o 3',
    Parqueadero: 'Grande (машиноместо)',
    Estado: 'Por elegir',
  },
  ubicacion: { nombre: 'Samara, Rusia', lat: 53.1959, lon: 50.1002, zoom: 0.08 },
  versiones: [
    { nombre: '2 habitaciones', subtitulo: '≈ 60 m² + parqueadero', specs: {}, precios: { RU: 11_000_000 } },
    { nombre: '3 habitaciones', subtitulo: '≈ 85 m² + parqueadero grande', specs: {}, precios: { RU: 16_000_000 } },
  ],
  objetivo: { version: 1, pais: 'RU' },
  ahorrado: 0,
  notas: 'Precio estimado con ≈ 165.000 ₽/m² en edificio nuevo, más ≈ 1,5 M ₽ del parqueadero.',
}

export const metas = [
  prado2023, hilux, xr300l, yz250x, crf250r, nmax, xtz250,
  aptoAltos, aptoColores, aptoCiudadRio, aptoCastropol,
  mt09sp, aptoSamara,
  prado2027, tundra,
]
