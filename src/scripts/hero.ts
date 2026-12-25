/**
 * hero.ts — Carrusel de imágenes del hero de inicio.
 * Markup: components/sections/HeroHome.astro (data-hero-slide, data-hero-dot,
 * data-hero-lugar). Las imágenes se editan en src/data/imagenes.ts.
 *
 * Fundido cruzado + zoom lento. Avanza solo cada AUTOPLAY_MS, se detiene si la
 * pestaña no está visible y se reinicia al pulsar un punto.
 * Si hay una sola diapositiva no hace nada.
 */
import { gsap, prefersReducedMotion, esMovil } from '@/scripts/gsap';

const AUTOPLAY_MS = 6500;

export function initHeroSlider(): void {
  const slides = [...document.querySelectorAll<HTMLElement>('[data-hero-slide]')];
  if (slides.length < 2) return;
  const dots = [...document.querySelectorAll<HTMLElement>('[data-hero-dot]')];
  const lugar = document.querySelector<HTMLElement>('[data-hero-lugar]');
  const quieto = prefersReducedMotion();
  let actual = 0;
  let timer = 0;

  function ir(destino: number): void {
    if (destino === actual) return;
    const sale = slides[actual];
    const entra = slides[destino];
    actual = destino;
    const d = quieto ? 0 : 1.3;

    gsap.set(entra, { zIndex: 2 });
    gsap.set(sale, { zIndex: 1 });
    gsap.fromTo(entra, { opacity: 0 }, { opacity: 1, duration: d, ease: 'power2.out' });
    gsap.to(sale, { opacity: 0, duration: d, ease: 'power2.inOut' });
    if (!quieto && !esMovil()) gsap.fromTo(entra, { scale: 1.05 }, { scale: 1, duration: 7, ease: 'power1.out' });

    dots.forEach((p, i) => p.classList.toggle('active', i === destino));
    if (lugar) {
      const texto = entra.dataset.lugar ?? '';
      gsap.to(lugar, {
        opacity: 0, duration: quieto ? 0 : 0.25,
        onComplete: () => {
          lugar.textContent = texto;
          gsap.to(lugar, { opacity: 1, duration: quieto ? 0 : 0.35 });
        },
      });
    }
  }

  const siguiente = () => ir((actual + 1) % slides.length);
  const arrancar = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => !document.hidden && siguiente(), AUTOPLAY_MS);
  };

  dots.forEach((p, i) => p.addEventListener('click', () => { ir(i); arrancar(); }));
  arrancar();
}
