/**
 * imagenes.ts — Busca la foto de un paquete en src/assets/destinos/.
 *
 * Orden de búsqueda (la primera que exista gana):
 *   1) <slug>.jpg   → foto propia de ese paquete  (ej. sb008.jpg, toro-toro.jpg)
 *   2) <escena>.jpg → foto del paisaje, compartida (ej. salar.jpg, titicaca.jpg)
 *   3) nada         → ImagenPaquete.astro dibuja la ilustración de respaldo.
 * Formatos aceptados: jpg, jpeg, png, webp, avif.
 * Para cambiar o añadir una foto NO hay que tocar código: solo copiar el archivo.
 */
import type { ImageMetadata } from 'astro';
import type { Escena, Paquete } from '@/data/paquetes';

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
