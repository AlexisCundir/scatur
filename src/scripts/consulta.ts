/**
 * consulta.ts — Asistente paso a paso (AsistenteConsulta.astro)
 * Lee la configuración que el componente deja en un <script type="application/json">
 * (viene de data/consultas.ts), dibuja un paso por pantalla y al final arma el
 * mensaje de WhatsApp. Todo el texto se inserta con textContent (sin HTML de por medio).
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';
import { decir } from '@/scripts/mascota';
import type { Consulta, PasoConsulta } from '@/data/consultas';

type Config = Consulta & { numero: string };

const hoy = (): string => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const fechaLarga = (iso: string) => iso.split('-').reverse().join('/');
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, clase = '', texto = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  return e;
};

class Asistente {
  private readonly cfg: Config;
  private readonly pasos: PasoConsulta[];
  private readonly resp = new Map<string, string>();
  private idx = 0;
  private enResumen = false;

  private readonly cuerpo: HTMLElement;
  private readonly btnAtras: HTMLButtonElement;
  private readonly btnOmitir: HTMLButtonElement;
  private readonly btnSeguir: HTMLButtonElement;
  private leer: () => string = () => '';

  private q<T extends HTMLElement = HTMLElement>(s: string): T {
    return this.root.querySelector<T>(s)!;
  }

  constructor(private readonly root: HTMLElement) {
    this.cuerpo = this.q('[data-asist-cuerpo]');
    this.btnAtras = this.q<HTMLButtonElement>('[data-asist-atras]');
    this.btnOmitir = this.q<HTMLButtonElement>('[data-asist-omitir]');
    this.btnSeguir = this.q<HTMLButtonElement>('[data-asist-seguir]');
    this.cfg = JSON.parse(this.q('[data-asist-config]').textContent || '{}');
    this.pasos = this.cfg.pasos.filter((p) => p.activo !== false);
    this.btnAtras.addEventListener('click', () => this.atras());
    this.btnOmitir.addEventListener('click', () => this.guardarYAvanzar(''));
    this.btnSeguir.addEventListener('click', () => this.intentarSeguir());
    this.mostrar();
  }

  /** Pasos que aplican según las respuestas dadas (soloSi). */
  private vigentes(): PasoConsulta[] {
    return this.pasos.filter((p) => !p.soloSi || this.resp.get(p.soloSi.paso) === p.soloSi.valor);
  }

  private mostrar(): void {
    const lista = this.vigentes();
    if (this.idx >= lista.length) return this.resumen();
    this.enResumen = false;
    const p = lista[this.idx];

    this.q('[data-asist-pregunta]').textContent = p.pregunta;
    this.q('[data-asist-ayuda]').textContent = p.ayuda ?? '';
    this.q('[data-asist-contador]').textContent = `Paso ${this.idx + 1} de ${lista.length}`;
    this.q<HTMLElement>('[data-asist-progreso]').style.width = `${(this.idx / lista.length) * 100}%`;
    this.btnAtras.hidden = this.idx === 0;
    this.btnOmitir.hidden = p.requerido !== false;
    this.btnSeguir.hidden = p.tipo === 'opciones';
    this.btnSeguir.textContent = 'Continuar';

    this.cuerpo.replaceChildren();
    this.dibujar(p);
    this.entrada();
  }

  private entrada(): void {
    if (prefersReducedMotion()) return;
    gsap.fromTo(this.q('.asist-cabeza'), { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
    gsap.fromTo([...this.cuerpo.children], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' });
  }

  // ---------- Cada tipo de paso ----------
  private dibujar(p: PasoConsulta): void {
    const previo = this.resp.get(p.id) ?? '';
    const error = el('p', 'asist-error');
    error.setAttribute('role', 'alert');

    if (p.tipo === 'opciones') {
      const rejilla = el('div', 'asist-opciones');
      p.opciones?.forEach((o) => {
        const b = el('button', 'asist-opcion');
        b.type = 'button';
        if (o.icono) b.append(el('span', 'asist-icono', o.icono));
        b.append(el('span', '', o.texto));
        b.classList.toggle('sel', previo === o.texto);
        b.addEventListener('click', () => {
          rejilla.querySelectorAll('.sel').forEach((x) => x.classList.remove('sel'));
          b.classList.add('sel');
          window.setTimeout(() => this.guardarYAvanzar(o.texto), 180);
        });
        rejilla.append(b);
      });
      this.cuerpo.append(rejilla);
      this.leer = () => previo;
      return;
    }

    if (p.tipo === 'multiple') {
      const marcadas = new Set(previo ? previo.split(', ') : []);
      const rejilla = el('div', 'asist-opciones');
      p.opciones?.forEach((o) => {
        const b = el('button', 'asist-opcion');
        b.type = 'button';
        if (o.icono) b.append(el('span', 'asist-icono', o.icono));
        b.append(el('span', '', o.texto));
        b.classList.toggle('sel', marcadas.has(o.texto));
        b.addEventListener('click', () => {
          marcadas.has(o.texto) ? marcadas.delete(o.texto) : marcadas.add(o.texto);
          b.classList.toggle('sel', marcadas.has(o.texto));
        });
        rejilla.append(b);
      });
      this.cuerpo.append(rejilla, error);
      this.leer = () => [...marcadas].join(', ');
      return;
    }

    if (p.tipo === 'contador') {
      const min = p.min ?? 1, max = p.max ?? 99;
      let n = Number(previo) || min;
      const fila = el('div', 'asist-contador-num');
      const menos = el('button', 'asist-cnt', '−'); menos.type = 'button'; menos.setAttribute('aria-label', 'Menos');
      const mas = el('button', 'asist-cnt', '+'); mas.type = 'button'; mas.setAttribute('aria-label', 'Más');
      const valor = el('output', 'asist-valor', String(n));
      const act = () => { valor.textContent = String(n); menos.disabled = n <= min; mas.disabled = n >= max; };
      menos.addEventListener('click', () => { n = Math.max(min, n - 1); act(); });
      mas.addEventListener('click', () => { n = Math.min(max, n + 1); act(); });
      act();
      fila.append(menos, valor, mas);
      this.cuerpo.append(fila);
      this.leer = () => String(n);
      return;
    }

    // texto · telefono · fecha · largo
    const campo = p.tipo === 'largo' ? el('textarea', 'form-input') : el('input', 'form-input');
    campo.value = previo;
    campo.setAttribute('aria-label', p.etiqueta);
    if (campo instanceof HTMLInputElement) {
      campo.type = p.tipo === 'telefono' ? 'tel' : p.tipo === 'fecha' ? 'date' : 'text';
      if (p.tipo === 'fecha') {
        const desde = p.minDesde ? this.resp.get(p.minDesde) : '';
        campo.min = desde || (p.minHoy ? hoy() : '');
      }
      campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); this.intentarSeguir(); } });
    }
    if (p.placeholder) campo.placeholder = p.placeholder;
    this.cuerpo.append(campo);

    if (p.sugerencias?.length) {
      const fila = el('div', 'asist-sugerencias');
      p.sugerencias.forEach((s) => {
        const b = el('button', 'asist-chip', s);
        b.type = 'button';
        b.addEventListener('click', () => { campo.value = s; this.guardarYAvanzar(s); });
        fila.append(b);
      });
      this.cuerpo.append(fila);
    }
    this.cuerpo.append(error);
    this.leer = () => campo.value.trim();
    if (window.matchMedia('(hover: hover)').matches) campo.focus({ preventScroll: true });
  }

  // ---------- Avance ----------
  private validar(p: PasoConsulta, v: string): string {
    if (!v) return p.requerido === false ? '' : 'Este dato es necesario para continuar.';
    if (p.tipo === 'telefono' && v.replace(/\D/g, '').length < 7) return 'Ingresa un número válido (mínimo 7 dígitos).';
    if (p.tipo === 'fecha') {
      const campo = this.cuerpo.querySelector<HTMLInputElement>('input')!;
      if (campo.min && v < campo.min) return p.minDesde ? 'Elige una fecha igual o posterior a la de ida.' : 'Elige una fecha que no haya pasado.';
    }
    return '';
  }

  private intentarSeguir(): void {
    if (this.enResumen) return;
    const p = this.vigentes()[this.idx];
    const v = this.leer();
    const msg = this.validar(p, v);
    const caja = this.cuerpo.querySelector<HTMLElement>('.asist-error');
    if (msg) {
      if (caja) { caja.textContent = msg; caja.classList.add('visible'); }
      return;
    }
    this.guardarYAvanzar(v);
  }

  private guardarYAvanzar(v: string): void {
    const p = this.vigentes()[this.idx];
    if (v) this.resp.set(p.id, v); else this.resp.delete(p.id);
    this.idx++;
    this.mostrar();
  }

  private atras(): void {
    if (this.enResumen) this.idx = this.vigentes().length - 1;
    else this.idx = Math.max(0, this.idx - 1);
    this.mostrar();
  }

  // ---------- Resumen final ----------
  private mensaje(): string {
    const lineas = [this.cfg.saludo, ''];
    this.vigentes().forEach((p) => {
      const v = this.resp.get(p.id);
      if (v) lineas.push(`• *${p.etiqueta}:* ${p.tipo === 'fecha' ? fechaLarga(v) : v}`);
    });
    return lineas.join('\n');
  }

  private resumen(): void {
    this.enResumen = true;
    const lista = this.vigentes();
    this.q('[data-asist-pregunta]').textContent = this.cfg.cierre;
    this.q('[data-asist-ayuda]').textContent = 'Toca un dato si quieres corregirlo.';
    this.q('[data-asist-contador]').textContent = 'Resumen';
    this.q<HTMLElement>('[data-asist-progreso]').style.width = '100%';
    this.btnAtras.hidden = false;
    this.btnOmitir.hidden = true;
    this.btnSeguir.hidden = true;

    this.cuerpo.replaceChildren();
    const ul = el('ul', 'asist-resumen');
    lista.forEach((p, i) => {
      const v = this.resp.get(p.id);
      const li = el('li');
      const b = el('button', 'asist-fila');
      b.type = 'button';
      b.append(el('span', 'asist-fila-k', p.etiqueta), el('span', 'asist-fila-v', v ? (p.tipo === 'fecha' ? fechaLarga(v) : v) : '—'), el('span', 'asist-fila-e', 'Editar'));
      b.addEventListener('click', () => { this.idx = i; this.mostrar(); });
      li.append(b);
      ul.append(li);
    });

    const enviar = el('a', 'btn-submit asist-enviar');
    enviar.href = `https://wa.me/${this.cfg.numero}?text=${encodeURIComponent(this.mensaje())}`;
    enviar.target = '_blank';
    enviar.rel = 'noopener';
    enviar.textContent = 'Enviar por WhatsApp';
    enviar.addEventListener('click', () => {
      decir({ texto: '¡Gracias! Presiona "Enviar" en WhatsApp y un asesor te responde pronto 💙' });
    });
    this.cuerpo.append(ul, enviar, el('p', 'asist-nota', 'Se abrirá WhatsApp con tu consulta ya redactada; solo presiona "Enviar".'));
    this.entrada();
  }
}

export function initConsultas(): void {
  document.querySelectorAll<HTMLElement>('[data-asistente]').forEach((r) => new Asistente(r));
}
