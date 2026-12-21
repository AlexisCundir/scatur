/**
 * mascota/index.ts — Controlador de la mascota interactiva
 *
 * Une las piezas:
 *   state-machine.ts  qué estado puede seguir a cuál
 *   movement.ts       caminar, seguir al puntero y caer (GSAP)
 *   drag.ts           arrastrar y soltar
 *   dialogs.ts        globo de diálogo y tips [data-mascota-tip]
 *   renderers/        cómo se ve: sprite (hoy) o modelo 3D .glb (futuro)
 *   data/mascota.ts   configuración y mensajes (editable sin tocar código)
 *
 * API pública:
 *   setMascotaState(estado)  cambia el estado (idle | walking | dragging | talking)
 *   decir(dialogo)           hace que hable
 *   (también disponible en la consola como  window.mascota )
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';
import { bienvenida, mascotaConfig, type Dialogo } from '@/data/mascota';
import { MaquinaEstados } from './state-machine';
import { Movimiento } from './movement';
import { habilitarArrastre } from './drag';
import { Globo, elegirDialogo, registrarLugares, registrarTips } from './dialogs';
import { RendererSprite } from './renderers/sprite';
import { RendererModelo3D } from './renderers/model3d';
import type { Direccion, MascotaEstado, MascotaRenderer } from './types';

const CLAVE_BIENVENIDA = 'scatur-mascota-bienvenida';

class Mascota {
  private readonly maquina = new MaquinaEstados();
  private readonly movimiento: Movimiento;
  private readonly globo: Globo;
  private readonly renderer: MascotaRenderer;
  private proximoPaseo: gsap.core.Tween | null = null;
  private ultimoDialogo: Dialogo | null = null;
  private direccion: Direccion = 'left';
  private proximaCharla: gsap.core.Tween | null = null;
  private charlas = 0;

  constructor(
    private readonly raiz: HTMLElement,
    private readonly boton: HTMLElement,
    globoEl: HTMLElement,
  ) {
    this.movimiento = new Movimiento(raiz, mascotaConfig.movimiento);
    this.globo = new Globo(globoEl);
    this.renderer = mascotaConfig.modelo3d ? new RendererModelo3D() : new RendererSprite();
  }

  /** Arranca todo: posición inicial, interacción y paseo autónomo. */
  async iniciar(): Promise<void> {
    await this.renderer.montar(this.boton);
    this.movimiento.colocarEnSuelo();
    this.raiz.classList.add('lista');   // ya está en su sitio: se muestra
    this.renderer.setDireccion(this.direccion);
    this.aplicarEstado('idle');
    this.entrar('idle');

    // El globo se cerró → la mascota vuelve a reposo
    this.globo.alOcultar = () => {
      if (this.estado === 'talking') this.setMascotaState('idle');
      this.programarCharla();
    };
    this.globo.alCerrarUsuario = () => sessionStorage.setItem(CLAVE_BIENVENIDA, '1');

    habilitarArrastre(
      this.boton,
      {
        alIniciar: () => this.setMascotaState('dragging'),
        alMover: (x, y) => this.movimiento.seguirPuntero(x, y),
        alTerminar: () => this.movimiento.soltar(() => this.setMascotaState('idle')),
        alHacerClic: () => this.alHacerClic(),
      },
      mascotaConfig.umbralArrastre,
    );

    registrarTips((texto) => this.decir({ texto }));
    registrarLugares((texto) => this.decir({ texto }));
    window.addEventListener('resize', () => this.movimiento.ajustarAVentana(), { passive: true });

    this.programarBienvenida();
    this.programarCharla();
  }

  get estado(): MascotaEstado {
    return this.maquina.actual;
  }

  /**
   * ÚNICA puerta para cambiar de estado.
   * Valida la transición, limpia el estado anterior, avisa al renderer y entra al nuevo.
   * Devuelve false si la transición no es válida.
   */
  setMascotaState(nuevo: MascotaEstado): boolean {
    const anterior = this.maquina.ir(nuevo);
    if (!anterior) return false;
    this.salir(anterior);
    this.aplicarEstado(nuevo);
    this.entrar(nuevo);
    return true;
  }

  /** Muestra un mensaje. Si está arrastrándose, no la interrumpe. */
  decir(dialogo: Dialogo): void {
    if (this.estado === 'dragging') return;
    if (this.estado !== 'talking') this.setMascotaState('talking');
    this.ultimoDialogo = dialogo;
    this.globo.mostrar(dialogo, this.ladoDelGlobo());
  }

  // ---------- Qué pasa al ENTRAR / SALIR de cada estado ----------

  private entrar(estado: MascotaEstado): void {
    switch (estado) {
      case 'idle':
        this.programarPaseo();
        break;
      case 'walking': {
        const destino = this.movimiento.elegirDestino();
        this.mirar(this.movimiento.direccionHacia(destino));
        this.movimiento.caminarHasta(destino, () => this.setMascotaState('idle'));
        break;
      }
      case 'dragging':
        this.globo.ocultar();
        break;
      case 'talking':
        this.movimiento.detener();
        break;
    }
  }

  private salir(estado: MascotaEstado): void {
    switch (estado) {
      case 'idle':
        this.proximoPaseo?.kill();
        break;
      case 'walking':
        this.movimiento.detener();
        break;
      case 'talking':
        this.globo.ocultar();
        break;
      case 'dragging':
        break;
    }
  }

  // ---------- Auxiliares ----------

  /** Refleja el estado en el HTML (CSS) y en el renderer (sprite o animación 3D). */
  private aplicarEstado(estado: MascotaEstado): void {
    this.raiz.dataset.estado = estado;
    this.renderer.setEstado(estado);
  }

  private mirar(direccion: Direccion): void {
    this.direccion = direccion;
    this.renderer.setDireccion(direccion);
  }

  /** En reposo, espera unos segundos y sale a caminar (salvo con movimiento reducido). */
  private programarPaseo(): void {
    if (prefersReducedMotion()) return;
    const { pausaMin, pausaMax } = mascotaConfig.movimiento;
    this.proximoPaseo = gsap.delayedCall(gsap.utils.random(pausaMin, pausaMax), () =>
      this.setMascotaState('walking'),
    );
  }

  /** El globo se alinea hacia donde hay espacio en pantalla. */
  private ladoDelGlobo(): 'izq' | 'der' {
    return this.movimiento.x + this.movimiento.tamano / 2 < window.innerWidth / 2 ? 'izq' : 'der';
  }

  private alHacerClic(): void {
    if (this.globo.visible) this.globo.ocultar();
    else this.decir(elegirDialogo(location.pathname, this.ultimoDialogo));
  }

  /**
   * Charla espontánea: cada `charlaCadaMs` (desde que se cierra el último mensaje) dice algo de
   * la ruta actual. No interrumpe si está arrastrándose, si ya habla o si la pestaña está oculta.
   */
  private programarCharla(): void {
    this.proximaCharla?.kill();
    const { charlaCadaMs, charlaMaxPorVisita } = mascotaConfig.dialogo;
    if (charlaCadaMs <= 0 || (charlaMaxPorVisita > 0 && this.charlas >= charlaMaxPorVisita)) return;
    this.proximaCharla = gsap.delayedCall(charlaCadaMs / 1000, () => {
      if (this.estado === 'dragging' || this.globo.visible || document.hidden) return this.programarCharla();
      this.charlas++;
      this.decir(elegirDialogo(location.pathname, this.ultimoDialogo));
    });
  }

  /** Bienvenida con enlace a WhatsApp: una vez por visita. */
  private programarBienvenida(): void {
    if (sessionStorage.getItem(CLAVE_BIENVENIDA)) return;
    gsap.delayedCall(mascotaConfig.dialogo.bienvenidaRetrasoMs / 1000, () => {
      if (this.estado === 'dragging' || this.globo.visible) return;
      sessionStorage.setItem(CLAVE_BIENVENIDA, '1');
      this.decir(bienvenida);
    });
  }
}

// ---------- API pública ----------

let instancia: Mascota | null = null;

/** Cambia el estado de la mascota (idle | walking | dragging | talking). */
export function setMascotaState(estado: MascotaEstado): boolean {
  return instancia?.setMascotaState(estado) ?? false;
}

/** Hace que la mascota diga algo. */
export function decir(dialogo: Dialogo): void {
  instancia?.decir(dialogo);
}

/** Inicia la mascota si la página tiene el markup de components/Mascota.astro. */
export function initMascota(): void {
  const raiz = document.querySelector<HTMLElement>('[data-mascota]');
  const boton = raiz?.querySelector<HTMLElement>('[data-mascota-btn]');
  const globo = raiz?.querySelector<HTMLElement>('[data-mascota-burbuja]');
  if (!raiz || !boton || !globo || instancia) return;

  instancia = new Mascota(raiz, boton, globo);
  void instancia.iniciar();

  // Útil para probar desde la consola del navegador: mascota.setMascotaState('walking')
  (window as unknown as { mascota: unknown }).mascota = { setMascotaState, decir };
}
