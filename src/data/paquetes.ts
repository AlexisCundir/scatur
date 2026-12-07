// =====================================================================
// paquetes.ts — Catálogo de paquetes turísticos (UNA sola fuente de datos)
// Qué hace: /paquetes dibuja las fichas y los filtros desde esta lista, y
//           /paquetes/[slug] genera una página de detalle por cada paquete.
//           Para agregar un paquete: copiar un bloque, cambiar el slug y listo.
//
// ⚠ POR VALIDAR CON SCATUR (marcado con "TODO"): el tipo de viaje, las
//   imágenes (son de ejemplo) y los datos de detalle de los paquetes que
//   aún no tienen "incluye" / "itinerario". Solo SB008 está completo,
//   copiado del sitio actual en Framer.
// Pendiente de datos: "Programa Bolivia SB001" (falta su duración).
// =====================================================================

export type TipoViaje = 'aventura' | 'cultural' | 'ecoturismo' | 'urbano';

export interface ItemDetalle {
  titulo: string; // ej. "Transporte"
  texto: string;  // ej. "Traslado IN-OUT, privado Hito Cajones – Uyuni…"
}

export interface Paquete {
  slug: string;              // va en la URL: /paquetes/sb008
  codigo?: string;          // código interno (solo si existe)
  titulo: string;
  resumen: string;           // descripción corta (ficha y detalle)
  dias: number;
  noches: number;
  tipo: TipoViaje;
  destinos: string[];        // nombres tal como se muestran
  imagen: string;            // imagen de la ficha
  imagenes?: string[];       // galería del detalle (si no hay, usa solo "imagen")
  incluyeChips?: string[];   // etiquetas cortas de la ficha
  incluye?: ItemDetalle[];   // lista detallada "Incluye"
  itinerario?: string[];     // un texto por día (el orden = Día 1, Día 2…)
}

// Etiqueta, color de insignia y color de punto del filtro, por tipo de viaje
export const TIPOS: Record<TipoViaje, { label: string; badge: string; pill: string; punto: string }> = {
  aventura: { label: 'Aventura', badge: 'badge-aventura', pill: 'type-aventura', punto: '#ef9f27' },
  cultural: { label: 'Cultural', badge: 'badge-cultural', pill: 'type-cultural', punto: '#1d9e75' },
  ecoturismo: { label: 'Ecoturismo', badge: 'badge-eco', pill: 'type-eco', punto: '#639922' },
  urbano: { label: 'Urbano', badge: 'badge-urbano', pill: 'type-enoturismo', punto: '#7f77dd' },
};

// ---------- Funciones de apoyo (las usan las páginas) ----------
// "La Paz" → "la-paz" ; "Potosí" → "potosi" (para los filtros)
export const idDestino = (nombre: string) =>
  nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');

// "4D / 3N"
export const etiquetaDuracion = (p: Paquete) => `${p.dias}D / ${p.noches}N`;

// Grupo de duración para el filtro: 1 día · 1 a 3 días · +3 días
export const grupoDuracion = (p: Paquete) => (p.dias === 1 ? '1dia' : p.dias <= 3 ? '1-3dias' : '3mas');

export const NOMBRES_DURACION: Record<string, string> = { '1dia': '1 día', '1-3dias': '1 a 3 días', '3mas': '+3 días' };

