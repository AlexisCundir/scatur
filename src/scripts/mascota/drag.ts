/**
 * drag.ts — Arrastrar y soltar con pointer events (ratón, dedo y lápiz)
 *
 * Distingue "clic" de "arrastre": hasta `umbral` px de movimiento es un clic.
 * Para teclado, Enter/Espacio en el botón también cuenta como clic.
 */
export interface CallbacksArrastre {
  alIniciar(): void;
  alMover(clientX: number, clientY: number): void;
  alTerminar(): void;
  alHacerClic(): void;
}

export function habilitarArrastre(el: HTMLElement, cb: CallbacksArrastre, umbral: number): () => void {
  let inicioX = 0;
  let inicioY = 0;
  let activo = false; // puntero presionado
  let arrastrando = false;

  const alPresionar = (e: PointerEvent) => {
    if (e.button !== 0) return;
    activo = true;
    arrastrando = false;
    inicioX = e.clientX;
    inicioY = e.clientY;
    el.setPointerCapture(e.pointerId);
  };

  const alMover = (e: PointerEvent) => {
    if (!activo) return;
    if (!arrastrando && Math.hypot(e.clientX - inicioX, e.clientY - inicioY) > umbral) {
      arrastrando = true;
      cb.alIniciar();
    }
    if (arrastrando) cb.alMover(e.clientX, e.clientY);
  };

  const alSoltar = (e: PointerEvent) => {
    if (!activo) return;
    activo = false;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    if (arrastrando) cb.alTerminar();
    else if (e.type === 'pointerup') cb.alHacerClic();
    arrastrando = false;
  };

  // Teclado: un "click" con detail 0 viene de Enter/Espacio (el ratón se resuelve arriba).
  const alClic = (e: MouseEvent) => {
    if (e.detail === 0) cb.alHacerClic();
  };

  el.addEventListener('pointerdown', alPresionar);
  el.addEventListener('pointermove', alMover);
  el.addEventListener('pointerup', alSoltar);
  el.addEventListener('pointercancel', alSoltar);
  el.addEventListener('click', alClic);

  return () => {
    el.removeEventListener('pointerdown', alPresionar);
    el.removeEventListener('pointermove', alMover);
    el.removeEventListener('pointerup', alSoltar);
    el.removeEventListener('pointercancel', alSoltar);
    el.removeEventListener('click', alClic);
  };
}
