// =====================================================================
// consultas.ts — Preguntas de los asistentes de Boletos, Cruceros,
//                Asistencia al Viajero y Visa (TODO editable aquí)
//
// Cada consulta es una lista de PASOS. El cliente responde una pregunta por
// pantalla (tocando opciones) y al final se abre WhatsApp con el mensaje armado.
//
// ── QUÉ PUEDEN CAMBIAR LOS SUPERVISORES ─────────────────────────────────
//   activo: false      → el paso desaparece (ej.: no pedir fecha de ida ni pasajeros)
//   requerido: false   → el cliente puede tocar "Omitir"
//   Cambiar el orden   → mover el paso arriba/abajo dentro de `pasos`
//   Cambiar opciones   → editar la lista `opciones` o `sugerencias`
//   Cambiar el texto   → `pregunta`, `ayuda` y `etiqueta` (esta última sale en el mensaje de WhatsApp)
//
// ── TIPOS DE PASO ────────────────────────────────────────────────────────
//   'opciones'   una sola respuesta, botones grandes (avanza al tocar)
//   'multiple'   varias respuestas posibles + botón Continuar
//   'texto'      escribir (con `sugerencias` tocables opcionales)
//   'telefono'   número de contacto (valida que parezca un teléfono)
//   'fecha'      calendario (`minHoy`: no pasado · `minDesde`: no antes de otro paso)
//   'contador'   − / + (pasajeros) con `min` y `max`
//   'largo'      texto largo (comentarios)
//
// `soloSi: { paso: 'tipo', valor: 'Ida y vuelta' }` → el paso solo aparece si esa respuesta fue esa.
// El número de WhatsApp sale de data/site.ts.
// =====================================================================

export interface OpcionConsulta {
  /** Texto que ve el cliente y que va al mensaje. */
  texto: string;
  /** Emoji opcional (se muestra grande sobre el texto). */
  icono?: string;
}

export interface PasoConsulta {
  id: string;
  tipo: 'opciones' | 'multiple' | 'texto' | 'telefono' | 'fecha' | 'contador' | 'largo';
  /** La pregunta que "dice" Scaturito. */
  pregunta: string;
  /** Texto pequeño de apoyo bajo la pregunta. */
  ayuda?: string;
  /** Nombre del dato en el mensaje de WhatsApp y en el resumen. */
  etiqueta: string;
  /** false = el paso se omite por completo. Por defecto true. */
  activo?: boolean;
  /** false = el cliente puede omitirlo. Por defecto true. */
  requerido?: boolean;
  opciones?: OpcionConsulta[];
  sugerencias?: string[];
  placeholder?: string;
  min?: number;
  max?: number;
  minHoy?: boolean;
  minDesde?: string;
  soloSi?: { paso: string; valor: string };
}

export interface Consulta {
  /** Nombre del servicio (sale en el mensaje de WhatsApp). */
  servicio: string;
  /** Primera línea del mensaje. Se completa con el servicio. */
  saludo: string;
  /** Lo que dice Scaturito al empezar. */
  bienvenida: string;
  /** Lo que dice Scaturito en el resumen final. */
  cierre: string;
  pasos: PasoConsulta[];
}

// Pasos que se repiten en varias consultas (nombre y contacto van siempre al final)
const nombre: PasoConsulta = {
  id: 'nombre', tipo: 'texto', etiqueta: 'Nombre',
  pregunta: '¿A nombre de quién te atendemos?', placeholder: 'Tu nombre',
};
const contacto: PasoConsulta = {
  id: 'contacto', tipo: 'telefono', etiqueta: 'Contacto',
  pregunta: '¿A qué número te escribimos?', ayuda: 'Por si se corta la conversación de WhatsApp.',
  placeholder: 'Ej: 7XXXXXXX', requerido: false,
};