// ---------- Catálogo ----------
export const paquetes: Paquete[] = [
  {
    slug: 'sb008',
    codigo: 'SB008',
    titulo: 'Programa Bolivia SB008 (4D/3N)',
    resumen: 'Explora el Salar de Uyuni, disfruta de sus paisajes y recorre los atractivos de La Paz.',
    dias: 4, noches: 3,
    tipo: 'aventura', // TODO: validar
    destinos: ['Uyuni', 'La Paz'],
    imagen: 'https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=600&q=80', // TODO: foto real
    imagenes: ['https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=1200&q=85'], // TODO: agregar las fotos reales (en Framer hay 3)
    incluyeChips: ['Hotel', 'Guía especializado', 'Alimentación', 'Transporte', 'Vuelos'],
    incluye: [
      { titulo: 'Transporte', texto: 'Traslado IN-OUT, privado Hito Cajones - Uyuni, bus Uyuni - La Paz' },
      { titulo: 'Hospedaje', texto: '1 noche en Huayllajara, 1 noche en Puerto Chuvica, 1 noche en Villamar' },
      { titulo: 'Noche de viaje', texto: '1 noche de viaje' },
      { titulo: 'Alimentación', texto: '3 desayunos, 4 almuerzos, 3 cenas' },
      { titulo: 'Servicios', texto: 'Guía, ingreso a todos los lugares mencionados, medidas de bioseguridad durante todo el viaje' },
    ],
    itinerario: [
      'Concentración en Hito Cajones, visita a la Laguna Verde, miradores naturales, géiseres, y otros atractivos naturales, noche en Huayllajara.',
      'Visita al Árbol de Piedra, lagunas de colores, mirador Volcán Ollague, y otros atractivos naturales, noche en Puerto Chuvica.',
      'Visita a los atractivos icónicos de Uyuni: Cementerio de Trenes, Monumento Dakar, y otros lugares, salida rumbo a La Paz, noche de viaje.',
      'City tour en La Paz, visitando museos, mercados, miradores y otros atractivos turísticos, fin de los servicios.',
    ],
  },
  {
    slug: 'sb007',
    codigo: 'SB007',
    titulo: 'Programa Bolivia SB007 (15D/14N)',
    resumen: 'Descubre Bolivia: Sucre, Potosí, Uyuni, La Paz, Copacabana y Rurrenabaque.',
    dias: 15, noches: 14,
    tipo: 'cultural', // TODO: validar
    destinos: ['Sucre', 'Potosí', 'Uyuni', 'La Paz', 'Copacabana', 'Rurrenabaque'],
    imagen: 'https://images.unsplash.com/photo-1598802456261-fa57d4ca9e6c?w=600&q=80', // TODO: foto real
  },
  {
    slug: 'sb006',
    codigo: 'SB006',
    titulo: 'Programa Bolivia SB006 (8D/7N)',
    resumen: 'Recorre el Camino de la Muerte, Tiwanaku, Copacabana, Isla del Sol y Uyuni. ¡Aventura total!',
    dias: 8, noches: 7,
    tipo: 'aventura', // TODO: validar
    destinos: ['La Paz', 'Tiwanaku', 'Copacabana', 'Uyuni'],
    imagen: 'https://images.unsplash.com/photo-1567974406720-3df0ae1e9aa5?w=600&q=80', // TODO: foto real
  },
  {
    slug: 'sb005',
    codigo: 'SB005',
    titulo: 'Programa Bolivia SB005 (7D/6N)',
    resumen: 'Siete días entre La Paz, la Cordillera Real, Copacabana, el Lago Titicaca con paisajes únicos.',
    dias: 7, noches: 6,
    tipo: 'aventura', // TODO: validar
    destinos: ['La Paz', 'Copacabana'],
    imagen: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=600&q=80', // TODO: foto real
  },
  {
    slug: 'sb004',
    codigo: 'SB004',
    titulo: 'Programa Bolivia SB004 (6D/5N)',
    resumen: 'Descubre La Paz, sus mercados coloridos, miradores únicos, y la magia del Salar de Uyuni.',
    dias: 6, noches: 5,
    tipo: 'urbano', // TODO: validar
    destinos: ['La Paz', 'Uyuni'],
    imagen: 'https://images.unsplash.com/photo-1598802456261-fa57d4ca9e6c?w=600&q=80', // TODO: foto real
  },
  {
    slug: 'pampas-rurrenabaque',
    titulo: 'Pampas - Rurrenabaque (3D/2N)',
    resumen: 'Vive una experiencia única en las pampas del río Yacuma, con fauna, pesca y paseos nocturnos.',
    dias: 3, noches: 2,
    tipo: 'ecoturismo', // TODO: validar
    destinos: ['Rurrenabaque'],
    imagen: 'https://images.unsplash.com/photo-1559827291-72ee739d0d9a?w=600&q=80', // TODO: foto real
  },
  {
    slug: 'uyuni-3d-2n',
    titulo: 'UYUNI - Programa 3D/2N',
    resumen: 'Vive la experiencia del paisaje andino en tres días, explorando los atractivos de Uyuni.',
    dias: 3, noches: 2,
    tipo: 'aventura', // TODO: validar
    destinos: ['Uyuni'],
    imagen: 'https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=600&q=80', // TODO: foto real
  },
  {
    slug: 'copacabana-3d-2n',
    titulo: 'Copacabana (3D/2N)',
    resumen: 'Explora la majestuosidad del lago navegable más alto del mundo, con visitas a las Islas del Sol y la Luna.',
    dias: 3, noches: 2,
    tipo: 'cultural', // TODO: validar
    destinos: ['Copacabana'],
    imagen: 'https://images.unsplash.com/photo-1567974406720-3df0ae1e9aa5?w=600&q=80', // TODO: foto real
  },
];
