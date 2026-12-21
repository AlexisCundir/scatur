// =====================================================================
// paquetes.ts — Catálogo de paquetes turísticos (UNA sola fuente de datos)
// Fuente: "Catálogo Paquetes SB" y "Catálogo Nacional" de SCATUR.
//
// Qué hace: /paquetes dibuja las fichas y filtros desde esta lista,
//           /paquetes/[slug] genera una página por paquete y el
//           cotizador "Mi viaje" usa estos mismos datos (slug = ID estable).
//
// Dos LÍNEAS de producto:
//   · 'sb'       Programas Bolivia (multi-día, con código SBxxx).
//                En el cotizador se elige UNO (es un programa completo).
//   · 'nacional' Paquetes nacionales (1 a 4 días, por región).
//                En el cotizador se pueden combinar VARIOS.
//
// Para agregar un paquete: copiar un bloque, cambiar el slug y listo.
// Imágenes: no se escriben aquí. Cada paquete tiene una "escena" y la foto
// se busca sola en src/assets/destinos/ (ver GUIA-IMAGENES.md).
// =====================================================================

export type Linea = 'sb' | 'nacional';

export type RegionId =
  | 'la-paz' | 'cochabamba' | 'santa-cruz' | 'beni' | 'potosi' | 'chuquisaca' | 'tarija';

/** Tipo de paisaje: decide la foto (src/assets/destinos/<escena>.jpg) y la ilustración de respaldo. */
export type Escena =
  | 'altiplano' | 'salar' | 'lagunas' | 'titicaca' | 'ciudad' | 'arqueologia'
  | 'selva' | 'pampa' | 'roca' | 'misiones' | 'vinedo';

export interface DiaItinerario {
  titulo?: string;      // ej. "Full Day" (solo si el catálogo no separa por días)
  paradas: string[];    // una parada por elemento (o un párrafo si el catálogo lo da así)
}

export interface Paquete {
  slug: string;               // va en la URL y es el ID del cotizador: /paquetes/sb008
  codigo?: string;            // solo los SB tienen código
  linea: Linea;
  titulo: string;
  resumen: string;            // 1 frase para la ficha
  descripcion?: string;       // texto largo "Sobre el destino" (detalle)
  dias: number;
  noches: number;
  regiones: RegionId[];       // para el filtro
  destinos: string[];         // lugares que se muestran como etiquetas
  escena: Escena;
  temas: string[];            // etiquetas decorativas (no son filtro)
  transporte?: string;
  transportePrivado?: string;
  hospedaje?: string;
  nochesViaje?: string;
  alimentacion?: string;
  servicios?: string;
  noIncluye?: string[];       // exclusiones (entradas que se pagan en destino, etc.)
  opcionales?: string;
  notas?: string;             // avisos del catálogo que SÍ se muestran al público
  pendiente?: string;         // dudas internas para validar con SCATUR (NO se muestran)
  itinerario: DiaItinerario[];
}

// ---------- Datos de apoyo ----------
export const LINEAS: Record<Linea, { label: string; corto: string; descripcion: string }> = {
  sb: {
    label: 'Programas Bolivia SB',
    corto: 'Bolivia SB',
    descripcion: 'Programas completos de varios días que combinan los grandes destinos del país. Se elige uno.',
  },
  nacional: {
    label: 'Paquetes Nacionales',
    corto: 'Nacional',
    descripcion: 'Escapadas de 1 a 4 días por región. Combina los que quieras para armar tu viaje.',
  },
};

export const REGIONES: Record<RegionId, string> = {
  'la-paz': 'La Paz',
  cochabamba: 'Cochabamba',
  'santa-cruz': 'Santa Cruz',
  beni: 'Beni',
  potosi: 'Potosí',
  chuquisaca: 'Chuquisaca',
  tarija: 'Tarija',
};

export const NOMBRES_DURACION: Record<string, string> = { '1dia': '1 día', '1-3dias': '2–3 días', '3mas': '4+ días' };

// ---------- Funciones de apoyo (las usan las páginas) ----------
export const etiquetaDuracion = (p: Paquete) => (p.dias === 1 ? 'Full Day' : `${p.dias}D / ${p.noches}N`);
export const grupoDuracion = (p: Paquete) => (p.dias === 1 ? '1dia' : p.dias <= 3 ? '1-3dias' : '3mas');

/** Lista "Incluye" del detalle, armada con los campos que tenga el paquete. */
export function itemsIncluye(p: Paquete): { titulo: string; texto: string }[] {
  const filas: [string, string | undefined][] = [
    ['Transporte', p.transporte],
    ['Transporte privado', p.transportePrivado],
    ['Hospedaje', p.hospedaje],
    ['Noches de viaje', p.nochesViaje],
    ['Alimentación', p.alimentacion],
    ['Servicios', p.servicios],
  ];
  return filas.filter((f): f is [string, string] => !!f[1]).map(([titulo, texto]) => ({ titulo, texto }));
}

/** Etiquetas cortas de la ficha: solo lo que el paquete realmente incluye. */
export function chipsIncluye(p: Paquete): string[] {
  const chips: string[] = [];
  if (p.transporte || p.transportePrivado) chips.push('Transporte');
  if (p.hospedaje) chips.push('Hospedaje');
  if (p.alimentacion) chips.push('Alimentación');
  if (p.servicios) chips.push('Guía');
  return chips;
}

export const porSlug = (slug: string) => paquetes.find((p) => p.slug === slug);

const dia = (...paradas: string[]): DiaItinerario => ({ paradas });
const fullDay = (...paradas: string[]): DiaItinerario => ({ titulo: 'Full Day', paradas });

