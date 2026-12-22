// =====================================================================
// pilares.ts — Tarjetas con icono + título + texto
//   porQueElegirnos  → sección "¿Por qué reservar con nosotros?" (inicio)
//   pilaresNosotros  → sección "Lo que nos define" (nosotros)
// `icono` = nombre de src/assets/icons/index.ts (monocromo).
// `imagen` = icono de colores de /public/iconos/; si existe, se usa en lugar de `icono`.
// =====================================================================
import type { Pilar } from '@/data/types';

export const porQueElegirnos: Pilar[] = [
  {
    icono: 'check-circle',
    imagen: 'excelencia.svg',
    titulo: 'Calidad',
    descripcion: 'Garantizamos excelencia en cada detalle de tu viaje.',
  },
  {
    icono: 'user',
    imagen: 'servicio-personalizado.svg',
    titulo: 'Servicios Personalizados',
    descripcion: 'Nos adaptamos a tus necesidades para una experiencia única.',
  },
  {
    icono: 'calendar',
    imagen: 'software.svg',
    titulo: 'Flexibilidad',
    descripcion: 'Cambia, ajusta o reprograma tus planes sin complicaciones.',
  },
  {
    icono: 'layers',
    imagen: 'guia-turistica.svg',
    titulo: 'Guías Certificados',
    descripcion: 'Expertos locales que garantizan experiencias auténticas y seguras.',
  },
  {
    icono: 'discount',
    imagen: 'fondos-de-promocion-turistica.svg',
    titulo: 'Descuentos Exclusivos',
    descripcion: 'Accede a tarifas especiales y ahorra en tus aventuras.',
    claseIcono: 'w-10 h-10',
  },
];

export const pilaresNosotros: Pilar[] = [
  {
    icono: 'check-circle',
    imagen: 'excelencia.svg',
    titulo: 'Excelencia',
    descripcion: 'Nos comprometemos a superar las expectativas en cada detalle del viaje.',
  },
  {
    icono: 'globe',
    imagen: 'alcance-global.svg',
    titulo: 'Alcance Global',
    descripcion: 'Conectamos a Bolivia con el mundo a través de destinos nacionales e internacionales.',
  },
  {
    icono: 'users',
    imagen: 'servicio-personalizado.svg',
    titulo: 'Servicio Personalizado',
    descripcion: 'Cada cliente es único. Diseñamos experiencias adaptadas a sus necesidades.',
  },
  {
    icono: 'shield',
    imagen: 'confianza-y-seguridad.svg',
    titulo: 'Confianza & Seguridad',
    descripcion: 'Más de 20 años de trayectoria respaldan cada servicio que brindamos.',
  },
  {
    icono: 'home',
    imagen: 'raices-bolivianas.svg',
    titulo: 'Raíces Bolivianas',
    descripcion: 'Orgullosamente locales, con conocimiento profundo de cada rincón del país.',
  },
  {
    icono: 'history-forward',
    imagen: 'turismo-sostenible.svg',
    titulo: 'Turismo Sostenible',
    descripcion: 'Contribuimos al desarrollo de comunidades locales y al cuidado del medio ambiente.',
  },
];
