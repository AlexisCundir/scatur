// =====================================================================
// site.ts — Datos generales de SCATUR en UN solo lugar
// Qué hace: guarda teléfono, correo, dirección, redes sociales y enlaces
//           de servicios. Header, Footer, formularios y mascota los leen
//           de aquí, así que para cambiar un dato basta editarlo AQUÍ.
// =====================================================================

export const site = {
  nombre: 'SCATUR',

  // Número de WhatsApp SIN "+" ni espacios (formato que pide wa.me)
  whatsappNumero: '59169846888',
  telefonoVisible: '+591 69846888',
  email: 'scatur.bolivian@gmail.com',
  direccion: 'Zona Central, calle Tarija #238, entre Linares y Murillo, La Paz',

  // Enlace "Ver en Mapa" del footer.
  mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Calle+Tarija+238+La+Paz+Bolivia',

  // TODO(SCATUR): reemplazar por las URLs REALES de las redes (observación del cliente).
  // Los que dicen "PENDIENTE" son marcadores: no son las cuentas oficiales.
  redes: {
    facebook: 'https://www.facebook.com/PENDIENTE-scatur',
    instagram: 'https://www.instagram.com/PENDIENTE-scatur',
    tiktok: 'https://www.tiktok.com/@PENDIENTE-scatur',
  },

  // Imagen de la mascota (se coloca en /public/mascota/). Cambiar el nombre si el archivo es otro.
  mascotaSrc: '/mascota/mascota.svg',
};

// Enlace directo a WhatsApp con un mensaje opcional ya escrito
export function enlaceWhatsApp(mensaje = ''): string {
  const base = `https://wa.me/${site.whatsappNumero}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

// Servicios del menú "Servicios" (Header) y de la lista del Footer.
// Cruceros y Visa aún no tienen página propia: por ahora van a /contacto.
export const servicios = [
  { nombre: 'Paquetes Turísticos', href: '/paquetes', icono: '/icons/icono-paquetes.svg' },
  { nombre: 'Boletos Aéreos', href: '/boletos-aereos', icono: '/icons/icono-boletos.svg' },
  { nombre: 'Cruceros', href: '/contacto', icono: '/icons/icono-cruceros.svg' },
  { nombre: 'Asistencia al Viajero', href: '/asistencia-viajero', icono: '/icons/icono-asistencia.svg' },
  { nombre: 'Asesoramiento en Visa', href: '/contacto', icono: '/icons/icono-visa.svg' },
];

// Idiomas del selector. Solo "es" está activo; el resto se habilita al traducir.
export const idiomas = [
  { codigo: 'es', nombre: 'Español', activo: true },
  { codigo: 'en', nombre: 'English', activo: false },
  { codigo: 'pt', nombre: 'Português', activo: false },
  { codigo: 'fr', nombre: 'Français', activo: false },
];
