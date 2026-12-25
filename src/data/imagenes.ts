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

// Fotos propias de SCATUR: las genera `npm run fotos` (herramientas/optimizar-fotos.mjs) en public/img/.
// Cada foto tiene su par para celular (<nombre>-m.jpg): lo elige el sitio solo.

// Fotos de ejemplo (Unsplash) para lo que aún no tiene foto propia. TODO(SCATUR): reemplazar.
const AVION = 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1800&q=85';
const CRUCERO = 'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=1800&q=85';

/** Portada: agrega o quita diapositivas libremente (con 1 sola no hay carrusel). */
const heroInicio: DiapositivaHero[] = [
  { src: 'inicio/uyuni-espejo.jpg', alt: 'Salar de Uyuni al atardecer', lugar: 'Salar de Uyuni, Bolivia' },
  { src: 'inicio/copacabana.jpg', alt: 'Cerro Calvario y el Lago Titicaca en Copacabana', lugar: 'Copacabana, Lago Titicaca', posicion: 'center 60%' },
  { src: 'inicio/chacaltaya.jpg', alt: 'Montañas nevadas de Chacaltaya', lugar: 'Chacaltaya, La Paz' },
  { src: 'inicio/tiwanaku.jpg', alt: 'Kalasasaya, Tiwanaku', lugar: 'Tiwanaku, La Paz' },
  { src: 'inicio/sucre.jpg', alt: 'Vista de Sucre', lugar: 'Sucre, Chuquisaca' },
];

export const imagenes = {
  heroInicio,

  paginas: {
    defecto: AVION,        // se usa si una página no indica imagen
    nosotros: 'paginas/nosotros.jpg',
    boletos: AVION,
    asistencia: AVION,
    cruceros: CRUCERO,     // TODO(SCATUR): foto de crucero propia
    visa: AVION,           // TODO(SCATUR): foto para visa
    paquetes: 'paginas/paquetes.jpg',
  },

  bannerFooter: 'paginas/footer.jpg',
};
