// =====================================================================
// testimonios.ts — Opiniones reales de viajeros (inicio)
//
// CÓMO AGREGAR UNA OPINIÓN REAL
//   1) Copia un bloque { … } y pégalo al principio de la lista.
//   2) Pega el texto tal cual lo escribió el cliente (puedes acortarlo, sin cambiar su sentido).
//   3) Si salió de Facebook/Instagram/Google, indica `fuente` y pega en `enlace` la
//      URL de la publicación: el sitio mostrará "Ver publicación".
//   4) Pide el permiso del cliente antes de publicar su nombre.
//   Se muestran las primeras 3 con destacado distinto de false (ver MAX_INICIO).
//
// TODO(SCATUR): estas tres son EJEMPLOS; reemplazarlas por opiniones reales.
// (No se leen automáticamente de redes: la API de Meta exige tokens y revisión
//  de la app, y los "embeds" ralentizan el sitio. Copiar a mano es lo más simple.)
// =====================================================================
import type { Testimonio } from '@/data/types';

export const MAX_INICIO = 3;

export const testimonios: Testimonio[] = [
  {
    nombre: 'Jorge Escobar',
    lugar: 'La Paz, Bolivia',
    texto: 'Empresas turísticas que brindan buen servicio, les recomiendo hacer Zipline.',
    estrellas: 5,
    fuente: 'facebook',
    // enlace: 'https://www.facebook.com/…',
  },
  {
    nombre: 'Ana López',
    lugar: 'Barcelona, España',
    texto: 'Una experiencia muy alegre, los guías fueron muy amables.',
    estrellas: 4,
    fuente: 'instagram',
  },
  {
    nombre: 'Javier Torres',
    lugar: 'Buenos Aires, Argentina',
    texto: 'Los paisajes son de ensueño y un servicio excelente. ¡Inolvidable!',
    estrellas: 5,
    fuente: 'whatsapp',
  },
];

/** Las que se muestran en inicio. */
export const testimoniosInicio = testimonios.filter((t) => t.destacado !== false).slice(0, MAX_INICIO);
