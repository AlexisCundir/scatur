/**
 * movement.ts — Movimiento de la mascota con GSAP
 *
 * La mascota es un contenedor `position: fixed; left: 0; bottom: <margen>`.
 * Su posición es solo un `transform` de GSAP:
 *   x = píxeles desde el borde izquierdo
 *   y = 0 en el suelo; negativo = hacia arriba (cuando la arrastras)
 *
 * Hoy solo existe la superficie "suelo". Para escalar paredes o cruzar por
 * tirolesa se añadirían nuevas superficies aquí (límites y gravedad propios).
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';
import type { mascotaConfig } from '@/data/mascota';
import type { Direccion, Superficie } from './types';

type ConfigMovimiento = typeof mascotaConfig.movimiento;

export class Movimiento {
  superficie: Superficie = 'suelo';
  private tween: gsap.core.Tween | null = null;

  constructor(
    private readonly el: HTMLElement,
    private readonly cfg: ConfigMovimiento,
  ) {}

  /** Ancho (= alto) visible de la mascota. */
  get tamano(): number {
    return this.el.offsetWidth;
  }
  get x(): number {
    return Number(gsap.getProperty(this.el, 'x'));
  }
  get y(): number {
    return Number(gsap.getProperty(this.el, 'y'));
  }

  /** Límites permitidos según el tamaño actual de la ventana. */
  private limites() {
    const m = this.cfg.margenBorde;
    return {
      minX: m,
      maxX: Math.max(m, window.innerWidth - this.tamano - m),
      minY: -Math.max(0, window.innerHeight - this.tamano - m * 2),
    };
  }

  /** Coloca la mascota en el suelo, en la posición x indicada (por defecto, esquina derecha). */
  colocarEnSuelo(x?: number): void {
    const { minX, maxX } = this.limites();
    gsap.set(this.el, { x: gsap.utils.clamp(minX, maxX, x ?? maxX), y: 0 });
  }

  /** Elige un punto del suelo al azar, lo bastante lejos del actual. */
  elegirDestino(): number {
    const { minX, maxX } = this.limites();
    for (let i = 0; i < 8; i++) {
      const x = gsap.utils.random(minX, maxX, 1);
      if (Math.abs(x - this.x) >= this.cfg.pasoMinimo) return x;
    }
    return this.x < (minX + maxX) / 2 ? maxX : minX; // si no hay sitio, al extremo opuesto
  }

  /** Dirección que debe mirar para ir hasta `destinoX`. */
  direccionHacia(destinoX: number): Direccion {
    return destinoX >= this.x ? 'right' : 'left';
  }

  /** Camina en línea recta hasta `destinoX` a velocidad constante. */
  caminarHasta(destinoX: number, alTerminar: () => void): void {
    this.detener();
    const duracion = Math.abs(destinoX - this.x) / this.cfg.velocidad;
    this.tween = gsap.to(this.el, { x: destinoX, duration: duracion, ease: 'none', onComplete: alTerminar });
  }

  detener(): void {
    this.tween?.kill();
    this.tween = null;
  }

  /** Mientras se arrastra: la mascota sigue al puntero (centrada bajo él). */
  seguirPuntero(clientX: number, clientY: number): void {
    this.detener();
    const { minX, maxX, minY } = this.limites();
    const mitad = this.tamano / 2;
    const reposoTop = window.innerHeight - this.cfg.margenBorde - this.tamano; // top de la mascota en el suelo
    gsap.set(this.el, {
      x: gsap.utils.clamp(minX, maxX, clientX - mitad),
      y: gsap.utils.clamp(minY, 0, clientY - mitad - reposoTop),
    });
  }

  /** Gravedad: al soltarla cae hasta el suelo con un pequeño rebote. */
  soltar(alTerminar: () => void): void {
    this.detener();
    if (this.y === 0 || prefersReducedMotion()) {
      gsap.set(this.el, { y: 0 });
      alTerminar();
      return;
    }
    const duracion = Math.min(1.1, 0.45 + Math.abs(this.y) / 1400);
    this.tween = gsap.to(this.el, { y: 0, duration: duracion, ease: 'bounce.out', onComplete: alTerminar });
  }

  /** Si cambia el tamaño de la ventana, mantiene a la mascota dentro de ella. */
  ajustarAVentana(): void {
    const { minX, maxX, minY } = this.limites();
    gsap.set(this.el, {
      x: gsap.utils.clamp(minX, maxX, this.x),
      y: gsap.utils.clamp(minY, 0, this.y),
    });
  }
}
