/**
 * types.ts — Tipos compartidos de la mascota.
 */

/**
 * Estados de la Fase 1.
 * Para añadir uno nuevo (climbing, ziplining, gliding…):
 *   1) añadirlo a esta unión,
 *   2) declarar sus transiciones en state-machine.ts,
 *   3) añadir su bloque en `entrar`/`salir` de index.ts,
 *   4) mapearlo en el renderer (sprite o animación del .glb).
 */
export type MascotaEstado = 'idle' | 'walking' | 'dragging' | 'talking';

/** Hacia dónde mira el personaje. */
export type Direccion = 'left' | 'right';

/**
 * Superficie sobre la que se mueve. Hoy solo existe el suelo (borde inferior).
 * Futuro: 'pared-izquierda' | 'pared-derecha' (escalar), 'cable' (tirolesa), 'aire' (parapente).
 */
export type Superficie = 'suelo';

/**
 * Contrato de cualquier "cara" visual de la mascota.
 * La lógica de movimiento e interacción NO sabe si es una imagen o un modelo 3D:
 * solo le avisa al renderer qué estado y dirección tiene.
 */
export interface MascotaRenderer {
  /** Prepara el renderer dentro del botón de la mascota. */
  montar(contenedor: HTMLElement): void | Promise<void>;
  /** El estado cambió: cambia sprite / animación. */
  setEstado(estado: MascotaEstado): void;
  /** El personaje debe mirar a la izquierda o a la derecha. */
  setDireccion(direccion: Direccion): void;
  destruir(): void;
}
