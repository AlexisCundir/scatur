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
 * Versión liviana de una foto para el celular. Solo cambia fotos de Unsplash (parámetro `w=`);
 * los archivos propios se usan tal cual: comprímelos antes de subirlos (~300 KB máx.).
 */
export function imgMovil(ruta: string, ancho = 900): string {
  const u = img(ruta);
  return /images\.unsplash\.com/.test(u) ? u.replace(/([?&])w=\d+/, `$1w=${ancho}`).replace(/q=\d+/, 'q=70') : u;
}
