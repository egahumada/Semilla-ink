/**
 * Configuración pública de contacto y cotizaciones — SEMILLA.INK
 * ---------------------------------------------------------------------------
 * Solo contiene datos públicos de contacto y ruta de API relativa.
 * Todas las credenciales privadas (Resend, WhatsApp Cloud API) viven como
 * secretos y variables de entorno en Cloudflare Workers.
 */
window.SEMILLA_CONFIG = {
  whatsappNumber: '56932295088',
  whatsappDisplay: '+56 9 3229 5088',
  whatsappUrl: 'https://wa.me/56932295088',
  whatsappPrefillMessage: 'Hola Semilla.ink, me gustaría cotizar una página web para mi negocio.',

  emailAddress: 'egahumada@gmail.com',
  emailDisplay: 'egahumada@gmail.com',

  // Endpoint atendido por Cloudflare Worker (src/worker.js)
  formEndpoint: '/api/cotizar',

  // URL pública de Master Chill cuando esté publicado (opcional)
  masterChillUrl: ''
};
