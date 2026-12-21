// =====================================================================
// mascota.ts — Configuración y diálogos de la mascota (TODO editable aquí)
//
// Qué se puede cambiar sin tocar código:
//   - mascotaConfig        tamaños, velocidad, tiempos, imagen o modelo 3D
//   - bienvenida           mensaje que aparece solo una vez por visita
//   - dialogosPorRuta      mensajes según la página donde está el usuario
//   - dialogosGenerales    mensajes para cualquier página
//   - Atributo HTML  data-mascota-tip="texto"  en cualquier botón o enlace:
//     la mascota dice ese texto cuando el usuario pasa el mouse o enfoca el elemento.
// =====================================================================
import { enlaceWhatsApp, site } from '@/data/site';

/** Un mensaje del globo de diálogo. */
export interface Dialogo {
  texto: string;
  /** Enlace opcional al final del mensaje (ej. WhatsApp). */
  enlace?: { texto: string; href: string };
}

export const mascotaConfig = {
  /** Imagen/sprite mostrado por defecto (en /public/mascota/). */
  imagen: site.mascotaSrc,
  /**
   * Imagen de cada estado (en /public/mascota/). Lo que no se indique usa `imagen`.
   * Para cambiar una pose, solo cambia la ruta. Hay dos poses extra sin usar:
   *   /mascota/scaturito-mapa.webp (con mapa)  y  /mascota/scaturito-pensando.webp
   */
  spritesPorEstado: {
    idle: '/mascota/scaturito-reposo.webp',
    walking: '/mascota/scaturito-camina.webp',
    dragging: '/mascota/scaturito-agarrado.webp',
    talking: '/mascota/scaturito-habla.webp',
  } as Partial<Record<'idle' | 'walking' | 'dragging' | 'talking', string>>,
  /**
   * ¿Voltear la imagen según hacia dónde camina? Déjalo en false mientras las poses
   * sean de frente: al espejarlas, la mochila y la bandera quedarían del lado contrario.
   */
  voltearAlCaminar: true,
  /**
   * Ruta a un modelo 3D (.glb) exportado de Blender. Si se rellena, la mascota
   * usa el renderer 3D en lugar de la imagen (ver scripts/mascota/renderers/model3d.ts).
   */
  modelo3d: '' as string,

  movimiento: {
    /** Separación mínima con los bordes de la pantalla (px). */
    margenBorde: 18,
    /** Velocidad al caminar (px por segundo). */
    velocidad: 90,
    /** Un paseo siempre recorre al menos esta distancia (px). */
    pasoMinimo: 140,
    /** Pausa entre paseos, al azar entre estos dos valores (segundos). */
    pausaMin: 2.5,
    pausaMax: 6,
  },

  /** Desplazamiento (px) a partir del cual un toque se considera "arrastre". */
  umbralArrastre: 5,

  dialogo: {
    /** Tiempo base que permanece visible un mensaje (ms); crece con el largo del texto. */
    duracionMinMs: 4500,
    /** Espera antes de repetir un mensaje disparado por hover (ms). */
    enfriamientoTipMs: 6000,
    /**
     * Charla espontánea: Scaturito dice algo solo cada cierto tiempo (ms). 0 = desactivada.
     * El tiempo cuenta desde que se cierra el mensaje anterior. Los mensajes salen de
     * `dialogosPorRuta` y `dialogosGenerales` (más abajo).
     */
    charlaCadaMs: 10000,
    /** Máximo de mensajes espontáneos por visita (para no cansar). 0 = sin límite. */
    charlaMaxPorVisita: 15,
    /** Segundos tras cargar la página antes de mostrar la bienvenida. */
    bienvenidaRetrasoMs: 4000,
  },
};

/** Mensaje que aparece solo una vez por visita (sessionStorage). */
export const bienvenida: Dialogo = {
  texto: '¡Hola! ¿Planeas un viaje?',
  enlace: {
    texto: 'Escríbenos por WhatsApp',
    href: enlaceWhatsApp('Hola SCATUR, quisiera información para planear un viaje.'),
  },
};

/**
 * Mensajes por página. La clave es la ruta sin "/" final ("/" = inicio).
 * Una clave que termina en "/*" cubre todas las rutas debajo (ej. "/paquetes/*").
 */
export const dialogosPorRuta: Record<string, Dialogo[]> = {
  '/': [
    { texto: 'Desliza los destinos frecuentes y elige tu próxima aventura.' },
    { texto: '¿Cruceros o visas? También te asesoramos.' },
  ],
  '/paquetes': [
    { texto: 'Usa los filtros para encontrar el paquete ideal.' },
    { texto: '¿No encuentras lo que buscas? Pídenos uno a tu medida.' },
  ],
  '/paquetes/*': [
    {
      texto: '¿Te gustó este paquete? Cotízalo con nosotros.',
      enlace: { texto: 'Hablar por WhatsApp', href: enlaceWhatsApp('Hola SCATUR, quisiera cotizar un paquete.') },
    },
  ],
  '/boletos-aereos': [{ texto: 'Cotizamos vuelos nacionales e internacionales. ¡Responde mis preguntas y listo!' }],
  '/cruceros': [{ texto: 'Caribe, Mediterráneo, Alaska… ¿por dónde quieres navegar? 🚢' }],
  '/visa': [{ texto: 'Te orientamos con requisitos, costos y tiempos de tu visa.' }],
  '/asistencia-viajero': [{ texto: 'Viaja tranquilo: te ayudamos a elegir tu asistencia.' }],
  '/contacto': [{ texto: 'Escríbenos, respondemos a la brevedad.' }],
  '/nosotros': [{ texto: 'Más de 20 años creando viajes inolvidables en Bolivia.' }],
};

/** Mensajes para cualquier página (se mezclan con los de la ruta). */
export const dialogosGenerales: Dialogo[] = [
  { texto: '¡Puedes arrastrarme por la página!' },
  {
    texto: '¿Tienes dudas? Estamos a un mensaje de distancia.',
    enlace: { texto: 'Escribir por WhatsApp', href: enlaceWhatsApp() },
  },
];

/** Devuelve los mensajes que aplican a una ruta (los de la ruta + los generales). */
export function dialogosParaRuta(pathname: string): Dialogo[] {
  const ruta = pathname.replace(/\/$/, '') || '/';
  const exactos = dialogosPorRuta[ruta] ?? [];
  const porPrefijo = Object.entries(dialogosPorRuta)
    .filter(([clave]) => clave.endsWith('/*') && ruta.startsWith(clave.slice(0, -1)))
    .flatMap(([, d]) => d);
  return [...exactos, ...porPrefijo, ...dialogosGenerales];
}
