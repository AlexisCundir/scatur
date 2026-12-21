// =====================================================================
// site.ts — Datos generales de SCATUR en UN solo lugar
// Qué hace: guarda teléfono, correo, dirección, redes sociales y enlaces
//           de servicios. Header, Footer, formularios y mascota los leen
//           de aquí, así que para cambiar un dato basta editarlo AQUÍ.
// =====================================================================
import type { IconName } from "@/assets/icons/index";

export const site = {
  nombre: 'SCATUR',

  // Número de WhatsApp SIN "+" ni espacios (formato que pide wa.me)
  whatsappNumero: '59163162160',
  telefonoVisible: '+591 63162160',
  email: 'scatur.bolivian@gmail.com',
  direccion: 'Zona Central, calle Tarija #238, entre Linares y Murillo, La Paz',

  // Enlace "Ver en Mapa" del footer.
  mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Calle+Tarija+238+La+Paz+Bolivia',

  // TODO(SCATUR): reemplazar por las URLs REALES de las redes (observación del cliente).
  // Los que dicen "PENDIENTE" son marcadores: no son las cuentas oficiales.
  redes: {
    facebook: 'https://www.facebook.com/scaturbolivia',
    instagram: 'https://www.instagram.com/scatur.bolivian',
    tiktok: 'https://www.tiktok.com/@scaturoficial',
  },

  // Imagen de la mascota (se coloca en /public/mascota/). Cambiar el nombre si el archivo es otro.
  // Cotizador "Mi viaje": URL del sistema (Nest/Next) que recibirá la cotización en JSON (POST).
  // Vacío = solo se abre WhatsApp. Ejemplo: 'https://api.scatur.com/cotizaciones'
  cotizadorEndpoint: '',

  mascotaSrc: '/mascota/scaturito-reposo.webp',
};

// Enlace directo a WhatsApp con un mensaje opcional ya escrito
export function enlaceWhatsApp(mensaje = ''): string {
  const base = `https://wa.me/${site.whatsappNumero}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

// Servicios: menú "Servicios" (Header), lista del Footer y tarjetas del carrusel de inicio.
export interface Servicio {
  nombre: string;
  href: string;
  icono: IconName;
  /** Texto corto de la tarjeta de inicio. */
  descripcion: string;
  /** Icono de colores (archivo de /public/iconos/) para la tarjeta de inicio. El menú sigue usando `icono`. */
  imagen?: string;
}

export const servicios: Servicio[] = [
  {
    nombre: 'Paquetes Turísticos',
    href: '/paquetes',
    icono: 'package',
    imagen: 'agencia-de-viajes-y-turismo.svg',
    descripcion: 'Experiencias personalizadas desde un día hasta circuitos internacionales.',
  },
  {
    nombre: 'Boletos Aéreos',
    href: '/boletos-aereos',
    icono: 'plane',
    imagen: 'companias-aereas.svg',
    descripcion: 'Vuelos nacionales e internacionales a las mejores tarifas del mercado.',
  },
  {
    nombre: 'Cruceros',
    href: '/cruceros',
    icono: 'ship',
    imagen: 'crucero.svg',
    descripcion: 'Reserva todo tipo de cruceros en el destino que prefieras.',
  },
  {
    nombre: 'Asistencia al Viajero',
    href: '/asistencia-viajero',
    icono: 'shield',
    imagen: 'seguro-de-asistencia-al-viajero.svg',
    descripcion: 'Cobertura y soporte integral para viajar con total tranquilidad.',
  },
  {
    nombre: 'Asesoramiento en Visa',
    href: '/visa',
    icono: 'credit-card',
    imagen: 'embajadas.svg',
    descripcion: 'Te guiamos en el proceso de visas para que no tengas contratiempos.',
  },
];

// Idiomas del selector. Solo "es" está activo; el resto se habilita al traducir.
export const idiomas = [
  { codigo: 'es', nombre: 'Español', activo: true },
  { codigo: 'en', nombre: 'English', activo: false },
  { codigo: 'pt', nombre: 'Português', activo: false },
  { codigo: 'fr', nombre: 'Français', activo: false },
];

// Redes: icono + enlace + texto accesible
export const redesSociales: { nombre: string; icono: IconName; href: string }[] = [
  { nombre: 'WhatsApp', icono: 'whatsapp', href: enlaceWhatsApp() },
  { nombre: 'Facebook', icono: 'facebook', href: site.redes.facebook },
  { nombre: 'Instagram', icono: 'instagram', href: site.redes.instagram },
  { nombre: 'TikTok', icono: 'tiktok', href: site.redes.tiktok },
];
