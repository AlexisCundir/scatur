/**
 * gsap.ts — ÚNICO lugar donde se importa y registra GSAP.
 *
 * Todos los demás módulos hacen:  import { gsap, ScrollTrigger } from '@/scripts/gsap';
 * Así el plugin se registra una sola vez y no dependemos de globales (CDN).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// En el celular la barra del navegador aparece/desaparece al hacer scroll y cambia la altura de la
// ventana: sin esto, GSAP recalcula todo en cada cambio y la página se traba.
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

/** ¿Pantalla táctil o angosta? Allí se apagan los efectos costosos (parallax, zoom del hero). */
export const esMovil = (): boolean =>
  window.matchMedia('(hover: none), (max-width: 768px)').matches;

/** ¿El usuario pidió reducir el movimiento? (accesibilidad) */
export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
