/**
 * url.ts — Rutas internas que respetan el `base` de astro.config.mjs
 *
 * Cuando el sitio vive en una subcarpeta (ej. GitHub Pages:
 * https://usuario.github.io/scatur/), un enlace "/contacto" apuntaría a
 * https://usuario.github.io/contacto y se rompería. Con url('/contacto')
 * se obtiene "/scatur/contacto". Si no hay base (dominio propio) no cambia nada.
 *
 * Úsalo SIEMPRE en rutas internas: href, src de /public y url() de CSS inline.
 * No hace falta en enlaces externos (https://…, mailto:, tel:, #ancla): los deja igual.
 */

const BASE = import.meta.env.BASE_URL.replace(/\/$/, ''); // "/scatur" o ""

/** Antepone el base a una ruta interna ("/logos/SCATUR.svg" → "/scatur/logos/SCATUR.svg"). */
export function url(ruta: string): string {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ruta)) return ruta; // externa o ancla
  return BASE + (ruta.startsWith('/') ? ruta : `/${ruta}`);
}

/** Quita el base de un pathname ("/scatur/paquetes" → "/paquetes") para comparar rutas. */
export function sinBase(pathname: string): string {
  return BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;
}
