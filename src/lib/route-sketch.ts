// ============================================================
// Flat projection of the route for image cards (share preview,
// certificate) — no map tiles, just the line.
// ============================================================

type LngLat = [number, number]

const BOUNDS = { minLng: -119, maxLng: -73.5, minLat: 32.8, maxLat: 42.2 }
const COS37 = Math.cos((37 * Math.PI) / 180)

/** Projector that fits the whole US route into a w×h box (centered, aspect kept) */
export function routeProjector(w: number, h: number, padTop = 10) {
  const k = Math.min(w / (BOUNDS.maxLng - BOUNDS.minLng), h / (BOUNDS.maxLat - BOUNDS.minLat) / COS37)
  const ox = (w - (BOUNDS.maxLng - BOUNDS.minLng) * k) / 2
  const project = ([lng, lat]: LngLat): LngLat => [
    ox + (lng - BOUNDS.minLng) * k,
    (BOUNDS.maxLat - lat) * k * COS37 + padTop,
  ]
  const toPath = (coords: LngLat[]) =>
    coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${project(c).map((n) => n.toFixed(1)).join(' ')}`).join(' ')
  return { project, toPath }
}
