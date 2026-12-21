/**
 * carousel.ts — Carrusel giratorio ("ring") para Servicios y Destinos de inicio
 *
 * Markup (components/sections/Carousel.astro):
 *   <div data-carousel data-autoplay="5500">
 *     <div data-cf-stage> …tarjetas (hijos directos)… </div>
 *     <button data-carousel-prev> <button data-carousel-next>
 *     <div data-cf-dots>
 *   </div>
 *
 * Cómo funciona: las tarjetas están sobre un anillo (círculo visto de frente).
 * Un número decimal `pos` dice cuánto ha girado el anillo; GSAP lo anima y en cada
 * cuadro se calcula la posición, escala, opacidad e inclinación de cada tarjeta a
 * partir de su ángulo. Como el movimiento es continuo, nada aparece ni desaparece:
 * las tarjetas pasan por detrás y vuelven a salir por el otro lado.
 *
 * ANILLO AUTOMÁTICO: según TARJETAS_VISIBLES se calcula el tamaño del anillo; si hay pocas tarjetas se
 * repiten (clones) para completarlo. Las tarjetas que no se ven no se pintan. Los clones son solo visuales.
 *
 * AJUSTES (constantes de aquí abajo):
 *   · Cuántas tarjetas se ven (y tamaño del anillo) → TARJETAS_VISIBLES
 *   · Opacidad de las tarjetas laterales            → OPACIDAD_CURVA (y OCULTAR_DESDE si quieres forzarlo)
 *   · Escala, inclinación y velocidad             → ESCALA_FONDO, INCLINACION, DURACION_S
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';

const DEFAULT_AUTOPLAY_MS = 5500;
/** Cuántas tarjetas se ven a la vez (conviene impar: 3, 5, 7). ES LA ÚNICA PERILLA DEL ANILLO:
 *  el script calcula solo el tamaño del anillo (repite tarjetas si hacen falta) y desde qué punto se ocultan
 *  las de atrás. Si agregas o quitas tarjetas en data/, no hay que tocar nada. */
const TARJETAS_VISIBLES = 5;
const SEPARACION = 22;        // px entre la tarjeta central y la vecina
const SALTO_MIN_PX = 50;      // arrastre mínimo para cambiar de tarjeta
const DURACION_S = 0.95;      // duración del giro
const ESCALA_FONDO = 0.6;     // escala de una tarjeta en la parte de atrás del anillo
const INCLINACION = 24;       // grados de giro 3D de las tarjetas laterales
/** Opacidad según profundidad t (1 = frente, 0 = fondo).
 *  OCULTAR_DESDE: null = automático (a partir de TARJETAS_VISIBLES). Un número (0–1) lo fuerza a mano:
 *  t <= valor → invisible. OPACIDAD_CURVA: menor = más opacas las laterales. */
const OCULTAR_DESDE: number | null = null;
const OPACIDAD_CURVA = 0.6;

const mod = (a: number, n: number) => ((a % n) + n) % n;

class Anillo {
  private readonly stage: HTMLElement;
  private readonly cards: HTMLElement[];
  private readonly n: number;      // tarjetas reales
  private readonly total: number;  // posiciones del anillo (reales + clones)
  private readonly dots: HTMLElement[] = [];
  private readonly giro = { pos: 0 };   // cuántas tarjetas ha girado el anillo (decimal)
  private radio = 0;
  private ocultarDesde = 0;
  private enlaces: HTMLElement[][] = [];     // enlaces de cada tarjeta (se buscan una sola vez)
  private estado: boolean[] = [];            // true = tarjeta mostrada
  private activaPrev = -1;
  private enPantalla = true;
  private paso = 0;                       // pixeles por tarjeta (para arrastrar)
  private pausado = false;
  private arrastro = false;
  private timer = 0;