const consultas = {
  // ───────────────────────── BOLETOS AÉREOS ─────────────────────────
  boletos: {
    servicio: 'Boletos Aéreos',
    saludo: 'Hola SCATUR, quisiera cotizar boletos aéreos:',
    bienvenida: '¡Hola! Te ayudo a armar tu consulta de vuelo en unos toques.',
    cierre: '¡Listo! Revisa tus datos y envíalos por WhatsApp.',
    pasos: [
      { id: 'tipo', tipo: 'opciones', etiqueta: 'Tipo de viaje', pregunta: '¿Qué tipo de viaje buscas?',
        opciones: [{ texto: 'Ida y vuelta', icono: '🔁' }, { texto: 'Solo ida', icono: '➡️' }] },
      { id: 'origen', tipo: 'texto', etiqueta: 'Origen', pregunta: '¿Desde dónde viajas?',
        sugerencias: ['La Paz', 'Santa Cruz', 'Cochabamba'], placeholder: 'Ciudad de origen' },
      { id: 'destino', tipo: 'texto', etiqueta: 'Destino', pregunta: '¿A dónde quieres ir?',
        sugerencias: ['Madrid', 'Buenos Aires', 'Lima', 'Miami', 'São Paulo'], placeholder: 'Ciudad de destino' },
      { id: 'ida', tipo: 'fecha', etiqueta: 'Fecha de ida', pregunta: '¿Qué día quieres salir?',
        ayuda: 'Si aún no sabes, toca "Omitir".', minHoy: true, requerido: false },
      { id: 'retorno', tipo: 'fecha', etiqueta: 'Fecha de retorno', pregunta: '¿Y cuándo regresas?',
        minDesde: 'ida', minHoy: true, requerido: false, soloSi: { paso: 'tipo', valor: 'Ida y vuelta' } },
      { id: 'pasajeros', tipo: 'contador', etiqueta: 'Pasajeros', pregunta: '¿Cuántos viajan?', min: 1, max: 20 },
      { id: 'clase', tipo: 'opciones', etiqueta: 'Clase', pregunta: '¿En qué clase prefieres viajar?', requerido: false,
        opciones: [{ texto: 'Económica', icono: '💺' }, { texto: 'Premium / Business', icono: '🥂' }, { texto: 'Lo más conveniente', icono: '💡' }] },
      { id: 'comentario', tipo: 'largo', etiqueta: 'Comentarios', pregunta: '¿Algo más que debamos saber?',
        ayuda: 'Equipaje, aerolínea preferida, flexibilidad de fechas…', requerido: false },
      nombre,
      contacto,
    ],
  },

  // ───────────────────────── CRUCEROS ─────────────────────────
  cruceros: {
    servicio: 'Cruceros',
    saludo: 'Hola SCATUR, quisiera información de cruceros:',
    bienvenida: '¡Ahoy! Vamos a elegir tu crucero ideal, paso a paso.',
    cierre: '¡Buen rumbo! Revisa tus datos y envíalos por WhatsApp.',
    pasos: [
      { id: 'region', tipo: 'opciones', etiqueta: 'Zona', pregunta: '¿Por dónde quieres navegar?',
        opciones: [
          { texto: 'Caribe', icono: '🏝️' }, { texto: 'Mediterráneo', icono: '🏛️' },
          { texto: 'Sudamérica', icono: '🌎' }, { texto: 'Alaska', icono: '🐻‍❄️' },
          { texto: 'Aún no lo sé', icono: '🧭' },
        ] },
      { id: 'duracion', tipo: 'opciones', etiqueta: 'Duración', pregunta: '¿Cuántas noches te gustaría?',
        opciones: [{ texto: '3 a 5 noches' }, { texto: '6 a 8 noches' }, { texto: '9 a 14 noches' }, { texto: 'Más de 14 noches' }] },
      { id: 'salida', tipo: 'fecha', etiqueta: 'Fecha aproximada de salida', pregunta: '¿Para qué fecha aproximada?',
        ayuda: 'Una fecha referencial sirve. Si no sabes, toca "Omitir".', minHoy: true, requerido: false },
      { id: 'quienes', tipo: 'opciones', etiqueta: 'Viajan', pregunta: '¿Con quién viajas?', requerido: false,
        opciones: [{ texto: 'En pareja', icono: '💑' }, { texto: 'En familia', icono: '👨‍👩‍👧' }, { texto: 'Con amigos', icono: '🎉' }, { texto: 'Solo/a', icono: '🧳' }] },
      { id: 'pasajeros', tipo: 'contador', etiqueta: 'Pasajeros', pregunta: '¿Cuántas personas viajan?', min: 1, max: 20 },
      nombre,
      contacto,
    ],
  },

  // ───────────────────────── ASISTENCIA AL VIAJERO ─────────────────────────
  asistencia: {
    servicio: 'Asistencia al Viajero',
    saludo: 'Hola SCATUR, quisiera cotizar asistencia al viajero:',
    bienvenida: '¡Hola! Viajar tranquilo empieza aquí. Respóndeme unas preguntas.',
    cierre: '¡Todo listo! Revisa tus datos y envíalos por WhatsApp.',
    pasos: [
      { id: 'destino', tipo: 'opciones', etiqueta: 'Destino', pregunta: '¿A qué región viajas?',
        opciones: [
          { texto: 'Sudamérica', icono: '🌎' }, { texto: 'Norteamérica', icono: '🗽' }, { texto: 'Europa', icono: '🏰' },
          { texto: 'Asia', icono: '🏯' }, { texto: 'Otro destino', icono: '🌍' },
        ] },
      { id: 'ida', tipo: 'fecha', etiqueta: 'Fecha de ida', pregunta: '¿Cuándo sales?', minHoy: true },
      { id: 'retorno', tipo: 'fecha', etiqueta: 'Fecha de retorno', pregunta: '¿Y cuándo regresas?', minDesde: 'ida', minHoy: true },
      { id: 'pasajeros', tipo: 'contador', etiqueta: 'Pasajeros', pregunta: '¿Cuántas personas viajan?', min: 1, max: 20 },
      { id: 'edades', tipo: 'texto', etiqueta: 'Edades', pregunta: '¿Qué edad tiene cada pasajero?',
        ayuda: 'Ej: 35, 33, 8', placeholder: 'Edades separadas por coma' },
      nombre,
      contacto,
    ],
  },

  // ───────────────────────── ASESORAMIENTO EN VISA ─────────────────────────
  visa: {
    servicio: 'Asesoramiento en Visa',
    saludo: 'Hola SCATUR, necesito asesoramiento para una visa:',
    bienvenida: '¡Hola! Te guío con tu visa. Cuéntame lo básico.',
    cierre: '¡Perfecto! Revisa tus datos y envíalos por WhatsApp.',
    pasos: [
      { id: 'pais', tipo: 'texto', etiqueta: 'País de destino', pregunta: '¿A qué país quieres viajar?',
        sugerencias: ['Estados Unidos', 'España / Schengen', 'Canadá', 'Reino Unido', 'Australia'], placeholder: 'País de destino' },
      { id: 'motivo', tipo: 'opciones', etiqueta: 'Motivo', pregunta: '¿Cuál es el motivo del viaje?',
        opciones: [
          { texto: 'Turismo', icono: '📸' }, { texto: 'Estudios', icono: '🎓' }, { texto: 'Trabajo', icono: '💼' },
          { texto: 'Negocios', icono: '🤝' }, { texto: 'Otro', icono: '✨' },
        ] },
      { id: 'situacion', tipo: 'opciones', etiqueta: 'Situación', pregunta: '¿Es tu primera visa a ese país?', requerido: false,
        opciones: [{ texto: 'Es la primera vez', icono: '🆕' }, { texto: 'Es una renovación', icono: '🔄' }, { texto: 'Me la negaron antes', icono: '❓' }] },
      { id: 'ida', tipo: 'fecha', etiqueta: 'Fecha estimada de viaje', pregunta: '¿Para cuándo planeas viajar?',
        ayuda: 'Una fecha referencial. Si no sabes, toca "Omitir".', minHoy: true, requerido: false },
      { id: 'pasajeros', tipo: 'contador', etiqueta: 'Personas', pregunta: '¿Cuántas personas tramitarían la visa?', min: 1, max: 20 },
      nombre,
      contacto,
    ],
  },
} satisfies Record<string, Consulta>;

export type ConsultaId = keyof typeof consultas;
export { consultas };
