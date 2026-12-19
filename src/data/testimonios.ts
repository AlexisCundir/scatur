// =====================================================================
// testimonios.ts — Opiniones de viajeros (inicio)
// Las iniciales del círculo se calculan solas a partir del nombre.
// =====================================================================
import type { Testimonio } from '@/data/types';

export const testimonios: Testimonio[] = [
  {
    nombre: 'Jorge Escobar',
    lugar: 'La Paz, Bolivia',
    texto: 'Empresas turísticas que brindan buen servicio, les recomiendo hacer Zipline.',
    estrellas: 5,
  },
  {
    nombre: 'Ana López',
    lugar: 'Barcelona, España',
    texto: 'Una experiencia muy alegre, los guías fueron muy amables.',
    estrellas: 4,
  },
  {
    nombre: 'Javier Torres',
    lugar: 'Buenos Aires, Argentina',
    texto: 'Los paisajes son de ensueño y un servicio excelente. ¡Inolvidable!',
    estrellas: 5,
  },
];