  constructor(private readonly root: HTMLElement) {
    this.stage = root.querySelector<HTMLElement>('[data-cf-stage]')!;
    const reales = [...this.stage.children] as HTMLElement[];
    this.n = reales.length;
    if (this.n < 2) { this.cards = reales; this.total = this.n; return; } // una sola tarjeta: estática

    // Anillo = visibles + 1 posiciones como mínimo; se repiten las tarjetas completas hasta lograrlo
    // (los clones son solo visuales, los lectores de pantalla los ignoran)
    const vueltas = Math.ceil((TARJETAS_VISIBLES + 1) / this.n);
    for (let v = 1; v < vueltas; v++) {
      reales.forEach((c) => {
        const clon = c.cloneNode(true) as HTMLElement;
        clon.setAttribute('aria-hidden', 'true');
        clon.dataset.clon = 'true';
        this.stage.append(clon);
      });
    }
    this.cards = [...this.stage.children] as HTMLElement[];
    this.total = this.cards.length;
    const paso = (2 * Math.PI) / this.total;
    const lados = Math.floor(TARJETAS_VISIBLES / 2); // tarjetas visibles a cada lado de la central
    this.ocultarDesde = OCULTAR_DESDE ?? (Math.cos((lados + 1) * paso) + 1) / 2; // la siguiente ya es invisible
    this.enlaces = this.cards.map((c) => [...c.querySelectorAll<HTMLElement>('a, button')]);
    this.estado = this.cards.map(() => true);

    root.classList.add('cf-ready');
    this.cards.forEach((c) => c.classList.add('cf-card'));
    this.crearPuntos();
    this.medir();
    this.pintar();
    this.eventos();
    this.iniciarAutoplay();
  }

  // ---------- Medidas ----------
  /** Alto común a todas las tarjetas y radio del anillo. */
  private medir(): void {
    this.cards.forEach((c) => (c.style.height = ''));
    const w = this.cards[0].offsetWidth;
    const alto = Math.max(...this.cards.map((c) => c.offsetHeight));
    this.cards.forEach((c) => (c.style.height = `${alto}px`));
    this.stage.style.height = `${alto + 40}px`;

    const giroVecina = (2 * Math.PI) / this.total;
    const escalaVecina = ESCALA_FONDO + (1 - ESCALA_FONDO) * ((Math.cos(giroVecina) + 1) / 2);
    const x1 = (w * (1 + escalaVecina)) / 2 + SEPARACION; // dónde queda la vecina
    this.radio = x1 / Math.sin(giroVecina);
    this.paso = x1;
  }

  // ---------- Dibujo ----------
  /** Coloca cada tarjeta según `giro.pos`. Se llama en cada cuadro de la animación. */
  private pintar = (): void => {
    const { pos } = this.giro;
    const activa = mod(Math.round(pos), this.total);
    const cambioActiva = activa !== this.activaPrev;
    const k0 = 1 - this.ocultarDesde;
    this.cards.forEach((card, k) => {
      const ang = ((k - pos) * 2 * Math.PI) / this.total;
      const t = (Math.cos(ang) + 1) / 2;                 // 1 = al frente, 0 = al fondo
      const visible = Math.max(0, (t - this.ocultarDesde) / k0); // 0 en el límite, 1 al frente
      const mostrar = visible > 0.01;
      // Las tarjetas ocultas no se dibujan ni se calculan (ahorra mucho trabajo al navegador)
      if (!mostrar) {
        if (this.estado[k]) { card.style.visibility = 'hidden'; card.style.pointerEvents = 'none'; this.estado[k] = false; }
        return;
      }
      if (!this.estado[k]) { card.style.visibility = ''; this.estado[k] = true; }
      const seno = Math.sin(ang);
      const escala = ESCALA_FONDO + (1 - ESCALA_FONDO) * t;
      card.style.transform =
        `perspective(1100px) translate3d(${(seno * this.radio).toFixed(1)}px,0,0) rotateY(${(-seno * INCLINACION).toFixed(2)}deg) scale(${escala.toFixed(4)})`;
      card.style.opacity = Math.pow(visible, OPACIDAD_CURVA).toFixed(3);
      card.style.zIndex = String(Math.round(t * 100));
      card.style.pointerEvents = visible < 0.15 ? 'none' : '';
    });
    if (cambioActiva) {
      this.activaPrev = activa;
      this.cards.forEach((card, k) => {
        const esActiva = k === activa;
        card.dataset.activo = String(esActiva);
        this.enlaces[k].forEach((el) => (el.tabIndex = esActiva ? 0 : -1));
      });
      this.dots.forEach((d, i) => d.classList.toggle('active', i === activa % this.n));
    }
  };

  /** Gira hasta la posición `destino` del anillo por el camino más corto.
   *  `periodo` = n al ir a una tarjeta real (un punto), `total` al pulsar una tarjeta concreta. */
  private ir(destino: number, periodo = this.total): void {
    const mitad = periodo / 2;
    this.girarA(this.giro.pos + mod(destino - this.giro.pos + mitad, periodo) - mitad);
  }

  private girarA(objetivo: number): void {
    if (prefersReducedMotion()) {
      this.giro.pos = objetivo;
      this.pintar();
      return;
    }
    gsap.to(this.giro, { pos: objetivo, duration: DURACION_S, ease: 'power3.inOut', overwrite: true, onUpdate: this.pintar });
  }

