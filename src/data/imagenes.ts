// =====================================================================
// imagenes.ts — TODAS las imágenes "sueltas" del sitio en un solo lugar
// (Las fotos de los paquetes viven aparte: src/assets/destinos/, ver
//  GUIA-IMAGENES.md. Las del equipo: data/equipo.ts.)
//
// CÓMO CAMBIAR UNA IMAGEN
//   A) Archivo propio (recomendado): copia la foto a  public/img/  y escribe
//      su nombre aquí, ej.  'inicio/uyuni.jpg'  →  public/img/inicio/uyuni.jpg
//   B) Enlace externo: pega la URL completa (https://…).
//   Medidas sugeridas: fondos 1800×1000 px · JPG/WebP · menos de 400 KB.
//
// QUÉ CONTROLA CADA UNA
//   heroInicio        → carrusel de la portada. Una línea por diapositiva.
//   paginas.*         → fondo del banner superior de cada página interna.
//   bannerFooter      → foto de la franja "Bolivia te espera" sobre el footer.
// =====================================================================
import type { Escena } from '@/data/paquetes';

export interface DiapositivaHero {
  /** Foto (ver arriba). Si no hay foto todavía, usa `escena` (ilustración de marca). */
  src?: string;
  escena?: Escena;
  /** Descripción para lectores de pantalla. */
  alt: string;
  /** Texto que aparece bajo el logo mientras se ve esta diapositiva. */
  lugar: string;
  /** Qué parte de la foto queda visible si se recorta: 'center', 'top', '30% 60%'… */
  posicion?: string;
}

// Fotos de ejemplo (Unsplash). TODO(SCATUR): reemplazar por fotos propias.
const SALAR = 'https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=1800&q=85';
const AVION = 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1800&q=85';
const MONTANAS = 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1600&q=80';

/** Portada: agrega o quita diapositivas libremente (con 1 sola no hay carrusel). */
const heroInicio: DiapositivaHero[] = [
  { src: SALAR, alt: 'Salar de Uyuni', lugar: 'Salar de Uyuni, Bolivia' },
  // TODO(SCATUR): cambiar las ilustraciones por fotos reales (poner `src: '…'` en vez de `escena`).
  { escena: 'titicaca', alt: 'Lago Titicaca', lugar: 'Lago Titicaca, Bolivia' },
  { escena: 'altiplano', alt: 'Cordillera Real', lugar: 'Cordillera Real, Bolivia' },
];

export const imagenes = {
  heroInicio,

  paginas: {
    defecto: AVION,        // se usa si una página no indica imagen
    nosotros: AVION,
    boletos: AVION,
    asistencia: AVION,
    cruceros: SALAR,       // TODO(SCATUR): foto de crucero
    visa: AVION,           // TODO(SCATUR): foto para visa
    paquetes: SALAR,
  },

  bannerFooter: MONTANAS,
};
