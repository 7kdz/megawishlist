import { config } from '../data/metas.js';

export const PAISES = {
  CO: { nombre: 'Colombia', moneda: 'COP' },
  RU: { nombre: 'Rusia', moneda: 'RUB' },
};

const toUSD = (v, cur) => (cur === 'USD' ? v : v / config.tasas[cur]);
const fromUSD = (usd, cur) => (cur === 'USD' ? usd : usd * config.tasas[cur]);
export const convertir = (v, de, a) => fromUSD(toUSD(v, de), a);

const formatos = {
  COP: new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }),
  RUB: new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }),
};
export const fmt = (v, cur) => formatos[cur].format(Math.round(v));

// Versión corta: 440 M COP · 11,5 M ₽ · US$110K
export function fmtCorto(v, cur) {
  const abs = Math.abs(v);
  const [n, s] = abs >= 1e9 ? [v / 1e9, ' mil M'] : abs >= 1e6 ? [v / 1e6, ' M'] : abs >= 1e3 ? [v / 1e3, ' K'] : [v, ''];
  const num = n.toLocaleString('es-CO', { maximumFractionDigits: n < 10 ? 1 : 0 });
  if (cur === 'USD') return `US$${num}${s}`;
  if (cur === 'RUB') return `${num}${s} ₽`;
  return `$${num}${s}`;
}

/** Precio local de una versión en un país → {COP, RUB, USD} o null */
export function precioTriple(version, pais) {
  const v = version.precios?.[pais];
  if (v == null) return null;
  const cur = PAISES[pais].moneda;
  return { local: cur, COP: convertir(v, cur, 'COP'), RUB: convertir(v, cur, 'RUB'), USD: convertir(v, cur, 'USD') };
}

export function progreso(meta) {
  const { version = 0, pais = meta.paises[0] } = meta.objetivo ?? {};
  const v = meta.versiones[version];
  const p = precioTriple(v, pais);
  if (!p) return null;
  const ahorrado = meta.ahorrado ?? 0;
  return {
    version: v,
    pais,
    meta: p.COP,
    ahorrado,
    falta: Math.max(0, p.COP - ahorrado),
    pct: Math.min(100, (ahorrado / p.COP) * 100),
  };
}