  // ---------- Controles ----------
  private crearPuntos(): void {
    const cont = this.root.querySelector<HTMLElement>('[data-cf-dots]')!;
    for (let i = 0; i < this.n; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cf-dot';
      b.setAttribute('aria-label', `Ir a la tarjeta ${i + 1}`);
      b.addEventListener('click', () => { this.ir(i, this.n); this.iniciarAutoplay(); });
      cont.append(b);
      this.dots.push(b);
    }
  }

  private eventos(): void {
    const r = this.root;
    const siguiente = () => this.girarA(Math.round(this.giro.pos) + 1);
    const anterior = () => this.girarA(Math.round(this.giro.pos) - 1);
    r.querySelector('[data-carousel-prev]')?.addEventListener('click', () => { anterior(); this.iniciarAutoplay(); });
    r.querySelector('[data-carousel-next]')?.addEventListener('click', () => { siguiente(); this.iniciarAutoplay(); });

    this.stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { anterior(); e.preventDefault(); }
      if (e.key === 'ArrowRight') { siguiente(); e.preventDefault(); }
    });

    // Arrastrar: el anillo sigue al dedo/mouse y al soltar se acomoda en la tarjeta más cercana
    this.stage.addEventListener('dragstart', (e) => e.preventDefault());
    let x0 = 0;
    let base = 0;
    let id = -1;
    this.stage.addEventListener('pointerdown', (e) => {
      id = e.pointerId; x0 = e.clientX; base = this.giro.pos; this.arrastro = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!this.arrastro && Math.abs(dx) < 8) return;
      this.arrastro = true;
      gsap.killTweensOf(this.giro);
      this.giro.pos = base - dx / this.paso;
      this.pintar();
    });
    const soltar = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (!this.arrastro) return;
      const dx = e.clientX - x0;
      let destino = Math.round(this.giro.pos);
      if (destino === Math.round(base) && Math.abs(dx) > SALTO_MIN_PX) destino += dx < 0 ? 1 : -1;
      this.girarA(destino);
      this.iniciarAutoplay();
    };
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);

    // Clic en una tarjeta lateral → la trae al frente (sin abrir su enlace)
    this.stage.addEventListener('click', (e) => {
      if (this.arrastro) { e.preventDefault(); e.stopPropagation(); this.arrastro = false; return; }
      const card = (e.target as HTMLElement).closest<HTMLElement>('.cf-card');
      if (card && card.dataset.activo !== 'true') {
        e.preventDefault();
        e.stopPropagation();
        this.ir(this.cards.indexOf(card));
        this.iniciarAutoplay();
      }
    }, true);

    (['mouseenter', 'focusin', 'touchstart'] as const).forEach((ev) => r.addEventListener(ev, () => (this.pausado = true), { passive: true }));
    (['mouseleave', 'focusout', 'touchend'] as const).forEach((ev) => r.addEventListener(ev, () => (this.pausado = false), { passive: true }));

    // Carga y decodifica TODAS las fotos (incluidas las de los clones) un poco antes de que el carrusel
    // aparezca; si no, cada tarjeta nueva carga su foto justo al girar y el giro se entrecorta.
    const precarga = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      precarga.disconnect();
      r.querySelectorAll<HTMLImageElement>('img').forEach((im) => {
        im.loading = 'eager';
        im.decode?.().catch(() => {});
      });
    }, { rootMargin: '900px 0px' });
    precarga.observe(r);

    // No gira (ni gasta batería) mientras el carrusel no está en pantalla
    new IntersectionObserver(([en]) => (this.enPantalla = en.isIntersecting)).observe(r);

    let espera = 0;
    const remedir = () => { window.clearTimeout(espera); espera = window.setTimeout(() => { this.medir(); this.pintar(); }, 120); };
    window.addEventListener('resize', remedir, { passive: true });
    this.cards.forEach((c) => c.querySelectorAll('img').forEach((i) => i.addEventListener('load', remedir, { once: true })));
  }

  private iniciarAutoplay(): void {
    window.clearInterval(this.timer);
    const ms = Number(this.root.dataset.autoplay ?? DEFAULT_AUTOPLAY_MS);
    if (ms <= 0 || prefersReducedMotion()) return;
    this.timer = window.setInterval(() => {
      if (!this.pausado && this.enPantalla && !document.hidden) this.girarA(Math.round(this.giro.pos) + 1);
    }, ms);
  }
}

/** Inicia todos los carruseles de la página. */
export function initCarousels(): void {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((el) => new Anillo(el));
}
