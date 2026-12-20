/**
 * paquetes.ts — Filtros y buscador de /paquetes.
 * Las tarjetas traen data-linea, data-regiones, data-duracion y data-q
 * (ver PaqueteCard.astro). Aquí solo se muestran/ocultan; no hay datos.
 * Los contenedores [data-grupo] (secciones y subgrupos por región) se
 * ocultan solos cuando no les queda ninguna tarjeta visible.
 */
import { ScrollTrigger } from '@/scripts/gsap';
import { normalizar } from '@/utils/texto';

export function initPaquetes(): void {
  const barra = document.getElementById('filter-bar');
  if (!barra) return;

  const cards = [...document.querySelectorAll<HTMLElement>('[data-paquete-card]')];
  const grupos = [...document.querySelectorAll<HTMLElement>('[data-grupo]')];
  const vacio = document.getElementById('empty-state')!;
  const contador = document.getElementById('count-shown')!;
  const limpiar = document.getElementById('clear-btn')!;
  const buscador = document.getElementById('buscar') as HTMLInputElement;

  let linea = 'todos';
  let duracion = 'todos';
  const regiones = new Set<string>();
  let texto = '';

  function aplicar() {
    let visibles = 0;
    for (const c of cards) {
      const ok =
        (linea === 'todos' || c.dataset.linea === linea) &&
        (duracion === 'todos' || c.dataset.duracion === duracion) &&
        (regiones.size === 0 || c.dataset.regiones!.split(',').some((r) => regiones.has(r))) &&
        (!texto || c.dataset.q!.includes(texto));
      c.hidden = !ok;
      if (ok) visibles++;
    }
    for (const g of grupos) g.hidden = !g.querySelector('[data-paquete-card]:not([hidden])');
    contador.textContent = String(visibles);
    vacio.classList.toggle('show', visibles === 0);
    limpiar.classList.toggle('hidden', linea === 'todos' && duracion === 'todos' && regiones.size === 0 && !texto);
    ScrollTrigger.refresh(); // el alto de la página cambió
  }

  const marcar = (grupo: string, valor: string) =>
    barra.querySelectorAll<HTMLElement>(`[data-filtro="${grupo}"]`).forEach((b) =>
      b.classList.toggle('active', b.dataset.valor === valor),
    );

  barra.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-filtro]');
    if (!b) return;
    const { filtro, valor } = b.dataset as { filtro: string; valor: string };
    if (filtro === 'linea') { linea = valor; marcar('linea', valor); }
    else if (filtro === 'duracion') { duracion = valor; marcar('duracion', valor); }
    else {
      regiones.has(valor) ? regiones.delete(valor) : regiones.add(valor);
      b.classList.toggle('active', regiones.has(valor));
    }
    aplicar();
  });

  buscador.addEventListener('input', () => { texto = normalizar(buscador.value); aplicar(); });

  const reiniciar = () => {
    linea = duracion = 'todos';
    regiones.clear();
    texto = '';
    buscador.value = '';
    barra.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
    marcar('linea', 'todos');
    marcar('duracion', 'todos');
    aplicar();
  };
  limpiar.addEventListener('click', reiniciar);
  document.getElementById('empty-clear')?.addEventListener('click', reiniciar);

  window.addEventListener('scroll', () => barra.classList.toggle('stuck', window.scrollY > 200), { passive: true });
}
