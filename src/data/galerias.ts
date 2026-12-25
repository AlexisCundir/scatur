// =====================================================================
// galerias.ts — Qué fotos pasan (como mini hero) dentro de cada paquete
//
// SIN TOCAR NADA, el sitio arma solo la galería de cada paquete con los archivos de
// src/assets/destinos/ (ver GUIA-IMAGENES.md):
//     sb001.jpg, sb001-2.jpg, sb001-3.jpg …   → fotos propias del paquete, en ese orden
//     (si no tiene) salar.jpg, salar-2.jpg …  → fotos de su paisaje (escena)
//     (si no hay ninguna) ilustración de marca
// Con una sola foto no hay animación; con 2 o más, las fotos van pasando con fundido.
//
// AQUÍ solo se anotan los paquetes que mezclan lugares distintos. Escribe el nombre de
// cada archivo SIN extensión; el orden es el orden en que pasan.
//     'slug-del-paquete': ['sb001', 'ciudad', 'titicaca-2'],
// =====================================================================
export const galerias: Record<string, string[]> = {
  // Ciudad + Valle de la Luna: dos lugares distintos
  'la-paz-full-day': ['ciudad', 'ciudad-2', 'roca'],
  // Chacaltaya y Charquini: montaña y laguna
  'chacaltaya-charquini': ['altiplano', 'lagunas'],
  // Salar + historia: salar, pueblos y ruinas
  'uyuni-pulacayo-tomave': ['salar', 'salar-3', 'salar-4'],
};
