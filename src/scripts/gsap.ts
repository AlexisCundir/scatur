/**
 * gsap.ts — ÚNICO lugar donde se importa y registra GSAP.
 *
 * Todos los demás módulos hacen:  import { gsap, ScrollTrigger } from '@/scripts/gsap';
 * Así el plugin se registra una sola vez y no dependemos de globales (CDN).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/** ¿El usuario pidió reducir el movimiento? (accesibilidad) */
export const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
