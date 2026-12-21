// =====================================================================
// lugaresMascota.ts — Lo que dice Scaturito de cada lugar (TODO editable aquí)
//
// Cuando el cliente pasa el mouse sobre un paquete (en /paquetes o en los destinos
// frecuentes de inicio), Scaturito elige AL AZAR uno de los lugares del paquete que
// tenga datos aquí y dice una de sus frases. Si ningún lugar del paquete está en
// la lista, usa la frase de su región (más abajo).
//
// CÓMO AGREGAR UN LUGAR: escribe el nombre EXACTAMENTE como aparece en `destinos`
// de data/paquetes.ts y una o más frases cortas (una frase = un mensaje).
// Conviene que sean datos verificados. Frases de más de ~110 caracteres se leen mal.
// =====================================================================
import type { RegionId } from '@/data/paquetes';

export const lugares: Record<string, string[]> = {
  'La Paz': [
    'La Paz es la sede de gobierno más alta del mundo: ¡respira hondo y camina despacio! 🏔️',
    'Mi Teleférico, en La Paz, es una de las redes de transporte por cable más largas del mundo.',
  ],
  Copacabana: [
    'Copacabana está a orillas del Titicaca, el lago navegable más alto del mundo.',
    'En Copacabana vive la Virgen morena, patrona de Bolivia. ¡Su santuario es precioso!',
  ],
  'Isla del Sol': ['Según la tradición inca, el sol nació en la Isla del Sol. ☀️'],
  'Isla de la Luna': ['La Isla de la Luna guarda las ruinas de un templo dedicado a las Vírgenes del Sol.'],
  Tiwanaku: [
    'Tiwanaku es Patrimonio de la UNESCO y existió siglos antes que los incas.',
    'La Puerta del Sol de Tiwanaku sigue guardando secretos. ¿Vamos a verla?',
  ],
  'Puma Punku': ['En Puma Punku hay bloques de piedra tallados con una precisión sorprendente.'],
  Chacaltaya: ['Chacaltaya fue una pista de esquí glaciar; hoy es un mirador a más de 5.300 m. 🥶'],
  'Huayna Potosí': ['El Huayna Potosí supera los 6.000 metros: ¡un reto para montañistas!'],
  'Cordillera Real': ['La Cordillera Real reúne varios picos de más de 6.000 metros.'],
  'Campo Base Condoriri': ['El macizo Condoriri recibe su nombre porque parece un cóndor con las alas abiertas.'],
  Uyuni: [
    'El Salar de Uyuni es el desierto de sal más grande del mundo, con más de 10.000 km². ✨',
    'En época de lluvias, Uyuni se convierte en un espejo gigante. ¡Parece que caminas sobre el cielo!',
  ],
  'Salar de Uyuni': ['El Salar de Uyuni es el desierto de sal más grande del mundo, con más de 10.000 km². ✨'],
  'Isla Incahuasi': ['Incahuasi es una isla de cactus gigantes en medio del salar. ¡Una postal!'],
  Colchani: ['En Colchani, la puerta del salar, aún se extrae y se procesa sal de forma artesanal.'],
  'Laguna Verde': ['La Laguna Verde cambia de tono por sus minerales, a los pies del volcán Licancabur.'],
  'Reserva Eduardo Avaroa': ['La Reserva Eduardo Avaroa es hogar de flamencos y de paisajes que parecen de otro planeta. 🦩'],
  Potosí: ['Potosí fue una de las ciudades más ricas del mundo gracias al Cerro Rico. Hoy es Patrimonio de la UNESCO.'],
  Sucre: ['Sucre, la Ciudad Blanca, es la capital constitucional de Bolivia y Patrimonio de la UNESCO.'],
  'San Pedro de Atacama': ['San Pedro de Atacama tiene uno de los cielos más limpios para mirar estrellas. 🌌'],
  Rurrenabaque: ['Desde Rurrenabaque se entra al Madidi, uno de los parques más biodiversos del planeta. 🐒'],
  Madidi: ['El Madidi alberga una de las mayores variedades de aves y mamíferos del mundo.'],
  'Toro Toro': ['En Toro Toro puedes ver huellas de dinosaurios y cañones impresionantes. 🦕'],
  Cochabamba: ['En Cochabamba está el Cristo de la Concordia, más alto que el de Río de Janeiro.'],
  'Villa Tunari': ['Villa Tunari es la puerta al Chapare, la selva tropical de Cochabamba.'],
  'Santa Cruz de la Sierra': ['Santa Cruz de la Sierra es la ciudad más poblada de Bolivia.'],
  Samaipata: ['El Fuerte de Samaipata es Patrimonio de la UNESCO desde 1998.'],
  'Parque Amboró': ['En Amboró se encuentran la Amazonía, el Chaco y los Andes: ¡biodiversidad pura!'],
  'San José de Chiquitos': ['Las Misiones Jesuíticas de la Chiquitania son Patrimonio de la UNESCO.'],
  'San Javier': ['San Javier fue la primera misión jesuítica de la Chiquitania.'],
  Tarija: ['Tarija es el corazón del vino y el singani de altura de Bolivia. 🍷'],
  'Valle de la Concepción': ['En el Valle de la Concepción se hacen vinos de altura entre los más altos del mundo. 🍇'],
};

/** Si ningún lugar del paquete tiene frases arriba, se usa la de su región. */
export const regiones: Record<RegionId, string[]> = {
  'la-paz': ['La Paz tiene lago, nevados, ruinas y ciudad. ¡Todo en un solo departamento!'],
  cochabamba: ['Cochabamba es famosa por su clima agradable y su gastronomía. 😋'],
  'santa-cruz': ['Santa Cruz une ciudad, misiones jesuíticas y naturaleza tropical.'],
  beni: ['El Beni es llanura, ríos y fauna: ideal para quien ama la naturaleza.'],
  potosi: ['Potosí mezcla historia colonial, minería y paisajes de altura impresionantes.'],
  chuquisaca: ['Chuquisaca guarda la historia de la independencia boliviana.'],
  tarija: ['Tarija es sol, viñedos y gente muy cálida. ☀️'],
};
