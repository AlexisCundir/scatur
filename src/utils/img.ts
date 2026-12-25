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

/**
 * Versión liviana de una foto para el celular.
 *  - Fotos de Unsplash: pide menos ancho (`w=`).
 *  - Archivos propios de public/img/: usa el par `<nombre>-m.jpg` que crea `npm run fotos`.
 *    (Si pones a mano un .jpg en public/img/ y quieres versión móvil, crea también su -m.jpg.)
 */
export function imgMovil(ruta: string, ancho = 900): string {
  const u = img(ruta);
  if (/images\.unsplash\.com/.test(u)) return u.replace(/([?&])w=\d+/, `$1w=${ancho}`).replace(/q=\d+/, 'q=70');
  if (/^(https?:)?\/\//.test(ruta)) return u;
  return u.replace(/\.jpg$/i, '-m.jpg');
}
