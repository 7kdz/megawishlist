# Mega Wishlist

Página de mis metas grandes (carros, motos, casas, apartamentos), estilo página de producto de Apple.
Hecha con React + Vite + Tailwind CSS, con íconos de lucide-react y animaciones de motion.

## Editar mis metas

Todo está en **`src/data/metas.js`**:

- `config.tasas`: cuántos COP y RUB vale 1 USD (actualízalas de vez en cuando).
- Cada meta: `tipo` (`carro` / `moto` / `casa` / `apartamento`), `nombre`, `prioridad`,
  `paises` (`CO`, `RU`), `colores`, `importa`, `versiones` (o zonas, si es vivienda),
  `objetivo`, `ahorrado` (en COP), `notas` y `link`.
- Los precios van en la moneda de cada país: `CO` en COP y `RU` en RUB. Las otras monedas se calculan solas.
- Fotos: pon la imagen en `public/fotos/` y agrega `foto: './fotos/mi-carro.png'` al color.
  Si un color no tiene foto, se dibuja una silueta de ese color.
- Borra `ejemplo: true` cuando la meta sea real.

## Probar en mi computador

```bash
npm install
npm run dev
```

## Publicar gratis en GitHub Pages

1. Crea un repositorio en GitHub y sube esta carpeta a la rama `main`.
2. En GitHub, ve a **Settings → Pages → Source** y elige **GitHub Actions**.
3. Cada vez que subas cambios, la página se publica sola en `https://7kdz.github.io/megawishlist/`.
