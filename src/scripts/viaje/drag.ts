/**
 * drag.ts — Arrastrar una tarjeta de paquete hasta la zona "Mi viaje".
 *
 * Cómo se siente:
 *   · Mouse: se agarra la tarjeta desde cualquier punto (menos enlaces/botones).
 *   · Táctil: solo desde el asa "Arrastra" (así el scroll de la página sigue
 *     funcionando). Para todo hay además el botón "Agregar" (teclado y móvil).
 *   · Aparece una copia ("fantasma") que sigue al puntero con una leve
 *     inclinación según la velocidad; la zona de soltar entra por el borde derecho.
 *   · Si se suelta encima → vuela hacia la pestaña. Si no → vuelve a su sitio.
 *
 * Este módulo NO conoce las reglas del cotizador: avisa con `alSoltar(slug)`
 * y quien lo llama decide si fue válido.
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';
import type { ResultadoAgregar } from './store';

const UMBRAL_PX = 6;
const BORDE_SCROLL = 90; // px desde el borde de la pantalla donde se auto-desplaza
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

interface Opciones {
  zona: HTMLElement;
  tab: HTMLElement;
  alSoltar: (slug: string) => ResultadoAgregar;
}

interface Arrastre {
  id: number;
  card: HTMLElement;
  slug: string;
  x0: number;
  y0: number;
  x: number;
  y: number;
  ghost: HTMLElement | null;
  mueveX?: (v: number) => void;
  mueveY?: (v: number) => void;
  inclina?: (v: number) => void;
  ultimoX: number;
  sobreZona: boolean;
}

export function initArrastre({ zona, tab, alSoltar }: Opciones): void {
  let a: Arrastre | null = null;
  let raf = 0;

  // La imagen/enlace nativos tienen su propio "drag": lo anulamos dentro de las tarjetas.
  document.addEventListener('dragstart', (e) => {
    if ((e.target as HTMLElement).closest?.('[data-paquete-card]')) e.preventDefault();
  });

  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || a) return;
    const el = e.target as HTMLElement;
    const card = el.closest<HTMLElement>('[data-paquete-card]');
    if (!card || el.closest('a, button')) return;
    const esAsa = !!el.closest('[data-arrastrar]');
    if (e.pointerType !== 'mouse' && !esAsa) return; // táctil: solo con el asa
    a = {
      id: e.pointerId, card, slug: card.dataset.slug!, x0: e.clientX, y0: e.clientY,
      x: e.clientX, y: e.clientY, ghost: null, ultimoX: e.clientX, sobreZona: false,
    };
  });

  document.addEventListener('pointermove', (e) => {
    if (!a || e.pointerId !== a.id) return;
    a.x = e.clientX;
    a.y = e.clientY;
    if (!a.ghost) {
      if (Math.hypot(a.x - a.x0, a.y - a.y0) < UMBRAL_PX) return;
      empezar(a);
    }
    a.mueveX?.(a.x);
    a.mueveY?.(a.y);
    a.inclina?.(clamp((a.x - a.ultimoX) * 1.4, -14, 14));
    a.ultimoX = a.x;

    const r = zona.getBoundingClientRect();
    const sobre = a.x > r.left && a.x < r.right && a.y > r.top && a.y < r.bottom;
    if (sobre !== a.sobreZona) {
      a.sobreZona = sobre;
      zona.classList.toggle('activa', sobre);
    }
    e.preventDefault();
  });

  const terminar = (e: PointerEvent, cancelado = false) => {
    if (!a || e.pointerId !== a.id) return;
    const actual = a;
    a = null;
    cancelAnimationFrame(raf);
    if (!actual.ghost) return; // fue un clic normal, no un arrastre
    suprimirSiguienteClic();
    zona.classList.remove('visible', 'activa');
    actual.card.classList.remove('arrastrando');
    if (!cancelado && actual.sobreZona) {
      const res = alSoltar(actual.slug);
      if (res.ok) return volarA(actual.ghost, tab);
    }
    volverA(actual.ghost, actual.card);
  };
  document.addEventListener('pointerup', (e) => terminar(e));
  document.addEventListener('pointercancel', (e) => terminar(e, true));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && a?.ghost) terminar({ pointerId: a.id } as PointerEvent, true);
  });

  function empezar(d: Arrastre) {
    const g = document.createElement('div');
    g.className = 'drag-ghost';
    g.append(d.card.querySelector('.pkg-card-img')!.cloneNode(true));
    const t = document.createElement('p');
    t.textContent = d.card.querySelector('.pkg-card-title')?.textContent?.trim() ?? '';
    g.append(t);
    document.body.append(g);
    d.ghost = g;
    d.card.classList.add('arrastrando');
    zona.classList.add('visible');

    gsap.set(g, { x: d.x, y: d.y, xPercent: -50, yPercent: -50, scale: 0.6, opacity: 0 });
    gsap.to(g, { scale: 1, opacity: 1, duration: prefersReducedMotion() ? 0 : 0.2, ease: 'back.out(2)' });
    d.mueveX = gsap.quickTo(g, 'x', { duration: 0.12, ease: 'power3.out' });
    d.mueveY = gsap.quickTo(g, 'y', { duration: 0.12, ease: 'power3.out' });
    d.inclina = gsap.quickTo(g, 'rotation', { duration: 0.25, ease: 'power2.out' });

    // Auto-desplazamiento cuando el puntero llega al borde superior/inferior
    const paso = () => {
      if (!a) return;
      if (a.y < BORDE_SCROLL) window.scrollBy(0, -clamp((BORDE_SCROLL - a.y) / 4, 2, 22));
      else if (a.y > window.innerHeight - BORDE_SCROLL) window.scrollBy(0, clamp((a.y - (window.innerHeight - BORDE_SCROLL)) / 4, 2, 22));
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
  }
}

/** Evita que el "clic" que sigue a un arrastre abra el enlace de la tarjeta. */
function suprimirSiguienteClic(): void {
  const bloquear = (ev: Event) => {
    ev.stopPropagation();
    ev.preventDefault();
  };
  window.addEventListener('click', bloquear, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', bloquear, true), 60);
}

function centro(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function volarA(ghost: HTMLElement, destino: HTMLElement): void {
  const c = centro(destino);
  gsap.to(ghost, {
    x: c.x, y: c.y, scale: 0.15, opacity: 0, rotation: 0,
    duration: prefersReducedMotion() ? 0 : 0.5, ease: 'power3.in',
    onComplete: () => ghost.remove(),
  });
}

function volverA(ghost: HTMLElement, origen: HTMLElement): void {
  const c = centro(origen);
  gsap.to(ghost, {
    x: c.x, y: c.y, scale: 0.9, opacity: 0, rotation: 0,
    duration: prefersReducedMotion() ? 0 : 0.35, ease: 'power2.out',
    onComplete: () => ghost.remove(),
  });
}
