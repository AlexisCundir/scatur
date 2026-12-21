/**
 * img.ts — Convierte lo que escribas en data/imagenes.ts (o en equipo.ts…) en una URL válida.
 *   · "https://…"           → se usa tal cual (foto externa).
 *   · "hero/uyuni.jpg"      → archivo propio: public/img/hero/uyuni.jpg
 * Así puedes mezclar fotos externas y archivos del proyecto, y funciona con el `base` de GitHub Pages.
 */
import { url } from '@/utils/url';

export function img(ruta: string): string {
  return /^(https?:)?\/\//i.test(ruta) ? ruta : url(`/img/${ruta.replace(/^\/+/, '')}`);
}
