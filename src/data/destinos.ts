// =====================================================================
// destinos.ts — Tarjetas del carrusel "Destinos Frecuentes" (inicio)
// TODO(SCATUR): reemplazar las fotos de ejemplo (Unsplash) por las reales.
// =====================================================================
import type { DestinoFrecuente } from '@/data/types';

const FOTO_EJEMPLO = 'https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=600&q=80';

export const destinosFrecuentes: DestinoFrecuente[] = [
  {
    titulo: 'PROGRAMA BOLIVIA SB001',
    descripcion: 'Explora La Paz, la Cordillera Real, místicas islas y la impresionante Uyuni.',
    imagen: FOTO_EJEMPLO,
    alt: 'Bolivia',
    insignia: 'Destacado',
  },
  {
    titulo: 'UYUNI – Programa 3D/2N',
    descripcion: 'Vive la experiencia del Salar en tres días, explorando los atractivos de Uyuni.',
    imagen: FOTO_EJEMPLO,
    alt: 'Uyuni',
    insignia: 'Destacado',
  },
  {
    titulo: 'Copacabana (3D/2N)',
    descripcion: 'El lago navegable más alto del mundo, con visitas a las Islas del Sol y la Luna.',
    imagen: FOTO_EJEMPLO,
    alt: 'Copacabana',
    insignia: 'Destacado',
  },
  {
    titulo: 'UYUNI – Programa 34/3N',
    descripcion:
      'Experiencia de cuatro días explorando el Salar de Uyuni, con visitas a géiseres y desiertos únicos.',
    imagen: FOTO_EJEMPLO,
    alt: 'Uyuni',
    insignia: 'Destacado',
  },
];
