/**
 * dialogs.ts — Globo de diálogo y disparadores de mensajes
 *
 *  - Globo:   muestra un Dialogo (texto + enlace opcional) y se oculta solo.
 *             Se pausa mientras el usuario tiene el mouse/foco encima.
 *  - Tips:    cualquier elemento con  data-mascota-tip="texto"  hace que la
 *             mascota lo diga al pasar el mouse o enfocarlo con teclado.
 *  - Lugares: al pasar el mouse por un paquete ([data-mascota-lugares]) dice un dato
 *             de uno de sus lugares (data/lugaresMascota.ts).
 *  - Elegir:  mensaje de la ruta actual, sin repetir el anterior.
 */
import { gsap } from '@/scripts/gsap';
import { dialogosParaRuta, mascotaConfig, type Dialogo } from '@/data/mascota';
import { lugares, regiones } from '@/data/lugaresMascota';
import type { RegionId } from '@/data/paquetes';
import { sinBase } from '@/utils/url';

export class Globo {
  private readonly texto: HTMLElement;
  private readonly enlace: HTMLAnchorElement;
  private temporizador: gsap.core.Tween | null = null;
  private pausado = false;

  /** Se ejecuta cuando el globo se cierra (solo, o con la ×). */
  alOcultar: (() => void) | null = null;
  /** Se ejecuta solo cuando el usuario pulsa la ×. */
  alCerrarUsuario: (() => void) | null = null;

  constructor(private readonly globo: HTMLElement) {
    this.texto = globo.querySelector<HTMLElement>('[data-mascota-texto]')!;
    this.enlace = globo.querySelector<HTMLAnchorElement>('[data-mascota-enlace]')!;

    globo.querySelector('[data-mascota-cerrar]')?.addEventListener('click', () => {
      this.ocultar();
      this.alCerrarUsuario?.();
    });

    // No se oculta mientras el usuario lo está leyendo o a punto de pulsar el enlace
    (['mouseenter', 'focusin'] as const).forEach((ev) => globo.addEventListener(ev, () => (this.pausado = true)));
    (['mouseleave', 'focusout'] as const).forEach((ev) =>
      globo.addEventListener(ev, () => {
        this.pausado = false;
        if (this.visible && !this.temporizador?.isActive()) this.programarOcultado(1.5);
      }),
    );
  }

  get visible(): boolean {
    return this.globo.classList.contains('visible');
  }

  /** Muestra un mensaje. `lado` indica hacia dónde se alinea el globo respecto a la mascota. */
  mostrar(dialogo: Dialogo, lado: 'izq' | 'der'): void {
    this.texto.textContent = dialogo.texto;
    if (dialogo.enlace) {
      this.enlace.textContent = dialogo.enlace.texto;
      this.enlace.href = dialogo.enlace.href;
      this.enlace.hidden = false;
    } else {
      this.enlace.hidden = true;
    }
    this.globo.dataset.lado = lado;
    this.globo.classList.add('visible');

    const largo = dialogo.texto.length + (dialogo.enlace?.texto.length ?? 0);
    this.programarOcultado(Math.max(mascotaConfig.dialogo.duracionMinMs, largo * 70) / 1000);
  }

  ocultar(): void {
    this.temporizador?.kill();
    this.temporizador = null;
    if (!this.visible) return;
    this.globo.classList.remove('visible');
    this.alOcultar?.();
  }

  private programarOcultado(segundos: number): void {
    this.temporizador?.kill();
    this.temporizador = gsap.delayedCall(segundos, () => {
      if (this.pausado) return; // se reprograma al salir del globo
      this.ocultar();
    });
  }
}

/** Elige un mensaje de la ruta actual distinto del último que se dijo. */
export function elegirDialogo(pathname: string, ultimo: Dialogo | null): Dialogo {
  const ruta = sinBase(pathname);
  const opciones = dialogosParaRuta(ruta).filter((d) => d !== ultimo);
  return gsap.utils.random(opciones.length ? opciones : dialogosParaRuta(ruta));
}

/**
 * Escucha [data-mascota-tip] por delegación de eventos (sirve también para elementos
 * agregados después). Con mouse usa hover; con teclado, el foco. En pantallas táctiles
 * no hay hover: allí la mascota habla al tocarla.
 */
export function registrarTips(alDetectar: (texto: string) => void): void {
  const enfriamiento = mascotaConfig.dialogo.enfriamientoTipMs;
  let ultimoEl: Element | null = null;
  let ultimaVez = 0;

  const manejar = (e: Event) => {
    const el = (e.target as Element | null)?.closest('[data-mascota-tip]');
    if (!(el instanceof HTMLElement) || !el.dataset.mascotaTip) return;
    // Evita repetir el mismo tip enseguida (y los mouseover internos del mismo elemento)
    const ahora = Date.now();
    if (el === ultimoEl && ahora - ultimaVez < enfriamiento) return;
    if (el !== ultimoEl && ahora - ultimaVez < 800) return; // pasar rápido por varios: ignora
    ultimoEl = el;
    ultimaVez = ahora;
    alDetectar(el.dataset.mascotaTip);
  };

  if (window.matchMedia('(hover: hover)').matches) document.addEventListener('mouseover', manejar);
  document.addEventListener('focusin', manejar);
}

/**
 * Paquetes: elementos con  data-mascota-lugares="La Paz|Uyuni"  y  data-mascota-regiones="la-paz,potosi".
 * Elige al azar un lugar que tenga frases en data/lugaresMascota.ts (si no hay, usa la región)
 * y evita repetir la última frase.
 */
export function registrarLugares(alDetectar: (texto: string) => void): void {
  if (!window.matchMedia('(hover: hover)').matches) return;
  const enfriamiento = mascotaConfig.dialogo.enfriamientoTipMs;
  let ultimoEl: Element | null = null;
  let ultimaVez = 0;
  let ultimaFrase = '';

  document.addEventListener('mouseover', (e) => {
    const el = (e.target as Element | null)?.closest('[data-mascota-lugares]');
    if (!(el instanceof HTMLElement) || el === ultimoEl && Date.now() - ultimaVez < enfriamiento) return;
    if (el !== ultimoEl && Date.now() - ultimaVez < 600) return; // pasar rápido por varias: ignora
    const nombres = (el.dataset.mascotaLugares ?? '').split('|').filter((n) => lugares[n]);
    const ids = (el.dataset.mascotaRegiones ?? '').split(',').filter(Boolean) as RegionId[];
    const frases = nombres.length
      ? lugares[gsap.utils.random(nombres)]
      : ids.flatMap((id) => regiones[id] ?? []);
    if (!frases.length) return;
    const opciones = frases.filter((f) => f !== ultimaFrase);
    const frase = gsap.utils.random(opciones.length ? opciones : frases);
    ultimoEl = el;
    ultimaVez = Date.now();
    ultimaFrase = frase;
    alDetectar(frase);
  });
}
