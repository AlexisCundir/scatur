/**
 * sprite.ts — Renderer de imagen estática / sprites por estado
 *
 * Usa el <img> que ya está en Mascota.astro. Si en data/mascota.ts defines
 * `spritesPorEstado`, cambia de imagen según el estado (idle, walking…).
 * Voltea la imagen con scaleX según la dirección. Los efectos de
 * flotar / caminar / agarrada se hacen por CSS con [data-estado] (mascota.css).
 */
import { gsap } from '@/scripts/gsap';
import { mascotaConfig } from '@/data/mascota';
import type { Direccion, MascotaEstado, MascotaRenderer } from '../types';

export class RendererSprite implements MascotaRenderer {
  private img: HTMLImageElement | null = null;

  montar(contenedor: HTMLElement): void {
    this.img = contenedor.querySelector('img');
  }

  setEstado(estado: MascotaEstado): void {
    const src = mascotaConfig.spritesPorEstado[estado] ?? mascotaConfig.imagen;
    if (this.img && !this.img.src.endsWith(src)) this.img.src = src;
  }

  setDireccion(direccion: Direccion): void {
    // La imagen base mira a la derecha
    if (this.img) gsap.set(this.img, { scaleX: direccion === 'right' ? 1 : -1 });
  }

  destruir(): void {
    this.img = null;
  }
}
