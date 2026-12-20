/**
 * store.ts — Estado del cotizador "Mi viaje" (sin DOM).
 *
 * REGLAS de negocio (están aquí y SOLO aquí):
 *   · Un programa SB es un viaje completo: se elige UNO y no se mezcla.
 *   · Los paquetes nacionales se pueden combinar (varios).
 *   · Si se intenta romper la regla, agregar() devuelve un "conflicto" y la
 *     interfaz pregunta si quiere reemplazar (no se borra nada en silencio).
 *
 * Persistencia: localStorage (sobrevive a cambiar de página y a recargar).
 * Para conectar con el sistema Nest/Next: ver construirPayload() abajo.
 */

export type Linea = 'sb' | 'nacional';

/** Datos mínimos de un paquete que necesita el cotizador (los emite MiViaje.astro). */
export interface ItemViaje {
  slug: string;
  titulo: string;
  codigo?: string;
  linea: Linea;
  dias: number;
  noches: number;
}

export type ResultadoAgregar =
  | { ok: true }
  | { ok: false; motivo: 'desconocido' | 'repetido' }
  | { ok: false; motivo: 'conflicto'; mensaje: string; quitaria: string[] };

const CLAVE = 'scatur:mi-viaje:v1';

let indice = new Map<string, ItemViaje>();
let slugs: string[] = [];
const oyentes = new Set<() => void>();

export function cargarIndice(items: ItemViaje[]): void {
  indice = new Map(items.map((i) => [i.slug, i]));
  slugs = leerGuardado().filter((s) => indice.has(s));
  // Si lo guardado rompe la regla (ej. datos viejos), nos quedamos con lo coherente.
  if (slugs.some((s) => indice.get(s)!.linea === 'sb') && slugs.length > 1) {
    slugs = [slugs.find((s) => indice.get(s)!.linea === 'sb')!];
  }
}

function leerGuardado(): string[] {
  try {
    const bruto = localStorage.getItem(CLAVE);
    const datos: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(datos) ? datos.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function guardar(): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(slugs));
  } catch {
    /* modo privado o sin espacio: el cotizador sigue funcionando en memoria */
  }
  oyentes.forEach((fn) => fn());
}

export const suscribir = (fn: () => void): (() => void) => {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
};

export const items = (): ItemViaje[] => slugs.map((s) => indice.get(s)!).filter(Boolean);
export const contiene = (slug: string): boolean => slugs.includes(slug);
export const infoDe = (slug: string): ItemViaje | undefined => indice.get(slug);
export const totalDias = (): number => items().reduce((suma, i) => suma + i.dias, 0);

export function agregar(slug: string, reemplazar = false): ResultadoAgregar {
  const nuevo = indice.get(slug);
  if (!nuevo) return { ok: false, motivo: 'desconocido' };
  if (slugs.includes(slug)) return { ok: false, motivo: 'repetido' };

  const actuales = items();
  const haySB = actuales.some((i) => i.linea === 'sb');
  let quitaria: string[] = [];
  let mensaje = '';

  if (nuevo.linea === 'sb' && actuales.length > 0) {
    quitaria = actuales.map((i) => i.slug);
    mensaje = haySB
      ? 'Solo puedes elegir un programa SB. ¿Cambiar el que tienes por este?'
      : 'Un programa SB es un viaje completo y no se combina con otros paquetes. ¿Reemplazar tu selección?';
  } else if (nuevo.linea === 'nacional' && haySB) {
    quitaria = actuales.map((i) => i.slug);
    mensaje = 'Tienes un programa SB (viaje completo). ¿Quitarlo para combinar paquetes nacionales?';
  }

  if (quitaria.length && !reemplazar) return { ok: false, motivo: 'conflicto', mensaje, quitaria };
  if (quitaria.length) slugs = [];
  slugs.push(slug);
  guardar();
  return { ok: true };
}

export function quitar(slug: string): void {
  if (!slugs.includes(slug)) return;
  slugs = slugs.filter((s) => s !== slug);
  guardar();
}

export function vaciar(): void {
  slugs = [];
  guardar();
}

// ---------------------------------------------------------------------
// Salida: mensaje de WhatsApp y payload para el sistema de cotizaciones
// ---------------------------------------------------------------------
const duracion = (i: ItemViaje) => (i.dias === 1 ? 'Full Day' : `${i.dias}D/${i.noches}N`);

export function mensajeWhatsApp(): string {
  const lineas = items().map((i) => `• ${i.titulo}${i.codigo ? ` (${i.codigo})` : ''} – ${duracion(i)}`);
  return [
    '¡Hola SCATUR! Quisiera cotizar mi viaje:',
    ...lineas,
    '',
    `Duración total de los paquetes: ${totalDias()} día(s).`,
    '¿Podrían enviarme precio y disponibilidad?',
  ].join('\n');
}

/**
 * Forma estable de la cotización para enviarla a otro sistema (Nest/Next).
 * Los "slug" son los mismos IDs que usa src/data/paquetes.ts.
 * Si cambias esta forma, sube "version".
 */
export function construirPayload() {
  return {
    version: 1,
    origen: 'scatur-web',
    creado: new Date().toISOString(),
    totalDias: totalDias(),
    paquetes: items().map(({ slug, codigo, linea, titulo, dias, noches }) => ({ slug, codigo, linea, titulo, dias, noches })),
  };
}
