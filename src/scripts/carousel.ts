/**
 * carousel.ts — Carruseles de tarjetas (Servicios y Destinos de inicio)
 *
 * Markup que espera (ver components/sections/Carousel.astro):
 *
 *   <div data-carousel data-autoplay="6000">
 *     <button data-carousel-prev>…</button>
 *     <div class="overflow-hidden">
 *       <div class="carousel-track" data-carousel-track> …tarjetas… </div>
 *     </div>
 *     <button data-carousel-next>…</button>
 *   </div>
 *
 * Comportamiento: da la vuelta en los extremos, avanza solo cada
 * `data-autoplay` ms (0 = desactivado) y se pausa con mouse, foco o dedo encima.
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';

const DEFAULT_AUTOPLAY_MS = 6000;

/** Cuántas tarjetas caben según el ancho de pantalla. */
function visibleCards(): number {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

class Carousel {
  private index = 0;
  private paused = false;
  private readonly track: HTMLElement;

  constructor(private readonly root: HTMLElement) {
    this.track = root.querySelector<HTMLElement>('[data-carousel-track]')!;

    root.querySelector('[data-carousel-prev]')?.addEventListener('click', () => this.move(-1));
    root.querySelector('[data-carousel-next]')?.addEventListener('click', () => this.move(1));

    this.setupPause();
    this.setupAutoplay();
    window.addEventListener('resize', () => this.reset(), { passive: true });
  }

  /** Mueve el carrusel: dir = -1 (anterior) o 1 (siguiente). Da la vuelta en los extremos. */
  private move(dir: -1 | 1): void {
    const max = Math.max(0, this.track.children.length - visibleCards());
    this.index += dir;
    if (this.index > max) this.index = 0; // pasó el final → vuelve al inicio
    if (this.index < 0) this.index = max; // retrocede desde el inicio → va al final
    this.slideTo(prefersReducedMotion() ? 0 : 0.6);
  }

  /** Desplaza la pista hasta la tarjeta `index` (ancho de tarjeta + separación). */
  private slideTo(duration: number): void {
    const first = this.track.children[0] as HTMLElement | undefined;
    if (!first) return;
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    const step = first.getBoundingClientRect().width + gap;
    gsap.to(this.track, { x: -this.index * step, duration, ease: 'power2.inOut', overwrite: true });
  }

  /** Al cambiar el tamaño de la ventana se reinicia la posición. */
  private reset(): void {
    this.index = 0;
    this.slideTo(0);
  }

  /** Pausa mientras el usuario interactúa con el carrusel. */
  private setupPause(): void {
    (['mouseenter', 'focusin', 'touchstart'] as const).forEach((ev) =>
      this.root.addEventListener(ev, () => (this.paused = true), { passive: true }),
    );
    (['mouseleave', 'focusout', 'touchend'] as const).forEach((ev) =>
      this.root.addEventListener(ev, () => (this.paused = false), { passive: true }),
    );
  }

  private setupAutoplay(): void {
    const ms = Number(this.root.dataset.autoplay ?? DEFAULT_AUTOPLAY_MS);
    if (ms <= 0 || prefersReducedMotion()) return;
    setInterval(() => {
      if (!this.paused && !document.hidden) this.move(1);
    }, ms);
  }
}

/** Inicia todos los carruseles de la página. */
export function initCarousels(): void {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((el) => new Carousel(el));
}
