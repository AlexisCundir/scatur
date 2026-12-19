// =====================================================================
// estadisticas.ts — Cifras de las barras de estadísticas
// Para cambiar un número o añadir otro, edita el arreglo (ideal: 4 ítems).
// =====================================================================
import type { Estadistica } from '@/data/types';

const viajeros: Estadistica = { valor: '+500', etiqueta: 'Viajeros felices' };
const destinos: Estadistica = { valor: '15+', etiqueta: 'Destinos' };
const satisfaccion: Estadistica = { valor: '100%', etiqueta: 'Satisfacción' };

/** Barra de la página de inicio. */
export const estadisticasInicio: Estadistica[] = [
  viajeros,
  destinos,
  { valor: '8', etiqueta: 'Años de experiencia' },
  satisfaccion,
];

/** Barra de la página Nosotros. */
export const estadisticasNosotros: Estadistica[] = [
  { valor: '2004', etiqueta: 'Fundada en' },
  viajeros,
  destinos,
  satisfaccion,
];
