/**
 * galeria.ts — Galería de fotos del detalle de paquete (/paquetes/[slug])
 *
 * Markup: #galeria[data-imagenes='["url1","url2"]'], #main-img, .thumb[data-indice],
 *         #gallery-main, #gallery-overlay, #overlay-img, #ov-cerrar, #ov-prev, #ov-next.
 * Funciones: miniaturas, visor a pantalla completa y teclado (← → Esc).
 */

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

export function initGaleria(): void {
  const galeria = byId('galeria');
  const overlay = byId('gallery-overlay');
  const mainImg = byId<HTMLImageElement>('main-img');
  const overlayImg = byId<HTMLImageElement>('overlay-img');
  if (!galeria || !overlay || !mainImg || !overlayImg) return;

  const imagenes: string[] = JSON.parse(galeria.dataset.imagenes ?? '[]'); // viene del catálogo
  const thumbs = [...document.querySelectorAll<HTMLElement>('.thumb')];
  let actual = 0;

  /** Cambia la imagen principal y marca la miniatura activa. */
  function mostrar(i: number): void {
    actual = (i + imagenes.length) % imagenes.length;
    mainImg!.src = imagenes[actual];
    overlayImg!.src = imagenes[actual];
    thumbs.forEach((t, n) => t.classList.toggle('active', n === actual));
  }

  const abrir = () => {
    mostrar(actual);
    overlay!.classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  const cerrar = () => {
    overlay!.classList.remove('open');
    document.body.style.overflow = '';
  };

  thumbs.forEach((t) => t.addEventListener('click', () => mostrar(Number(t.dataset.indice))));
  byId('gallery-main')?.addEventListener('click', abrir);
  byId('ov-cerrar')?.addEventListener('click', cerrar);
  byId('ov-prev')?.addEventListener('click', () => mostrar(actual - 1));
  byId('ov-next')?.addEventListener('click', () => mostrar(actual + 1));
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) cerrar(); // clic fuera de la foto
  });

  // Teclado: ← → y Esc
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
    if (e.key === 'Escape') cerrar();
  });

  // Con una sola foto no hay a dónde navegar
  if (imagenes.length < 2) {
    document.querySelectorAll<HTMLElement>('#ov-prev, #ov-next').forEach((b) => (b.style.display = 'none'));
  }
}
