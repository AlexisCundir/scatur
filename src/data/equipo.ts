// =====================================================================
// equipo.ts — Integrantes del equipo (página Nosotros)
// TODO(SCATUR): reemplazar nombres y fotos de ejemplo por los reales.
// FOTO: pega una URL, o copia la imagen a public/img/equipo/ y escribe 'equipo/nombre.jpg'.
// Recomendado: cuadrada, ~400×400 px.
// =====================================================================
import type { MiembroEquipo } from '@/data/types';

export const equipo: MiembroEquipo[] = [
  {
    nombre: 'Carlos Mamani',
    cargo: 'Director',
    ubicacion: 'La Paz, Bolivia',
    descripcion: 'Fundador y visionario de SCATUR. Con más de 20 años en turismo boliviano.',
    foto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80',
  },
  {
    nombre: 'María Quispe',
    cargo: 'Operaciones',
    ubicacion: 'La Paz, Bolivia',
    descripcion: 'Especialista en logística y coordinación de paquetes turísticos nacionales.',
    foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80',
  },
  {
    nombre: 'Jorge Flores',
    cargo: 'Guía Senior',
    ubicacion: 'La Paz, Bolivia',
    descripcion: 'Guía certificado con especialización en Uyuni, Tiwanaku y el Lago Titicaca.',
    foto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
  },
];
