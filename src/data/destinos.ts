// =====================================================================
// destinos.ts — Qué paquetes aparecen en el carrusel "Destinos Frecuentes" (inicio)
// Ya NO se repiten textos ni fotos aquí: cada tarjeta se arma con los datos del
// paquete (título, resumen, duración, enlace y foto) de src/data/paquetes.ts.
//
// Para cambiar el carrusel: agrega, quita o reordena líneas con el `slug` del
// paquete (el slug es el nombre que aparece en su URL: /paquetes/<slug>).
// `insignia` es la etiqueta roja sobre la foto (omítela para no mostrarla).
// =====================================================================
import type { DestinoFrecuente } from '@/data/types';

export const destinosFrecuentes: DestinoFrecuente[] = [
  { slug: 'sb001', insignia: 'Destacado' },
  { slug: 'uyuni-express', insignia: 'Más pedido' },
  { slug: 'copacabana-clasico' },
  { slug: 'sb008' },
  { slug: 'madidi' },
  { slug: 'tarija-combo-1' },
];
