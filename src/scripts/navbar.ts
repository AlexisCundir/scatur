/**
 * navbar.ts — Comportamiento del header: sombra al bajar y menú móvil.
 * Markup en components/layout/Header.astro (ids #navbar, #mobile-menu-btn, #mobile-menu).
 */

/** Añade la clase `scrolled` (sombra) cuando se baja más de 40 px. */
export function initNavbarScroll(): void {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const update = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/** Abre/cierra el menú de móvil con el botón hamburguesa. */
export function initMobileMenu(): void {
  const boton = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!boton || !menu) return;

  boton.addEventListener('click', () => {
    const oculto = menu.classList.toggle('hidden');
    boton.setAttribute('aria-expanded', String(!oculto));
  });
}
