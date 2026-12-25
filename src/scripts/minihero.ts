/**
 * minihero.ts — Fotos que pasan solas dentro de cada tarjeta de paquete (mini hero).
 * Marca en el HTML: <div data-minihero> con varias .minihero-slide y puntos .minihero-dots i
 * (lo genera ImagenPaquete.astro cuando el paquete tiene 2 o más fotos).
 *
 * Cuida el rendimiento: solo se mueven las tarjetas que se ven en pantalla, cada una arranca
 * con un retraso al azar (no cambian todas a la vez) y se detienen si la pestaña está oculta
 * o si la persona pidió "reducir movimiento".
 */
import { prefersReducedMotion } from '@/scripts/gsap';

/** Cada cuántos milisegundos cambia de foto. */
const INTERVALO_MS = 3800;
/** Retraso inicial máximo (al azar) para que las tarjetas no cambien sincronizadas. */
const DESFASE_MAX_MS = 3000;

class MiniHero {
  private i = 0;
  private timer = 0;
  private readonly slides: HTMLElement[];
  private readonly puntos: HTMLElement[];

  constructor(raiz: HTMLElement) {
    this.slides = [...raiz.querySelectorAll<HTMLElement>('.minihero-slide')];
    this.puntos = [...raiz.querySelectorAll<HTMLElement>('.minihero-dots i')];
  }

  private mostrar(n: number): void {
    this.slides[this.i].classList.remove('activa');
    this.puntos[this.i]?.classList.remove('activa');
    this.i = n % this.slides.length;
    this.slides[this.i].classList.add('activa');
    this.puntos[this.i]?.classList.add('activa');
  }

  private paso = (): void => {
    if (!document.hidden) this.mostrar(this.i + 1);
    this.timer = window.setTimeout(this.paso, INTERVALO_MS);
  };

  iniciar(): void {
    if (this.timer) return;
    this.timer = window.setTimeout(this.paso, Math.random() * DESFASE_MAX_MS + 600);
  }

  parar(): void {
    window.clearTimeout(this.timer);
    this.timer = 0;
  }
}

export function initMiniHeros(): void {
  const raices = document.querySelectorAll<HTMLElement>('[data-minihero]');
  if (!raices.length || prefersReducedMotion()) return;

  const por = new WeakMap<Element, MiniHero>();
  const ojo = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      const m = por.get(e.target);
      if (m) e.isIntersecting ? m.iniciar() : m.parar();
    });
  });
  raices.forEach((r) => {
    por.set(r, new MiniHero(r));
    ojo.observe(r);
  });
}
