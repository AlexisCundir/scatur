/**
 * state-machine.ts — Máquina de estados de la mascota
 *
 *   idle ──► walking ──► idle
 *    │ ▲        │
 *    │ │        ▼
 *    ▼ │     talking ──► idle
 *   dragging ──► idle        (desde cualquier estado se puede pasar a dragging)
 *
 * Solo define QUÉ transiciones son válidas. Qué ocurre en cada estado
 * (mover, mostrar el globo…) está en index.ts.
 */
import type { MascotaEstado } from './types';

const TRANSICIONES: Record<MascotaEstado, readonly MascotaEstado[]> = {
  idle: ['walking', 'dragging', 'talking'],
  walking: ['idle', 'dragging', 'talking'],
  talking: ['idle', 'dragging'],
  dragging: ['idle'], // al soltarla cae (gravedad) y vuelve a reposo
};

export class MaquinaEstados {
  private estado: MascotaEstado = 'idle';

  get actual(): MascotaEstado {
    return this.estado;
  }

  puedeIr(destino: MascotaEstado): boolean {
    return TRANSICIONES[this.estado].includes(destino);
  }

  /** Cambia de estado si la transición es válida. Devuelve el estado anterior o null. */
  ir(destino: MascotaEstado): MascotaEstado | null {
    if (!this.puedeIr(destino)) return null;
    const anterior = this.estado;
    this.estado = destino;
    return anterior;
  }
}
