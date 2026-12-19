/**
 * model3d.ts — Renderer 3D (.glb de Blender) con <model-viewer>   [PREPARADO, aún sin usar]
 *
 * Para activarlo:
 *   1) npm i @google/model-viewer
 *   2) Copiar el .glb a /public/mascota/ y poner su ruta en `modelo3d` (data/mascota.ts).
 *   3) Exportar desde Blender las acciones con los nombres de ANIMACIONES (abajo),
 *      o cambiar los nombres aquí.
 *   4) En la función cargarModelViewer() usar el import real (ver comentario).
 *
 * No hace falta tocar movement.ts, drag.ts ni index.ts: la lógica solo llama a
 * setEstado() y setDireccion(), igual que con el sprite.
 */
import { mascotaConfig } from '@/data/mascota';
import type { Direccion, MascotaEstado, MascotaRenderer } from '../types';

/** Nombre de la animación del .glb para cada estado. */
const ANIMACIONES: Record<MascotaEstado, string> = {
  idle: 'Idle',
  walking: 'Walk',
  dragging: 'Grab',
  talking: 'Talk',
};

/** Carga el web component una sola vez. */
async function cargarModelViewer(): Promise<void> {
  if (customElements.get('model-viewer')) return;
  // Al instalar el paquete, reemplazar las dos líneas siguientes por:
  //   await import('@google/model-viewer');
  const paquete = '@google/model-viewer';
  await import(/* @vite-ignore */ paquete);
}

export class RendererModelo3D implements MascotaRenderer {
  private visor: HTMLElement | null = null;

  async montar(contenedor: HTMLElement): Promise<void> {
    await cargarModelViewer();
    const visor = document.createElement('model-viewer');
    visor.setAttribute('src', mascotaConfig.modelo3d);
    visor.setAttribute('alt', 'Mascota de SCATUR en 3D');
    visor.setAttribute('autoplay', '');
    visor.setAttribute('disable-zoom', '');
    visor.setAttribute('interaction-prompt', 'none');
    visor.setAttribute('shadow-intensity', '0');
    visor.setAttribute('animation-name', ANIMACIONES.idle);
    visor.style.cssText = 'width:100%;height:100%;background:transparent;--poster-color:transparent;pointer-events:none;';

    contenedor.querySelector('img')?.replaceWith(visor); // sustituye la imagen
    this.visor = visor;
  }

  setEstado(estado: MascotaEstado): void {
    this.visor?.setAttribute('animation-name', ANIMACIONES[estado]);
  }

  setDireccion(direccion: Direccion): void {
    if (this.visor) this.visor.style.transform = `scaleX(${direccion === 'right' ? 1 : -1})`;
  }

  destruir(): void {
    this.visor?.remove();
    this.visor = null;
  }
}
