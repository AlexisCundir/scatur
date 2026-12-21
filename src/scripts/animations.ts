/**
 * animations.ts — Animaciones de entrada y de scroll (todas con GSAP)
 *
 * Se activan solo con atributos HTML, sin escribir JS por página:
 *
 *   data-reveal="up | from-left | from-right"   aparece al entrar en pantalla
 *   data-reveal-delay="120"                     retraso en milisegundos (opcional)
 *   data-hero-item                              pieza del banner, entra escalonada al cargar
 *   data-hero-y="44"                            desplazamiento inicial de esa pieza (opcional)
 *   data-parallax="70"                          el elemento se desplaza (en %) mientras se baja
 *
 * Los elementos con data-reveal quedan ocultos por CSS (html.js [data-reveal])
 * hasta que se animan; sin JavaScript se ven normales.
 */
import { gsap, ScrollTrigger, prefersReducedMotion, esMovil } from '@/scripts/gsap';

type RevealDir = 'up' | 'from-left' | 'from-right';

/** Distancia inicial (px) según la dirección. */
const OFFSETS: Record<RevealDir, { x: number; y: number }> = {
  up: { x: 0, y: 40 },
  'from-left': { x: -60, y: 0 },
  'from-right': { x: 60, y: 0 },
};

/** Aparición al hacer scroll: reemplaza a AOS. */
export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');

  items.forEach((el) => {
    // Con movimiento reducido: se muestra sin animar.
    if (prefersReducedMotion()) {
      gsap.set(el, { opacity: 1, x: 0, y: 0 });
      return;
    }

    const dir = (el.dataset.reveal || 'up') as RevealDir;
    const { x, y } = OFFSETS[dir] ?? OFFSETS.up;
    const delay = Number(el.dataset.revealDelay || 0) / 1000;

    gsap.set(el, { opacity: 0, x, y });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true, // anima una sola vez, como hacía AOS
      onEnter: () =>
        gsap.to(el, { opacity: 1, x: 0, y: 0, duration: 0.7, delay, ease: 'power3.out', clearProps: 'transform' }),
    });
  });
}

/** Entrada escalonada del banner (hero de inicio y PageHero de páginas internas). */
export function initHeroIntro(): void {
  const items = gsap.utils.toArray<HTMLElement>('[data-hero-item]');
  if (!items.length) return;

  if (prefersReducedMotion()) {
    gsap.set(items, { opacity: 1, y: 0 });
    return;
  }

  const tl = gsap.timeline({ delay: 0.25 });
  items.forEach((el, i) => {
    const y = Number(el.dataset.heroY || 30);
    tl.fromTo(
      el,
      { opacity: 0, y },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
      i === 0 ? 0 : '-=0.4',
    );
  });
}

/** Parallax del fondo de los banners: se mueve mientras la sección sale de pantalla. */
export function initParallax(): void {
  // El parallax con scroll en el celular se siente trabado (el scroll táctil va por otro hilo que JS): solo en escritorio.
  if (prefersReducedMotion() || esMovil()) return;

  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    gsap.to(el, {
      yPercent: Number(el.dataset.parallax),
      ease: 'none',
      scrollTrigger: {
        trigger: el.parentElement, // la sección que contiene el fondo
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  });
}

/** Punto único: activa todas las animaciones de la página. */
export function initAnimations(): void {
  initHeroIntro();
  initParallax();
  initReveal();
}
