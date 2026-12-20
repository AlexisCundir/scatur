/**
 * viaje/index.ts — Interfaz del cotizador "Mi viaje".
 * Conecta el store (reglas) con el DOM de MiViaje.astro, los botones
 * "Agregar" de las tarjetas, el arrastre y a Scaturito.
 */
import { gsap, prefersReducedMotion } from '@/scripts/gsap';
import { decir } from '@/scripts/mascota';
import * as store from './store';
import { initArrastre } from './drag';

export function initMiViaje(): void {
  const raiz = document.getElementById('mi-viaje');
  if (!raiz) return;
  const q = <T extends HTMLElement>(sel: string) => raiz.querySelector<T>(sel)!;

  try {
    store.cargarIndice(JSON.parse(document.getElementById('mv-indice')!.textContent || '[]'));
  } catch {
    return;
  }

  const tab = q<HTMLButtonElement>('.mv-tab');
  const contador = q('[data-mv-count]');
  const panel = q('#mv-panel');
  const lista = q('[data-mv-lista]');
  const vacio = q('[data-mv-vacio]');
  const pie = q('[data-mv-pie]');
  const resumen = q('[data-mv-resumen]');
  const wa = q<HTMLAnchorElement>('[data-mv-wa]');
  const zona = q('[data-mv-zona]');
  const toast = q('[data-mv-toast]');
  const toastTxt = q('[data-mv-toast-txt]');
  const toastBtn = q<HTMLButtonElement>('[data-mv-toast-accion]');
  const baseDetalle = raiz.dataset.baseDetalle ?? '/paquetes';
  const endpoint = raiz.dataset.endpoint ?? '';
  const waBase = raiz.dataset.wa ?? '';

  // ---------- Panel ----------
  const abrir = (si: boolean) => {
    panel.classList.toggle('abierto', si);
    raiz.classList.toggle('mv-abierto', si);
    tab.setAttribute('aria-expanded', String(si));
    panel.toggleAttribute('inert', !si);
    if (si) q<HTMLButtonElement>('.mv-cerrar').focus();
    else tab.focus({ preventScroll: true });
  };
  tab.addEventListener('click', () => abrir(!panel.classList.contains('abierto')));
  raiz.querySelectorAll('[data-mv-cerrar]').forEach((el) => el.addEventListener('click', () => abrir(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && panel.classList.contains('abierto') && abrir(false));

  // ---------- Aviso (toast) ----------
  let temporizador = 0;
  function aviso(texto: string, accion?: { texto: string; fn: () => void }) {
    toastTxt.textContent = texto;
    toastBtn.hidden = !accion;
    toastBtn.onclick = accion ? () => { accion.fn(); toast.classList.remove('visible'); } : null;
    if (accion) toastBtn.textContent = accion.texto;
    toast.classList.add('visible');
    clearTimeout(temporizador);
    temporizador = window.setTimeout(() => toast.classList.remove('visible'), accion ? 9000 : 3500);
  }

  // ---------- Agregar / quitar ----------
  function intentarAgregar(slug: string): store.ResultadoAgregar {
    const res = store.agregar(slug);
    if (res.ok) {
      const t = store.infoDe(slug)?.titulo ?? 'El paquete';
      decir({ texto: `¡Anotado! ${t} ya está en tu viaje.` });
      if (!prefersReducedMotion()) gsap.fromTo(tab, { scale: 1.18 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.45)' });
    } else if (res.motivo === 'conflicto') {
      aviso(res.mensaje, { texto: 'Reemplazar', fn: () => { store.agregar(slug, true); } });
    }
    return res;
  }

  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-agregar]');
    if (!btn) return;
    const slug = btn.dataset.slug!;
    if (store.contiene(slug)) store.quitar(slug);
    else intentarAgregar(slug);
  });

  q('[data-mv-vaciar]').addEventListener('click', () => store.vaciar());
  wa.addEventListener('click', (e) => {
    if (!store.items().length) return e.preventDefault();
    if (endpoint) {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(store.construirPayload()),
        keepalive: true,
      }).catch(() => {});
    }
  });

  // ---------- Dibujo ----------
  function render() {
    const items = store.items();
    contador.textContent = String(items.length);
    tab.dataset.vacio = String(items.length === 0);

    lista.replaceChildren(
      ...items.map((i) => {
        const li = document.createElement('li');
        const tipo = document.createElement('span');
        tipo.className = `mv-tipo mv-${i.linea}`;
        tipo.textContent = i.codigo ?? 'Nacional';
        const a = document.createElement('a');
        a.href = `${baseDetalle}/${i.slug}`;
        a.textContent = i.titulo;
        const dur = document.createElement('small');
        dur.textContent = i.dias === 1 ? 'Full Day' : `${i.dias} días / ${i.noches} noches`;
        const x = document.createElement('button');
        x.type = 'button';
        x.className = 'mv-quitar';
        x.setAttribute('aria-label', `Quitar ${i.titulo}`);
        x.textContent = '×';
        x.addEventListener('click', () => store.quitar(i.slug));
        const texto = document.createElement('div');
        texto.append(tipo, a, dur);
        li.append(texto, x);
        return li;
      }),
    );
    vacio.hidden = items.length > 0;
    pie.hidden = items.length === 0;
    resumen.textContent = `${items.length} paquete${items.length === 1 ? '' : 's'} · ${store.totalDias()} día${store.totalDias() === 1 ? '' : 's'} en total`;
    wa.href = items.length ? `${waBase}?text=${encodeURIComponent(store.mensajeWhatsApp())}` : '#';

    document.querySelectorAll<HTMLElement>('[data-agregar]').forEach((b) => {
      const on = store.contiene(b.dataset.slug!);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('.btn-agregar-txt')!.textContent = on ? 'En mi viaje' : 'Agregar';
      b.querySelector('.btn-agregar-ico')!.textContent = on ? '✓' : '+';
    });
    document.querySelectorAll<HTMLElement>('[data-paquete-card]').forEach((c) =>
      c.classList.toggle('en-viaje', store.contiene(c.dataset.slug!)),
    );
  }
  store.suscribir(render);
  render();

  initArrastre({ zona, tab, alSoltar: intentarAgregar });
}
