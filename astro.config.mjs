// =====================================================================
// astro.config.mjs — Configuración general del proyecto SCATUR (Astro)
// Qué hace: activa Tailwind CSS 4 mediante su plugin de Vite.
// Por qué: reemplaza al <script src="cdn.tailwindcss.com"> que usábamos
//          en los HTML (el CDN es solo para pruebas, no para producción).
// =====================================================================
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  site: 'https://alexiscundir.github.io',
  base: '/scatur',
});
