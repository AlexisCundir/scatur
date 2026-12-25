/**
 * imagenes.ts — Busca la foto de un paquete en src/assets/destinos/.
 *
 * Orden de búsqueda (la primera que exista gana):
 *   1) <slug>.jpg   → foto propia de ese paquete  (ej. sb008.jpg, toro-toro.jpg)
 *   2) <escena>.jpg → foto del paisaje, compartida (ej. salar.jpg, titicaca.jpg)
 *   3) nada         → ImagenPaquete.astro dibuja la ilustración de respaldo.
 * GALERÍA (varias fotos que pasan solas): <slug>-2.jpg, <slug>-3.jpg … (o <escena>-2.jpg …),
 * o la lista a medida de data/galerias.ts. Ver fotosDePaquete().
 * Formatos aceptados: jpg, jpeg, png, webp, avif.
 * Para cambiar o añadir una foto NO hay que tocar código: solo copiar el archivo.
 */
import type { ImageMetadata } from 'astro';
import type { Escena, Paquete } from '@/data/paquetes';
import { galerias } from '@/data/galerias';

const fotos = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/destinos/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

// "/src/assets/destinos/salar.jpg" → "salar"
const porNombre = new Map<string, ImageMetadata>(
  Object.entries(fotos).map(([ruta, mod]) => [
    ruta.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase(),
    mod.default,
  ]),
);

export function fotoDePaquete(p: Pick<Paquete, 'slug' | 'escena'>): ImageMetadata | undefined {
  return porNombre.get(p.slug) ?? porNombre.get(p.escena);
}

export function fotoDeEscena(escena: Escena): ImageMetadata | undefined {
  return porNombre.get(escena);
}

/** Todas las fotos de un paquete, en orden: [base, base-2, base-3, …]. */
function serie(base: string): ImageMetadata[] {
  const lista: ImageMetadata[] = [];
  const primera = porNombre.get(base);
  if (primera) lista.push(primera);
  for (let n = 2; porNombre.has(`${base}-${n}`); n++) lista.push(porNombre.get(`${base}-${n}`)!);
  return lista;
}

/**
 * Galería de un paquete (la usa ImagenPaquete.astro):
 *   1) la lista a medida de data/galerias.ts, si existe y tiene fotos;
 *   2) las fotos propias (<slug>, <slug>-2…);
 *   3) las del paisaje (<escena>, <escena>-2…).
 * Si no hay ninguna devuelve [] y se dibuja la ilustración.
 */
export function fotosDePaquete(p: Pick<Paquete, 'slug' | 'escena'>): ImageMetadata[] {
  const aMedida = (galerias[p.slug] ?? []).map((n) => porNombre.get(n.toLowerCase())).filter((f): f is ImageMetadata => !!f);
  if (aMedida.length) return aMedida;
  const propias = serie(p.slug);
  return propias.length ? propias : serie(p.escena);
}
