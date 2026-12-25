/**
 * main.ts — Punto de entrada del JavaScript común a TODAS las páginas.
 * Layout.astro lo carga una sola vez. Cada init se desactiva solo si el
 * elemento que necesita no existe en la página.
 *
 * Scripts de una sola página (contacto, galería) se importan en esa página.
 */
import '@/scripts/gsap';
import { initAnimations } from '@/scripts/animations';
import { initCarousels } from '@/scripts/carousel';
import { initMobileMenu, initNavbarScroll } from '@/scripts/navbar';
import { initMascota } from '@/scripts/mascota';
import { initHeroSlider } from '@/scripts/hero';
import { initMiniHeros } from '@/scripts/minihero';

function init(): void {
  try {
    initNavbarScroll();
    initMobileMenu();
    initHeroSlider();
    initCarousels();
    initMiniHeros();
    initAnimations();
    initMascota();
  } catch (error) {
    // Si algo falla, los elementos con data-reveal no deben quedar ocultos.
    document.documentElement.classList.remove('js');
    document
      .querySelectorAll<HTMLElement>('[data-reveal], [data-hero-item]')
      .forEach((el) => Object.assign(el.style, { opacity: '1', transform: 'none' }));
    console.error('[SCATUR] Error al iniciar scripts:', error);
  }
}

init();
