// =====================================================================
// types.ts — Interfaces compartidas por los archivos de datos y por los
//            componentes que los muestran. Un solo lugar para los "moldes".
// =====================================================================
import type { IconName } from '@/assets/icons/index';

/** Cifra destacada de la barra de estadísticas (ej. "+500" / "Viajeros felices"). */
export interface Estadistica {
  valor: string;
  etiqueta: string;
}

/** Empresa aliada que aparece en el marquee de logos. */
export interface Aliado {
  nombre: string;
  /** Ruta del logo dentro de /public (ej. "/logos/AGB.svg"). */
  logo: string;
}

/** Tarjeta con icono, título y texto (sirve para "Por qué elegirnos" y "Pilares"). */
export interface Pilar {
  icono: IconName;
  titulo: string;
  descripcion: string;
  /** Clases del icono si no es el tamaño por defecto (w-7 h-7). */
  claseIcono?: string;
  /**
   * Icono de colores a todo color (archivo de /public/iconos/, ej. "hoteles.svg").
   * Si se indica, reemplaza al `icono` monocromo y se muestra sin círculo de fondo.
   */
  imagen?: string;
}

/** Destino frecuente (carrusel de inicio): apunta a un paquete de data/paquetes.ts. */
export interface DestinoFrecuente {
  /** slug del paquete (ej. "sb001", "uyuni-express"). */
  slug: string;
  /** Texto de la insignia sobre la foto. Omitir para no mostrarla. */
  insignia?: string;
}

/** Dónde se publicó originalmente la opinión (decide el icono del enlace). */
export type FuenteTestimonio = 'facebook' | 'instagram' | 'whatsapp' | 'google' | 'otra';

/** Opinión de un viajero. */
export interface Testimonio {
  nombre: string;
  lugar: string;
  texto: string;
  /** Estrellas llenas, de 1 a 5. */
  estrellas: 1 | 2 | 3 | 4 | 5;
  /** Dónde la dejó (opcional). */
  fuente?: FuenteTestimonio;
  /** Enlace a la publicación original (opcional): da credibilidad. */
  enlace?: string;
  /** Poner false para guardarla sin mostrarla en inicio. */
  destacado?: boolean;
}

/** Integrante del equipo (página Nosotros). */
export interface MiembroEquipo {
  nombre: string;
  cargo: string;
  ubicacion: string;
  descripcion: string;
  /** URL completa o nombre de archivo dentro de public/img/ (ej. 'equipo/maria.jpg'). */
  foto: string;
}

/** Bloque de texto de la sección oscura de Nosotros (¿Quiénes somos?, Misión…). */
export interface BloqueTexto {
  /** Icono de colores de public/iconos/ (ej. 'nuestra-mision.svg'). */
  imagen?: string;
  titulo: string;
  texto: string;
}