// =====================================================================
// LÍNEA SB — Programas Bolivia
// =====================================================================
const sb: Paquete[] = [
  {
    slug: 'sb001', codigo: 'SB001', linea: 'sb',
    titulo: 'Programa Bolivia SB001',
    resumen: 'El gran recorrido: La Paz, Lago Titicaca, Chacaltaya, Salar de Uyuni, Tiwanaku y Charquini en 11 días.',
    dias: 11, noches: 10,
    regiones: ['la-paz', 'potosi'],
    destinos: ['La Paz', 'Copacabana', 'Chacaltaya', 'Uyuni', 'Tiwanaku', 'Charquini'],
    escena: 'salar', temas: ['Salar de Uyuni', 'Lago Titicaca', 'Tiwanaku'],
    transporte: 'Bus La Paz - Uyuni - La Paz, bote Copacabana - Islas - Copacabana, cruce del Estrecho de Tiquina, balsa de totora, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, city tour La Paz, La Paz - Copacabana - La Paz, La Paz - Tiwanaku - La Paz, La Paz - Charquini - La Paz',
    hospedaje: '4 noches en La Paz, 1 noche en Copacabana, 2 noches en Uyuni',
    nochesViaje: 'La Paz - Uyuni / Uyuni - La Paz',
    alimentacion: '7 desayunos (menos Día 1, 6 y 9), 7 almuerzos (menos Día 1, 5 y 10), 8 cenas (menos Día 5 y 8)',
    servicios: 'Guía en español, ingresos según itinerario',
    itinerario: [
      dia('Transfer IN', 'Half-Day Miradores'),
      dia('Plaza Murillo Km 0', 'Mercado de las Brujas', 'Calle de los Paraguas', 'Paseo por teleférico', 'Valle de la Luna'),
      dia('Salida a Copacabana', 'Paseo en balsa de totora por el Lago Titicaca', 'Visita a la Isla del Sol'),
      dia('Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud', 'Retorno a Copacabana', 'Basílica de Copacabana', 'Retorno a La Paz'),
      dia('Salida a Chacaltaya', 'Parada fotográfica', 'Mirador Chacaltaya', 'Paseo por los alrededores', 'Retorno a La Paz', 'Salida a Uyuni'),
      dia('Cementerio de Trenes', 'Monumento Dakar', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer al borde del Salar'),
      dia('Mirador del Volcán Ollagüe', 'Laguna Cañapa', 'Laguna Chiarkota', 'Árbol de Piedra', 'Laguna Colorada'),
      dia('Géiseres Sol de Mañana', 'Aguas termales', 'Laguna Verde', 'Valle de las Rocas', 'Laguna Misteriosa', 'Retorno a La Paz'),
      dia('Salida a Tiwanaku', 'Templo Piramidal Akapana', 'Puerta del Sol', 'Puerta de la Luna', 'Plaza principal', 'Retorno a La Paz'),
      dia('Salida a Charquini', 'Visita al cementerio', 'Fotografías', 'Laguna Esmeralda', 'Retorno a La Paz'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb002', codigo: 'SB002', linea: 'sb',
    titulo: 'Programa Bolivia SB002',
    resumen: 'Copacabana, las islas del Titicaca y el Salar de Uyuni con sus lagunas de colores, en 8 días.',
    dias: 8, noches: 7,
    regiones: ['la-paz', 'potosi'],
    destinos: ['Copacabana', 'Uyuni', 'La Paz'],
    escena: 'titicaca', temas: ['Lago Titicaca', 'Salar de Uyuni'],
    transporte: 'Bus La Paz - Uyuni - La Paz, bote Copacabana - Islas - Copacabana, cruce del Estrecho de Tiquina, balsa de totora, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, La Paz - Copacabana - La Paz',
    hospedaje: '1 noche en La Paz, 2 noches en Copacabana, 2 noches en Uyuni',
    nochesViaje: 'La Paz - Uyuni / Uyuni - La Paz',
    alimentacion: '5 desayunos (menos Día 1, 4 y 7), 6 almuerzos (menos Día 7), 5 cenas (menos Día 3 y 6)',
    servicios: 'Guía en español, ingresos según itinerario',
    itinerario: [
      dia('Transfer IN', 'Salida a Copacabana', 'Paseo en balsa de totora por el Lago Titicaca', 'Basílica de Copacabana', 'Plaza principal', 'Puesta de sol en la playa'),
      dia('Isla de la Luna', 'Isla del Sol', 'Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud'),
      dia('Viaje a Yampupata', 'Playa de Sampaya', 'Mirador de Sampaya', 'Retorno a La Paz', 'Salida a Uyuni'),
      dia('Cementerio de Trenes', 'Monumento del Dakar', 'Montones de Sal', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer al borde del Salar de Uyuni'),
      dia('Mirador del Volcán Ollagüe', 'Laguna Cañapa', 'Laguna Chiarkota', 'Árbol de Piedra', 'Laguna Colorada'),
      dia('Géiseres Sol de Mañana', 'Aguas termales', 'Laguna Verde', 'Valle de las Rocas', 'Laguna Misteriosa', 'Retorno a La Paz'),
      dia('Half-Day Tour Miradores'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb003', codigo: 'SB003', linea: 'sb',
    titulo: 'Programa Bolivia SB003',
    resumen: 'Cinco días entre La Paz y el Lago Titicaca: Copacabana, Isla del Sol, Isla de la Luna y Yampupata.',
    dias: 5, noches: 4,
    regiones: ['la-paz'],
    destinos: ['La Paz', 'Copacabana'],
    escena: 'titicaca', temas: ['Lago Titicaca', 'Islas'],
    transporte: 'Bote Copacabana - Islas - Copacabana, cruce del Estrecho de Tiquina, balsa de totora, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, La Paz - Copacabana - La Paz',
    hospedaje: '1 noche en La Paz, 2 noches en Copacabana',
    alimentacion: '3 desayunos (menos Día 1), 3 almuerzos (menos Día 1), 4 cenas',
    servicios: 'Guía en español, ingresos según itinerario',
    itinerario: [
      dia('Transfer IN', 'Half-Day Tours Miradores'),
      dia('Salida a Copacabana', 'Paseo en balsa de totora por el Lago Titicaca', 'Basílica de Copacabana', 'Plaza principal', 'Puesta de sol en la playa'),
      dia('Navegación por el Lago Titicaca', 'Isla de la Luna', 'Isla del Sol', 'Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud'),
      dia('Salida a Yampupata', 'Visita a las playas', 'Mirador de Sampaya', 'Islas Flotantes', 'Retorno a La Paz'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb004', codigo: 'SB004', linea: 'sb',
    titulo: 'Programa Bolivia SB004',
    resumen: 'La Paz y el Salar de Uyuni en 6 días: salares, lagunas de colores, géiseres y city tour.',
    dias: 6, noches: 5,
    regiones: ['la-paz', 'potosi'],
    destinos: ['La Paz', 'Uyuni'],
    escena: 'salar', temas: ['Salar de Uyuni', 'Lagunas de colores'],
    transporte: 'Bus La Paz - Uyuni - La Paz, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, city tour La Paz',
    hospedaje: '2 noches en Uyuni',
    nochesViaje: 'La Paz - Uyuni / Uyuni - La Paz',
    alimentacion: '2 desayunos (menos Día 1, 2 y 5), 4 almuerzos (menos Día 1), 3 cenas (menos Día 1 y 4)',
    servicios: 'Guía en español, ingresos según itinerario',
    itinerario: [
      dia('Transfer IN', 'Half-Day miradores', 'Salida a Uyuni'),
      dia('Cementerio de Trenes', 'Monumento del Dakar', 'Plaza de las Banderas', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer al borde del Salar'),
      dia('Mirador del Volcán Ollagüe', 'Laguna Cañapa', 'Laguna Chiarkota', 'Árbol de Piedra', 'Laguna Colorada'),
      dia('Géiseres Sol de Mañana', 'Aguas termales', 'Desierto Salvador de Dalí', 'Valle de las Rocas', 'Laguna Misteriosa', 'Salida a La Paz'),
      dia('Iglesia San Francisco', 'Calle Sagárnaga', 'Calle de los Paraguas', 'Mercado de las Brujas', 'Valle de la Luna'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb005', codigo: 'SB005', linea: 'sb',
    titulo: 'Programa Bolivia SB005',
    resumen: 'Siete días con base en La Paz: Titicaca, Isla del Sol, Chacaltaya y la Laguna Esmeralda de Charquini.',
    dias: 7, noches: 6,
    regiones: ['la-paz'],
    destinos: ['La Paz', 'Copacabana', 'Chacaltaya', 'Charquini'],
    escena: 'ciudad', temas: ['Lago Titicaca', 'Montaña', 'Ciudad'],
    transporte: 'Bote Copacabana - Islas - Copacabana, cruce del Estrecho de Tiquina, balsa de totora, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, La Paz - Copacabana - La Paz, La Paz - Chacaltaya - La Paz, La Paz - Charquini - La Paz',
    hospedaje: '5 noches en La Paz, 1 noche en Copacabana',
    alimentacion: '5 desayunos (menos Día 1), 5 almuerzos (menos Día 1), 5 cenas (menos Día 6)',
    servicios: 'Guía en español, ingresos según itinerario',
    itinerario: [
      dia('Transfer IN', 'Half-Day miradores'),
      dia('Iglesia San Francisco', 'Calle Sagárnaga', 'Calle de los Paraguas', 'Mercado de las Brujas', 'Valle de la Luna'),
      dia('Salida a Copacabana', 'Paseo en balsa de totora', 'Caminata por Yampupata', 'Isla del Sol', 'Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud'),
      dia('Retorno a Copacabana', 'Basílica de Copacabana', 'Plaza principal', 'Paseo por la playa', 'Retorno a La Paz'),
      dia('Salida a Chacaltaya', 'Parada fotográfica', 'Mirador Chacaltaya', 'Paseo por los alrededores', 'Retorno a La Paz'),
      dia('Salida a Charquini', 'Visita al cementerio', 'Fotografías', 'Laguna Esmeralda', 'Retorno a La Paz'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb006', codigo: 'SB006', linea: 'sb',
    titulo: 'Programa Bolivia SB006',
    resumen: 'Aventura y cultura en 8 días: bicicleta por el Camino de la Muerte, Titicaca, Uyuni y Tiwanaku.',
    dias: 8, noches: 7,
    regiones: ['la-paz', 'potosi'],
    destinos: ['La Paz', 'Copacabana', 'Uyuni', 'Tiwanaku'],
    escena: 'altiplano', temas: ['Ciclismo', 'Salar de Uyuni', 'Tiwanaku'],
    transporte: 'Bus La Paz - Uyuni - La Paz, bote Copacabana - Islas - Copacabana, cruce del Estrecho de Tiquina, balsa de totora, bicicletas doble suspensión, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, La Paz - Copacabana - La Paz, La Paz - Tiwanaku - La Paz',
    hospedaje: '2 noches en La Paz, 2 noches en Uyuni',
    nochesViaje: 'La Paz - Uyuni / Uyuni - La Paz',
    alimentacion: '4 desayunos (menos Día 1, 4 y 7), 6 almuerzos (menos Día 1), 5 cenas (menos Día 3 y 6)',
    servicios: 'Guía en español, ingresos según itinerario',
    itinerario: [
      dia('Transfer IN', 'Half-Day miradores'),
      dia('Salida a La Cumbre', 'Descenso en bicicleta por «El Camino de la Muerte»', 'Disfrute de la piscina', 'Retorno a La Paz'),
      dia('Salida a Copacabana', 'Paseo en balsa de totora', 'Isla del Sol', 'Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud', 'Retorno a La Paz', 'Salida a Uyuni'),
      dia('Cementerio de Trenes', 'Monumento del Dakar', 'Plaza de las Banderas', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer al borde del Salar'),
      dia('Mirador del Volcán Ollagüe', 'Laguna Cañapa', 'Laguna Chiarkota', 'Árbol de Piedra', 'Laguna Colorada'),
      dia('Géiseres Sol de Mañana', 'Aguas termales', 'Desierto Salvador de Dalí', 'Valle de las Rocas', 'Laguna Misteriosa', 'Retorno a La Paz'),
      dia('Salida a Tiwanaku', 'Templo Piramidal Akapana', 'Puerta del Sol', 'Puerta de la Luna', 'Sitio arqueológico', 'Puma Punku', 'Retorno a La Paz'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb007', codigo: 'SB007', linea: 'sb',
    titulo: 'Programa Bolivia SB007',
    resumen: 'La gran vuelta de 15 días: pampas de Rurrenabaque, Tiwanaku, Titicaca, Uyuni, Potosí y Sucre.',
    dias: 15, noches: 14,
    regiones: ['beni', 'la-paz', 'potosi', 'chuquisaca'],
    destinos: ['Rurrenabaque', 'Tiwanaku', 'Copacabana', 'Uyuni', 'Potosí', 'Sucre', 'La Paz'],
    escena: 'pampa', temas: ['Amazonía', 'Salar de Uyuni', 'Ciudades coloniales'],
    transporte: 'Bus La Paz - Rurrenabaque - La Paz, La Paz - Uyuni, Uyuni - Potosí, Potosí - Sucre, Sucre - La Paz, bote Copacabana - Islas - Copacabana, cruce del Estrecho de Tiquina, balsa de totora, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT, La Paz - Tiwanaku - La Paz, La Paz - Copacabana - La Paz',
    hospedaje: '1 noche en La Paz, 3 noches en Uyuni, 2 noches en Sucre, 1 noche en Santa Rosa, 1 noche en Copacabana',
    nochesViaje: 'La Paz - Rurrenabaque / Rurrenabaque - La Paz / La Paz - Uyuni / Sucre - La Paz',
    alimentacion: '8 desayunos (menos Día 1, 2, 7, 10 y 13), 12 almuerzos (menos Día 1), 8 cenas (menos Día 1, 3, 6 y 12)',
    servicios: 'Guía en español, ingresos según itinerario',
    pendiente: 'El catálogo impreso enumera actividades hasta el Día 14 dentro de un itinerario de 15D/14N. Validar el Día 15 con SCATUR.',
    itinerario: [
      dia('Transfer IN', 'Half-Day miradores', 'Noche de viaje a Rurrenabaque'),
      dia('Rurrenabaque', 'Salida a Santa Rosa', 'Navegación por el Río Yacuma', 'Caminatas y paseo nocturno'),
      dia('Caminata por pampas', 'Avistamiento de delfines rosados', 'Natación', 'Retorno a La Paz'),
      dia('Salida a Tiwanaku', 'Templo Piramidal Akapana', 'Puerta del Sol', 'Puerta de la Luna', 'Sitio arqueológico', 'Retorno a La Paz'),
      dia('Salida a Copacabana', 'Paseo en balsa de totora', 'Caminata por Yampupata', 'Isla del Sol', 'Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud'),
      dia('Retorno a Copacabana', 'Basílica de Copacabana', 'Plaza principal', 'Paseo por la playa', 'Retorno a La Paz', 'Salida a Uyuni'),
      dia('Cementerio de Trenes', 'Monumento del Dakar', 'Plaza de las Banderas', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer en el borde del Salar'),
      dia('Mirador del Volcán Ollagüe', 'Laguna Cañapa', 'Desierto de Siloli', 'Árbol de Piedra', 'Laguna Colorada'),
      dia('Géiseres Sol de Mañana', 'Aguas termales', 'Desierto Salvador de Dalí', 'Valle de las Rocas', 'Laguna Misteriosa'),
      dia('Salida a Potosí', 'Casa de la Moneda', 'Plaza principal', 'Catedral Metropolitana', 'Salida a Sucre'),
      dia('Castillo de la Glorieta', 'Casa de la Libertad', 'Plaza principal'),
      dia('Parque Cretácico', 'Museo de Etnografía y Folclore', 'Retorno a La Paz'),
      dia('Plaza Murillo Km 0', 'Mercado de las Brujas', 'Calle de los Paraguas', 'Paseo por teleférico', 'Valle de la Luna'),
      dia('Transfer OUT'),
    ],
  },
  {
    slug: 'sb008', codigo: 'SB008', linea: 'sb',
    titulo: 'Programa Bolivia SB008',
    resumen: 'Desde San Pedro de Atacama por Uyuni hasta La Paz: lagunas, géiseres, Salar y city tour en 4 días.',
    dias: 4, noches: 3,
    regiones: ['potosi', 'la-paz'],
    destinos: ['San Pedro de Atacama', 'Uyuni', 'La Paz'],
    escena: 'lagunas', temas: ['Salar de Uyuni', 'Lagunas de colores'],
    transporte: 'Bus Uyuni - La Paz, transporte interno a los atractivos',
    transportePrivado: 'Transfer IN/OUT',
    hospedaje: '2 noches en Uyuni',
    nochesViaje: 'Uyuni - La Paz',
    alimentacion: '2 desayunos (menos Día 1 y 4), 4 almuerzos, 2 cenas (menos Día 3)',
    servicios: 'Guía en español, ingresos según itinerario',
    pendiente: 'Este programa reemplaza los datos anteriores del sitio (hospedaje en Huayllajara, Puerto Chuvica y Villamar). Confirmar con SCATUR cuál versión es la vigente.',
    itinerario: [
      dia('Concentración en Hito Cajón', 'Géiseres Sol de Mañana', 'Laguna Verde', 'Miradores naturales'),
      dia('Atractivos naturales', 'Árbol de Piedra', 'Lagunas naturales', 'Mirador Volcán Ollagüe'),
      dia('Cementerio de Trenes', 'Monumento del Dakar', 'Plaza de las Banderas', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer en el borde del Salar', 'Salida a La Paz'),
      dia('Plaza Murillo Km 0', 'San Francisco', 'Mercado de las Brujas', 'Calle de los Paraguas', 'Paseo por teleférico', 'Valle de la Luna', 'Transfer OUT'),
    ],
  },
];

// =====================================================================
// LÍNEA NACIONAL — por región
// =====================================================================
const GUIA_INGRESOS = 'Guía en español e ingreso a todos los lugares mencionados';
const GUIA_ESP = 'Guía especializado e ingreso a todos los atractivos mencionados';

const nacionales: Paquete[] = [
  // ------------------------------- LA PAZ -------------------------------
  {
    slug: 'la-paz-full-day', linea: 'nacional',
    titulo: 'La Paz Full Day: Ciudad y Valle de la Luna',
    resumen: 'Plaza Murillo, mercados tradicionales y los paisajes del Valle de la Luna en un solo día.',
    descripcion: 'Fundada en 1548 como «Nuestra Señora de La Paz», es una ciudad con una rica historia que se remonta a tiempos prehispánicos. Su ubicación en un cañón formado por el río Choqueyapu le otorga un paisaje geológico único.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['La Paz', 'Valle de la Luna'],
    escena: 'ciudad', temas: ['Ciudad', 'Cultura'],
    transporte: 'Interno a los atractivos incluidos', alimentacion: '1 almuerzo', servicios: GUIA_INGRESOS,
    itinerario: [fullDay('Plaza Murillo Km 0', 'Palacio de Gobierno', 'Plaza San Francisco', 'Calle Sagárnaga', 'Calle de los Paraguas', 'Mercado de las Brujas', 'Almuerzo', 'Valle de la Luna')],
  },
  {
    slug: 'tiwanaku-full-day', linea: 'nacional',
    titulo: 'Tiwanaku Arqueológico Full Day',
    resumen: 'La capital de una civilización preincaica: templos, monolitos y la Puerta del Sol.',
    descripcion: 'Antigua ciudad cercana al lago Titicaca, centro de una civilización preincaica que floreció entre el 500 y el 1000 d.C. Es mundialmente conocida por su impresionante arquitectura megalítica y sus monumentos líticos andinos.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Tiwanaku', 'Puma Punku'],
    escena: 'arqueologia', temas: ['Arqueología', 'Cultura'],
    transporte: 'Terrestre La Paz – Tiwanaku – La Paz / interno a los atractivos', alimentacion: '1 almuerzo', servicios: GUIA_INGRESOS,
    itinerario: [fullDay('Salida rumbo a Tiwanaku', 'Templo piramidal Akapana', 'Templete semi-subterráneo (cabezas clavas)', 'Templo y observatorio astronómico Kalasasaya', 'Puerta del Sol y perforaciones acústicas', 'Monolito Ponce y Monolito Fraile', 'Puerta de la Luna', 'Almuerzo', 'Sitio arqueológico Puma Punku', 'Paseo por la plaza principal', 'Retorno a La Paz')],
  },
  {
    slug: 'huayna-potosi', linea: 'nacional',
    titulo: 'Huayna Potosí: Glaciar Viejo',
    resumen: 'Trekking de un día hasta el glaciar de una de las montañas más famosas de la Cordillera Real.',
    descripcion: 'Imponente montaña de la Cordillera Real que se eleva a 6.088 metros sobre el nivel del mar. Su nombre en aymara significa «montaña joven»; es mundialmente popular para el montañismo por sus glaciares y su accesibilidad.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Huayna Potosí', 'Cordillera Real'],
    escena: 'altiplano', temas: ['Trekking', 'Glaciar'],
    transporte: 'Terrestre La Paz – Huayna Potosí – La Paz / interno a los atractivos', alimentacion: '1 snack', servicios: 'Guía en español',
    itinerario: [fullDay('Concentración del grupo y salida al Campo Base Huayna Potosí', 'Trekking a la base del Glaciar Viejo', 'Visita al Glaciar Viejo', 'Snack', 'Retorno al Campo Base', 'Retorno a La Paz')],
  },
  {
    slug: 'pico-austria', linea: 'nacional',
    titulo: 'Trekking Pico Austria y Lagunas',
    resumen: 'Una caminata exigente con vistas del Titicaca y de las cumbres nevadas del Condoriri.',
    descripcion: 'Montaña de la Cordillera Real a 5.320 metros sobre el nivel del mar. Es famosa por ofrecer caminatas exigentes con vistas panorámicas del Lago Titicaca y de las cumbres nevadas.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Pico Austria', 'Laguna Juri Khota', 'Laguna Chiarkhota'],
    escena: 'altiplano', temas: ['Trekking', 'Montaña'],
    transporte: 'Terrestre La Paz – Condoriri – La Paz / interno a los atractivos', alimentacion: '1 box lunch', servicios: 'Guía en español',
    itinerario: [fullDay('Concentración del grupo y salida a la Laguna Juri Khota', 'Trekking a la Laguna Congelada', 'Box lunch', 'Salida a la cima del Pico Austria', 'Trekking en descenso al Campo Base', 'Laguna Chiarkhota', 'Retorno a La Paz')],
  },
  {
    slug: 'laguna-juri-khota', linea: 'nacional',
    titulo: 'Laguna Juri Khota: Aventura',
    resumen: 'Una laguna glaciar escondida entre picos nevados, ideal para una primera caminata de altura.',
    descripcion: 'Una joya escondida en la alta montaña para los amantes del trekking. Esta laguna glaciar está rodeada de picos nevados y paisajes vírgenes que permiten observar fauna andina nativa.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Laguna Juri Khota'],
    escena: 'altiplano', temas: ['Trekking', 'Fauna andina'],
    transporte: 'Terrestre La Paz – Condoriri – La Paz / interno a los atractivos', alimentacion: '1 snack', servicios: 'Guía en español',
    itinerario: [fullDay('Concentración del grupo y salida a la Laguna Juri Khota', 'Trekking a la laguna congelada', 'Snack y paseo por los alrededores', 'Retorno a la Laguna Juri Khota', 'Retorno a La Paz')],
  },
  {
    slug: 'macizo-condoriri', linea: 'nacional',
    titulo: 'Macizo Condoriri: Tuni Condoriri',
    resumen: 'Lagunas glaciares y el campo base bajo las «alas» de piedra y nieve del Cóndor.',
    descripcion: 'Macizo montañoso cuyo nombre en aymara significa «cabeza de cóndor», porque sus picos nevados se parecen a las alas extendidas de esta majestuosa ave andina. Ofrece lagunas glaciares y valles profundos.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Laguna Tuni', 'Campo Base Condoriri'],
    escena: 'altiplano', temas: ['Trekking', 'Fauna andina'],
    transporte: 'Terrestre La Paz – Condoriri – La Paz / interno a los atractivos', alimentacion: '1 box lunch', servicios: 'Guía en español',
    itinerario: [fullDay('Concentración del grupo y salida a la Laguna Tuni Condoriri', 'Recorrido por lagunas y trekking al Campo Base Condoriri', 'Observación de fauna andina', 'Box lunch y paseo por los alrededores', 'Retorno a La Paz')],
  },
  {
    slug: 'chacaltaya-charquini', linea: 'nacional',
    titulo: 'Chacaltaya y Charquini: Laguna Esmeralda',
    resumen: 'Subes a más de 5.400 metros y bajas a la Laguna Esmeralda, todo en un día.',
    descripcion: 'Chacaltaya es una montaña emblemática de 5.421 msnm, famosa por haber albergado la pista de esquí más alta del mundo. Hoy combina turismo científico, lagunas como la Laguna Esmeralda e historia andina.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Chacaltaya', 'Charquini', 'Laguna Esmeralda'],
    escena: 'altiplano', temas: ['Montaña', 'Laguna'],
    transporte: 'Terrestre La Paz – Chacaltaya – Charquini – La Paz / interno a los atractivos', alimentacion: '1 box lunch', servicios: 'Guía en español',
    itinerario: [fullDay('Concentración del grupo y salida a Chacaltaya', 'Pista de esquí y Mirador Chacaltaya', 'Box lunch', 'Charquini y recorrido por la Laguna Esmeralda', 'Retorno a La Paz')],
  },
  {
    slug: 'copacabana-express', linea: 'nacional',
    titulo: 'Copacabana e Isla del Sol: Express',
    resumen: 'Balsa de totora, Copacabana y la Isla del Sol en una jornada completa.',
    descripcion: 'Ciudad encantadora a orillas del mítico Lago Titicaca. Es un centro sagrado de peregrinación cultural y religiosa que alberga la Basílica de la Virgen de Copacabana (patrona de Bolivia) y vestigios de la civilización inca.',
    dias: 1, noches: 0, regiones: ['la-paz'], destinos: ['Copacabana', 'Isla del Sol'],
    escena: 'titicaca', temas: ['Lago Titicaca', 'Isla del Sol'],
    transporte: 'Terrestre La Paz - Copacabana - La Paz / bote privado / balsa / cruce de Tiquina', alimentacion: '1 almuerzo', servicios: GUIA_INGRESOS,
    itinerario: [fullDay('Salida a Copacabana, navegación en balsa de totora y visita al Museo de Totora', 'Cruce del estrecho de Tiquina y llegada a Copacabana (almuerzo)', 'Bote privado a la Isla del Sol', 'Escalinatas del Inca, Pilkokaina y Fuente de la Juventud', 'Retorno en bote a Copacabana, paseo por los alrededores y salida a La Paz')],
  },
  {
    slug: 'copacabana-clasico', linea: 'nacional',
    titulo: 'Copacabana Clásico',
    resumen: 'Dos días para vivir el Titicaca sin prisa, con atardecer en la Isla del Sol.',
    descripcion: 'Circuito diseñado para experimentar el misticismo del Titicaca sin prisa. Permite pernoctar en la cuna del imperio inca y presenciar los atardeceres sobre el lago navegable más alto del mundo.',
    dias: 2, noches: 1, regiones: ['la-paz'], destinos: ['Copacabana', 'Isla del Sol'],
    escena: 'titicaca', temas: ['Lago Titicaca', 'Atardecer'],
    transporte: 'Privado La Paz - Copacabana - La Paz / bote / balsa / cruce de Tiquina / interno', hospedaje: '1 noche en Isla del Sol o Copacabana', alimentacion: '1 desayuno, 2 almuerzos, 1 cena', servicios: GUIA_INGRESOS,
    itinerario: [
      dia('Salida a Copacabana', 'Paseo en balsa de totora', 'Cruce de Tiquina', 'Llegada y almuerzo', 'Salida a la Isla del Sol', 'Atardecer', 'Cena y descanso'),
      dia('Desayuno', 'Escalinatas del Inca', 'Pilkokaina', 'Fuente de la Juventud', 'Retorno a Copacabana', 'Almuerzo', 'Paseo por la playa', 'Retorno a La Paz'),
    ],
  },
  {
    slug: 'copacabana-isla-luna', linea: 'nacional',
    titulo: 'Copacabana e Isla de la Luna Completo',
    resumen: 'Tres días por el Titicaca: Isla de la Luna, Isla del Sol y los miradores de Yampupata.',
    descripcion: 'Una experiencia inmersiva en el legado andino del Titicaca. Incluye la visita arqueológica a los templos precolombinos de la Isla de la Luna (Templo de las Vírgenes del Sol) y miradores naturales poco concurridos en comunidades costeras.',
    dias: 3, noches: 2, regiones: ['la-paz'], destinos: ['Copacabana', 'Isla de la Luna', 'Isla del Sol', 'Yampupata'],
    escena: 'titicaca', temas: ['Lago Titicaca', 'Islas'],
    transporte: 'Terrestre La Paz – Copacabana – La Paz / bote / balsa / cruce de Tiquina / interno', hospedaje: '1 noche en Copacabana, 1 noche en la Isla del Sol', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas', servicios: GUIA_INGRESOS,
    opcionales: 'Caminata Baño del Inca (1 h 15 min) / ascenso al Cerro Calvario (1 h)',
    itinerario: [
      dia('Salida a Copacabana', 'Navegación en balsa de totora', 'Museo de Totora', 'Cruce de Tiquina', 'Basílica de Copacabana y plaza principal', 'Cena y descanso'),
      dia('Desayuno', 'Navegación a la Isla de la Luna y caminata al Templo de las Vírgenes del Sol', 'Navegación a la Isla del Sol', 'Fuente de la Juventud', 'Cena y descanso'),
      dia('Desayuno', 'Salida a Yampupata', 'Playa de Sicuani', 'Mirador Sampaya', 'Retorno a La Paz'),
    ],
  },

  // --------------------------- COCHABAMBA -------------------------------
  {
    slug: 'toro-toro', linea: 'nacional',
    titulo: 'Parque Nacional Toro Toro',
    resumen: 'Huellas de dinosaurios, cañones profundos y la caverna de Umajalanta, desde Cochabamba.',
    descripcion: 'Un viaje al pasado geológico y a la era prehistórica. Es famoso por sus huellas de dinosaurios perfectamente conservadas, cañones profundos, formaciones rocosas y cuevas misteriosas como la caverna de Umajalanta.',
    dias: 3, noches: 2, regiones: ['cochabamba'], destinos: ['Toro Toro', 'Cochabamba'],
    escena: 'roca', temas: ['Dinosaurios', 'Cañones', 'Cavernas'],
    transporte: 'Terrestre Cochabamba – Toro Toro – Cochabamba / interno a los atractivos', hospedaje: '2 noches incluidas', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas', servicios: GUIA_ESP,
    opcionales: 'Rapel (costo adicional de Bs 50)',
    itinerario: [
      dia('Salida al Parque Nacional Toro Toro', 'Cascadas', 'Pinturas rupestres', 'Cena y descanso'),
      dia('Desayuno', 'Ciudad de Itas', 'Cavernas de Umajalanta', 'Cena, noche libre y descanso'),
      dia('Desayuno', 'Caminata y visita al cañón de El Vergel', 'Retorno a Cochabamba'),
    ],
  },
  {
    slug: 'villa-tunari', linea: 'nacional',
    titulo: 'Villa Tunari: Aventura en el Chapare',
    resumen: 'Selva, pozas naturales, parques de fauna y deportes de aventura en la «Perla del Chapare».',
    descripcion: 'Conocida como la «Perla del Chapare», es un destino tropical en el corazón de Bolivia que combina selva exuberante, ríos caudalosos, rica biodiversidad y deportes de aventura.',
    dias: 3, noches: 2, regiones: ['cochabamba'], destinos: ['Villa Tunari', 'Parque Machía', 'Chapare'],
    escena: 'selva', temas: ['Selva', 'Aventura'],
    transporte: 'Terrestre Cochabamba – Villa Tunari – Cochabamba / interno a los atractivos de la selva', hospedaje: '2 noches incluidas', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas', servicios: 'Guía especializado e ingreso a todos los atractivos turísticos descritos',
    opcionales: 'Canopy, rapel, canotaje, bicicletas sobre cable y natación en piscinas naturales',
    itinerario: [
      dia('Salida al Chapare', 'Pozas naturales', 'Cascada Velo de la Novia', 'Baño de las Ñustas', 'Laguna Paraíso', 'Llegada a Villa Tunari, cena y descanso'),
      dia('Desayuno', 'Parque Machía: trekking con observación de flora y fauna tropical', 'Salida nocturna al Parque Resort El Din Kong', 'Cena y descanso'),
      dia('Desayuno', 'Parque La Hormiga (flora y fauna amazónica)', 'Parque Las Pozas del Jochi', 'Actividades opcionales', 'Retorno a Cochabamba'),
    ],
  },

  // ---------------------------- SANTA CRUZ ------------------------------
  {
    slug: 'guembe-city-tour', linea: 'nacional',
    titulo: 'Biocentro Güembé y City Tour Clásico',
    resumen: 'Santa Cruz de la Sierra y un paraíso ecológico con mariposario y lagunas a 15 minutos de la ciudad.',
    descripcion: 'Un paraíso ecológico de conservación y turismo sostenible a solo 15 minutos de Santa Cruz de la Sierra. Permite el contacto directo con la biodiversidad boliviana, mariposarios y lagunas.',
    dias: 1, noches: 0, regiones: ['santa-cruz'], destinos: ['Santa Cruz de la Sierra', 'Biocentro Güembé', 'Urubó'],
    escena: 'selva', temas: ['Ecoturismo', 'Ciudad'],
    transporte: 'Interno y traslados privados a todos los atractivos del circuito', alimentacion: '1 almuerzo', servicios: 'Guía especializado e ingreso a todos los lugares mencionados',
    notas: 'El itinerario está sujeto a cambios según la disponibilidad de fechas y horarios.',
    itinerario: [fullDay('Recorrido por las principales avenidas de Santa Cruz con avistamiento de monumentos', 'Plaza principal, Casa de la Cultura y Museo de Historia Regional', 'La Recoba y recorrido por la zona residencial de Urubó (arte, campo y barrio residencial)', 'Tarde en el Biocentro Güembé: senderos ecológicos, miradores, piscinas naturales, mariposario, flora y fauna')],
  },
  {
    slug: 'la-rinconada-city-tour', linea: 'nacional',
    titulo: 'Ecoparque La Rinconada y City Tour',
    resumen: 'Ciudad e inmersión amazónica entre lagunas, cascadas y las hojas de Victoria Regia.',
    descripcion: 'Un ecoparque diseñado para sumergirse en la naturaleza amazónica, con lagunas, cascadas y las hojas de agua dulce (Victoria Regia) más grandes del mundo.',
    dias: 1, noches: 0, regiones: ['santa-cruz'], destinos: ['Santa Cruz de la Sierra', 'La Rinconada', 'Urubó'],
    escena: 'selva', temas: ['Ecoturismo', 'Ciudad'],
    transporte: 'Interno y traslados turísticos incluidos', alimentacion: '1 almuerzo', servicios: 'Guía especializado e ingreso a todos los atractivos descritos',
    notas: 'Itinerario sujeto a cambios por disponibilidad de fechas y horarios de operación del parque.',
    itinerario: [fullDay('Circuito urbano por avenidas principales, monumentos históricos y plaza principal', 'Casa de la Cultura, Museo de Historia Regional y La Recoba', 'Recorrido por el Urubó (arte, campo y zona residencial)', 'Ecoparque La Rinconada: senderismo autoguiado, miradores, piscinas naturales, flora amazónica y fauna')],
  },
  {
    slug: 'samaipata', linea: 'nacional',
    titulo: 'Samaipata Místico e Histórico',
    resumen: 'El Fuerte, una colosal roca esculpida prehispánica, y un pueblo colonial de valles orientales.',
    descripcion: 'Un pueblo encantador de valles orientales, con calles empedradas y arquitectura colonial. Destaca «El Fuerte», una colosal roca esculpida prehispánica con vistas panorámicas e historia mística.',
    dias: 1, noches: 0, regiones: ['santa-cruz'], destinos: ['Samaipata', 'El Fuerte', 'Las Cuevas'],
    escena: 'roca', temas: ['Arqueología', 'Pueblo colonial'],
    transporte: 'Interno y traslados de larga distancia incluidos', alimentacion: '1 almuerzo, 1 snack', servicios: GUIA_ESP,
    itinerario: [fullDay('Salida con rumbo al pueblo colonial de Samaipata', 'Ascenso guiado a El Fuerte de Samaipata y almuerzo', 'Museo Arqueológico del pueblo', 'Caídas de Agua de las Cuevas', 'Retorno a Santa Cruz')],
  },
  {
    slug: 'chochis-express', linea: 'nacional',
    titulo: 'Chochís, Aguas Calientes y San José (Express)',
    resumen: 'Chiquitania en dos días: misiones, el Santuario de Chochís y aguas termales naturales.',
    descripcion: 'Destino de la Chiquitania cruceña, con impactantes formaciones de arenisca roja como el Cerro Turubó, el Santuario Mariano de Chochís, ríos de aguas termales y serranías tropicales.',
    dias: 2, noches: 1, regiones: ['santa-cruz'], destinos: ['San José de Chiquitos', 'Chochís', 'Roboré', 'Aguas Calientes'],
    escena: 'roca', temas: ['Chiquitania', 'Aguas termales'],
    transporte: 'Interno a los atractivos de la Chiquitania', hospedaje: '1 noche en la región (Roboré o San José)', alimentacion: '1 desayuno, 1 almuerzo, 1 cena', servicios: 'Guía en español e ingreso a todos los lugares de visita descritos',
    itinerario: [
      dia('Salida a San José de Chiquitos', 'Museo e Iglesia Misional', 'Almuerzo', 'Chochís: Santuario Mariano (Cerro Turubó)', 'Salida a Roboré, cena y descanso'),
      dia('Desayuno', 'Ríos de aguas termales (Aguas Calientes)', 'Almuerzo en la zona', 'Retorno a Santa Cruz'),
    ],
  },
  {
    slug: 'refugio-los-volcanes', linea: 'nacional',
    titulo: 'Refugio Los Volcanes (Parque Amboró)',
    resumen: 'Acantilados de arenisca roja y bosque tropical en el borde del Parque Nacional Amboró.',
    descripcion: 'Un paraíso natural escondido entre espectaculares acantilados de arenisca roja y bosques tropicales exuberantes. Ofrece un contacto íntimo con la naturaleza en una de las reservas de biodiversidad más importantes.',
    dias: 2, noches: 1, regiones: ['santa-cruz'], destinos: ['Refugio Los Volcanes', 'La Higuera', 'Parque Amboró'],
    escena: 'roca', temas: ['Naturaleza', 'Historia'],
    transporte: 'Interno a los atractivos incluidos', hospedaje: '1 noche en cabañas o albergue del refugio', alimentacion: '1 desayuno, 2 almuerzos, 1 cena, 1 snack', servicios: 'Guía local e ingreso a todos los lugares mencionados',
    itinerario: [
      dia('Salida a la comunidad de La Higuera', 'Snack de bienvenida', 'Excursión a la Quebrada del Churo', 'Almuerzo campestre', 'Caminata por los alrededores coloniales', 'Cena y descanso'),
      dia('Desayuno', 'Paseo guiado por la Lavandería del Che Guevara', 'Almuerzo', 'Aeropuerto histórico y centro artesanal local', 'Retorno a Santa Cruz'),
    ],
  },
  {
    slug: 'circuito-robore', linea: 'nacional',
    titulo: 'Circuito Roboré, Chochís, Santiago y Aguas Calientes',
    resumen: 'Valle de Tucabaca, termas y pueblos misionales del sudeste chiquitano en tres días.',
    descripcion: 'Una ruta extendida de aventura y cultura misional por el Valle de Tucabaca, las aguas medicinales del Biotermal Resort en Aguas Calientes y los pueblos misionales de la Chiquitania.',
    dias: 3, noches: 2, regiones: ['santa-cruz'], destinos: ['San José de Chiquitos', 'Roboré', 'Santiago de Chiquitos', 'Chochís'],
    escena: 'roca', temas: ['Chiquitania', 'Aguas termales', 'Cultura misional'],
    transporte: 'Interno a todos los atractivos descritos en el circuito', hospedaje: '2 noches en Roboré', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas, 1 snack', servicios: 'Guía especializado e ingresos incluidos',
    itinerario: [
      dia('Salida a San José de Chiquitos: Museo e Iglesia Misional', 'Almuerzo', 'Parque Histórico Santa Cruz La Vieja y mirador arqueológico', 'Traslado nocturno a Roboré, cena y descanso'),
      dia('Desayuno', 'Santiago de Chiquitos: Iglesia Misional', 'Caminata panorámica al Valle de Tucabaca', 'Termas en el Biotermal Resort (aguas calientes)', 'Cena y descanso en Roboré'),
      dia('Desayuno', 'Chochís: Santuario Mariano al pie de las torres de piedra', 'Almuerzo grupal', 'Retorno a Santa Cruz'),
    ],
  },
  {
    slug: 'misiones-jesuiticas', linea: 'nacional',
    titulo: 'Misiones Jesuíticas de Chiquitos',
    resumen: 'Iglesias barroco-mestizas Patrimonio UNESCO y música barroca en un circuito completo.',
    descripcion: 'Iglesias coloniales barroco-mestizas que forman parte del legado jesuita en Bolivia. Declaradas Patrimonio de la Humanidad por la UNESCO, son un testimonio vivo de la historia, la música barroca y la cultura chiquitana.',
    dias: 3, noches: 2, regiones: ['santa-cruz'], destinos: ['San Javier', 'San Ignacio de Velasco', 'Santa Ana', 'San Rafael', 'Concepción'],
    escena: 'misiones', temas: ['Patrimonio UNESCO', 'Cultura'],
    transporte: 'Interno especializado para los caminos de las misiones', hospedaje: '2 noches en San Ignacio de Velasco', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas, 1 snack', servicios: 'Guía especializado certificado e ingresos a todas las misiones',
    itinerario: [
      dia('Salida a San Javier', 'Iglesia Misional Jesuítica de San Javier', 'Almuerzo regional', 'Museo Sacro', 'Viaje a San Ignacio de Velasco, cena y descanso'),
      dia('Desayuno', 'Santa Ana de Velasco y San Rafael: iglesias misionales Patrimonio UNESCO', 'Retorno a San Ignacio, cena y descanso'),
      dia('Desayuno', 'Concepción: Iglesia Misional y Museo Misional', 'Taller artesanal de tallado de madera y represa local', 'Almuerzo', 'Retorno a Santa Cruz'),
    ],
  },

  // -------------------------------- BENI --------------------------------
  {
    slug: 'madidi', linea: 'nacional',
    titulo: 'Parque Nacional Madidi Profundo',
    resumen: 'Tres días en uno de los santuarios de biodiversidad más importantes del mundo.',
    descripcion: 'Uno de los santuarios de biodiversidad más importantes del mundo, con selva amazónica, ríos serpenteantes y senderos de exuberante flora y fauna.',
    dias: 3, noches: 2, regiones: ['beni'], destinos: ['Rurrenabaque', 'Madidi', 'Río Tuichi'],
    escena: 'selva', temas: ['Amazonía', 'Selva', 'Fauna'],
    transporte: 'Traslado fluvial y terrestre interno a todos los atractivos', hospedaje: '2 noches en albergue de la selva (lodge ecoturístico)', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas', servicios: 'Guía especializado bilingüe y servicios descritos',
    noIncluye: ['Entrada al Parque Nacional Madidi (se paga en destino)'],
    itinerario: [
      dia('Concentración y resguardo de equipaje', 'Salida al PN y ANMI Madidi', 'Navegación por el río Tuichi con observación de vida silvestre', 'Tour fotográfico y retorno al campamento', 'Ceremonia opcional de la Pachamama', 'Paseo nocturno'),
      dia('Desayuno', 'Exploración guiada por la selva con taller de plantas medicinales', 'Observación de fauna', 'Artesanías con semillas y palmas locales', 'Cena y paseo nocturno en canoa por el arroyo'),
      dia('Amanecer', 'Desayuno', 'Trekking por el segundo sendero biológico', 'Almuerzo', 'Salida a Rurrenabaque y entrega de equipaje en la oficina'),
    ],
  },
  {
    slug: 'pampas-rurrenabaque', linea: 'nacional',
    titulo: 'Pampas de Rurrenabaque: Río Yacuma',
    resumen: 'Caimanes, aves y delfines rosados en paseos en bote por humedales y sabanas.',
    descripcion: 'Ecosistema único de humedales y sabanas, ideal para la observación cercana y constante de vida silvestre mediante paseos en bote por ríos y lagunas.',
    dias: 3, noches: 2, regiones: ['beni'], destinos: ['Rurrenabaque', 'Santa Rosa de Yacuma', 'Río Yacuma'],
    escena: 'pampa', temas: ['Pampa', 'Fauna', 'Navegación'],
    transporte: 'Transporte interno combinado (vagoneta terrestre y bote a motor)', hospedaje: '2 noches en cabañas ecológicas del parque', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas', servicios: 'Guía especializado e ingresos logísticos internos',
    noIncluye: ['Ticket de ingreso a la Reserva Municipal de Santa Rosa'],
    itinerario: [
      dia('Salida terrestre a Santa Rosa con observación de flora y fauna', 'Navegación en bote motorizado por el Río Yacuma', 'Caminata fotográfica para la puesta del sol', 'Cena y paseo nocturno en bote para avistar caimanes y fauna'),
      dia('Desayuno', 'Caminata guiada por las pampas y recorrido por lagunas de humedal', 'Almuerzo', 'Paseo en bote a motor', 'Cena e intercambio cultural con la comunidad'),
      dia('Amanecer en bote sin motor (silencioso) para avistar aves', 'Desayuno', 'Pesca deportiva tradicional', 'Retorno terrestre a Rurrenabaque'),
    ],
  },

  // ------------------------------- POTOSÍ -------------------------------
  {
    slug: 'uyuni-express', linea: 'nacional',
    titulo: 'Salar de Uyuni Express: Salar e Incahuasi',
    resumen: 'El salar más grande del mundo en un día, con atardecer y brindis en el borde del Salar.',
    descripcion: 'El salar más grande del mundo: un paisaje blanco infinito de sal y formaciones prehistóricas que se transforma en un espejo gigante en la época de lluvias.',
    dias: 1, noches: 0, regiones: ['potosi'], destinos: ['Uyuni', 'Colchani', 'Isla Incahuasi'],
    escena: 'salar', temas: ['Salar de Uyuni', 'Fotografía'],
    transporte: 'Vehículo 4x4 interno para los atractivos del salar', alimentacion: '1 almuerzo',
    noIncluye: ['Ticket de ingreso a la Isla Incahuasi (nacional Bs 15 / extranjero Bs 30)'],
    itinerario: [fullDay('Cementerio de Trenes', 'Colchani: talleres de artesanías de sal', 'Montones de Sal y Ojos del Salar', 'Monumento del Dakar y Plaza de las Banderas', 'Almuerzo en el antiguo Hotel de Sal Playa Blanca (museo)', 'Isla Incahuasi: senderismo entre cactus gigantes', 'Atardecer con brindis en el borde del salar y retorno a la ciudad')],
  },
  {
    slug: 'uyuni-pulacayo-tomave', linea: 'nacional',
    titulo: 'Salar de Uyuni e Historia: Pulacayo y Tomave',
    resumen: 'Salar, historia minera, el tren asaltado por Butch Cassidy y aguas termales en dos días.',
    descripcion: 'Combina los paisajes desérticos de sal con la historia minera de la región, iglesias coloniales y aguas termales medicinales.',
    dias: 2, noches: 1, regiones: ['potosi'], destinos: ['Uyuni', 'Pulacayo', 'Tomave', 'Colchani'],
    escena: 'salar', temas: ['Salar de Uyuni', 'Historia minera', 'Aguas termales'],
    transporte: 'Vehículo 4x4 todo terreno para el circuito', hospedaje: '1 noche en Colchani', alimentacion: '1 desayuno, 2 almuerzos, 1 cena', servicios: 'Guía especializado',
    noIncluye: ['Ingreso a Isla Incahuasi (nacional Bs 15 / extranjero Bs 30)', 'Ingreso a aguas termales (general Bs 10)'],
    itinerario: [
      dia('Cementerio de Trenes', 'Colchani', 'Montones de Sal', 'Ojos del Salar', 'Plaza de las Banderas y almuerzo', 'Escalera al Cielo', 'Isla Incahuasi', 'Atardecer en el salar, cena y descanso'),
      dia('Desayuno', 'Pulacayo: Casa de Aniceto Arce y tren histórico asaltado por Butch Cassidy', 'Almuerzo', 'Iglesia colonial de Tomave', 'Aguas termales y vistas de la Cordillera de los Frailes', 'Retorno a Uyuni'),
    ],
  },
  {
    slug: 'lagunas-de-colores', linea: 'nacional',
    titulo: 'Circuito Lagunas de Colores y Reserva Avaroa',
    resumen: 'Tres días de alta montaña: géiseres, lagunas con flamencos y aguas termales al pie de volcanes.',
    descripcion: 'Aventura de alta montaña por desiertos de arena con extrañas formaciones rocosas, géiseres activos, lagunas habitadas por flamencos y aguas termales al pie de volcanes.',
    dias: 3, noches: 2, regiones: ['potosi'], destinos: ['Salar de Uyuni', 'Reserva Eduardo Avaroa', 'Laguna Verde'],
    escena: 'lagunas', temas: ['Lagunas de colores', 'Géiseres', 'Flamencos'],
    transporte: 'Vehículo 4x4 adaptado para desierto y alta montaña', hospedaje: '1 noche en Villa Candelaria, 1 noche en Huayllajara', alimentacion: '2 desayunos, 3 almuerzos, 2 cenas', servicios: 'Guía especializado y kit de primeros auxilios',
    noIncluye: ['Ingreso a Isla Incahuasi (nacional Bs 15 / extranjero Bs 30)', 'Ingreso a la Reserva Eduardo Avaroa (nacional Bs 30 / extranjero Bs 150)', 'Ingreso a aguas termales (general Bs 10)'],
    itinerario: [
      dia('Salida a Colchani', 'Monumento del Dakar', 'Escalera al Cielo', 'Recorrido por la Isla Incahuasi', 'Almuerzo en ruta', 'Cena y descanso en el hotel de sal'),
      dia('Desayuno', 'Mirador del Volcán Ollagüe (activo)', 'Lagunas Chiarkota, Cañapa y Hedionda', 'Desierto de Siloli y Árbol de Piedra', 'Cena y descanso'),
      dia('Salida de madrugada a los Géiseres Sol de Mañana', 'Baño en aguas termales', 'Desierto Salvador Dalí', 'Laguna Verde y Laguna Blanca', 'Almuerzo en ruta', 'Valle de las Rocas', 'San Cristóbal y retorno final'),
    ],
  },
  {
    slug: 'gran-lipez', linea: 'nacional',
    titulo: 'Expedición Gran Lípez y Ciudad de Roma',
    resumen: 'La ruta de lagunas de colores ampliada a cuatro días por el Altiplano profundo.',
    dias: 4, noches: 3, regiones: ['potosi'], destinos: ['Gran Lípez', 'Ciudad de Roma', 'Ciudad del Encanto'],
    escena: 'lagunas', temas: ['Altiplano', 'Expedición'],
    hospedaje: '1 noche en Villa Candelaria, 1 noche en Huayllajara, 1 noche en Guadalupe', alimentacion: '3 desayunos, 4 almuerzos, 3 cenas',
    noIncluye: ['Guía local obligatorio para la caminata en la Ciudad de Roma (Bs 300 por grupo)'],
    pendiente: 'El catálogo solo resume este circuito: suma una cuarta jornada al itinerario de 3 días. Faltan transporte y servicios incluidos.',
    itinerario: [
      dia('Días 1 a 3: mismo recorrido que el «Circuito Lagunas de Colores y Reserva Avaroa»'),
      dia('Mirador de la Ciudad de Roma', 'Palacio Quemado', 'Ciudad del Encanto', 'Formaciones místicas del Altiplano profundo'),
    ],
  },

  // ------------------------------- TARIJA -------------------------------
  {
    slug: 'tarija-1', linea: 'nacional',
    titulo: 'Tarija I: Bodegas Industriales',
    resumen: 'Cata de vinos y singani de altura en las bodegas más reconocidas del valle.',
    descripcion: 'Conocida como la «Andalucía boliviana», Tarija cautiva con su encanto colonial, sus viñedos de altura y su ambiente relajado. Es la principal región vitivinícola del país, famosa por sus vinos y por el singani, un aguardiente de uva.',
    dias: 1, noches: 0, regiones: ['tarija'], destinos: ['Tarija', 'Valle de la Concepción', 'Santa Ana La Vieja'],
    escena: 'vinedo', temas: ['Vino', 'Singani', 'Gastronomía'],
    transporte: 'Terrestre interno a todos los atractivos', alimentacion: '1 almuerzo', servicios: 'Guía especializado, ingresos y degustación/cata de vinos y singanis descritos',
    itinerario: [fullDay('Concentración del grupo', 'Bodega «Kohlberg» y recorrido por su planta industrial', 'Santa Ana La Vieja: cata de vinos y capilla familiar', 'Almuerzo regional', 'Destilería «Casa Real» con degustación del tradicional chuflay', 'Bodega «Kuhlmann»: cava privada y cóctel de temporada', 'Retorno a Tarija')],
  },
  {
    slug: 'tarija-2', linea: 'nacional',
    titulo: 'Tarija II: Campiña, Caballos y Tradición',
    resumen: 'Finca familiar, paseo a caballo y el pueblo de San Lorenzo, cuna de los libertadores.',
    descripcion: 'Una inmersión en la vida rural y colonial chapaca. Combina la belleza de las fincas de la campiña de Barrancos con el valor histórico de San Lorenzo, cuna de los libertadores de la región.',
    dias: 1, noches: 0, regiones: ['tarija'], destinos: ['Barrancos', 'San Lorenzo'],
    escena: 'vinedo', temas: ['Campiña', 'Paseo a caballo', 'Historia'],
    transporte: 'Terrestre interno a todos los atractivos', alimentacion: '1 almuerzo', servicios: 'Guía especializado, ingresos, paseo a caballo y degustación/cata de vinos',
    notas: 'La Fiesta de San Roque es una celebración tarijeña declarada Patrimonio Cultural Inmaterial de la Humanidad por la UNESCO (diciembre de 2021).',
    itinerario: [fullDay('Salida a Barrancos', 'Finca familiar, caballerizas y paseo a caballo', 'Almuerzo campestre', 'Mirador natural', 'San Lorenzo: plaza principal y Casa/Museo de los Libertadores', 'Bodega artesanal «Vinacopio Patero»', 'Plaza de las Pascuas y Puente El Zapateo', 'Retorno a Tarija')],
  },
  {
    slug: 'tarija-3', linea: 'nacional',
    titulo: 'Tarija III: Tradición Chapaca y Naturaleza',
    resumen: 'Represa de San Jacinto, cangrejitos, guitarreada chapaca y cascadas en la Reserva de Sama.',
    descripcion: 'Un recorrido que une los paisajes de la Represa de San Jacinto con la gastronomía típica de los valles tarijeños, folclore en vivo y una caminata hacia las cascadas de la Reserva de Sama.',
    dias: 1, noches: 0, regiones: ['tarija'], destinos: ['San Jacinto', 'Tomatitas', 'San Lorenzo', 'Reserva de Sama'],
    escena: 'vinedo', temas: ['Gastronomía', 'Folclore', 'Naturaleza'],
    transporte: 'Terrestre interno a todos los atractivos', alimentacion: '1 almuerzo (incluye degustación de cangrejitos y masitas)', servicios: 'Guía especializado, ingresos, cata de vinos y música en vivo (guitarreada)',
    itinerario: [fullDay('Represa de San Jacinto', 'Tomatitas: degustación de cangrejitos tradicionales', 'San Lorenzo: plaza principal y masitas típicas', 'Casa/Museo de Moto Méndez', 'Bodega «Vinacopio Patero»: cata de vinos pateros y guitarreada chapaca', 'Plaza de las Pascuas y Puente El Zapateo', 'Almuerzo regional', 'Reserva de Sama: caminata a las cascadas (Chorros)', 'Retorno a Tarija')],
  },
  {
    slug: 'tarija-combo-1', linea: 'nacional',
    titulo: 'Tarija Combo I (Tarija I + II)',
    resumen: 'La experiencia completa: bodegas industriales un día y campiña con caballos al siguiente.',
    descripcion: 'Para quienes buscan la experiencia completa de Tarija. Une la ruta industrial del vino y el singani de altura del primer día con la tradición de las fincas, los paseos a caballo y la historia colonial del segundo.',
    dias: 2, noches: 1, regiones: ['tarija'], destinos: ['Tarija', 'Barrancos', 'San Lorenzo'],
    escena: 'vinedo', temas: ['Vino', 'Campiña'],
    transporte: 'Terrestre interno para ambos días', hospedaje: '1 noche incluida en Tarija', alimentacion: '1 desayuno, 2 almuerzos', servicios: 'Guía especializado, ingresos y catas/actividades programadas',
    itinerario: [
      dia('Itinerario completo de «Tarija I»: bodegas Kohlberg, Casa Real y Kuhlmann, almuerzo y degustaciones', 'Retorno al hotel y descanso'),
      dia('Desayuno', 'Itinerario completo de «Tarija II»: finca en Barrancos, paseo a caballo, almuerzo, mirador, San Lorenzo, Casa de los Libertadores y bodega Vinacopio', 'Retorno a Tarija'),
    ],
  },
  {
    slug: 'tarija-combo-2', linea: 'nacional',
    titulo: 'Tarija Combo II (Tarija I + III)',
    resumen: 'Cavas y destilerías un día; represa, folclore en vivo y senderismo al siguiente.',
    descripcion: 'La máxima combinación de enoturismo, cultura y ecología. El primer día cubre las principales cavas y destilerías del valle; el segundo se enfoca en la represa, la música folclórica en vivo, la gastronomía tradicional y el senderismo de montaña.',
    dias: 2, noches: 1, regiones: ['tarija'], destinos: ['Tarija', 'San Jacinto', 'Tomatitas', 'Reserva de Sama'],
    escena: 'vinedo', temas: ['Vino', 'Folclore', 'Senderismo'],
    transporte: 'Terrestre interno para ambos días', hospedaje: '1 noche incluida en Tarija', alimentacion: '1 desayuno, 2 almuerzos', servicios: 'Guía especializado, ingresos, catas, guitarreada y degustación de productos lácteos y derivados',
    itinerario: [
      dia('Itinerario completo de «Tarija I»: bodegas Kohlberg, Casa Real y Kuhlmann, almuerzo y degustaciones', 'Retorno al hotel y descanso'),
      dia('Desayuno', 'Itinerario completo de «Tarija III»: Represa San Jacinto, cangrejitos en Tomatitas, San Lorenzo, Casa de Moto Méndez, almuerzo con guitarreada chapaca y caminata en la Reserva de Sama', 'Retorno a Tarija'),
    ],
  },
];

// ---------- Catálogo completo (SB primero) ----------
export const paquetes: Paquete[] = [...sb, ...nacionales];
