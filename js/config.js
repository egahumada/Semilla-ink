/**
 * Configuración centralizada de SEMILLA.INK
 * ---------------------------------------------------------------------------
 * Completa estos campos con los datos reales antes de publicar en producción.
 * Mientras permanezcan vacíos (''), el sitio mostrará placeholders explícitos
 * y evitará publicar enlaces de contacto o envíos ficticios.
 */
window.SEMILLA_CONFIG = {
  // Número de WhatsApp en formato internacional sin '+', espacios ni guiones.
  // Ejemplo para Chile: '56912345678'
  whatsappNumber: '',
  whatsappDisplay: '[Número de WhatsApp por configurar]',
  whatsappPrefillMessage: 'Hola Semilla.ink, me gustaría cotizar una página web para mi negocio.',

  // Correo oficial del estudio.
  // Ejemplo: 'hola@semilla.ink'
  emailAddress: '',
  emailDisplay: '[Correo electrónico por configurar]',

  // Endpoint real para recibir el formulario de cotización (POST JSON).
  // Compatible con Cloudflare Pages Functions (/api/cotizar), Cloudflare Workers o Formspree.
  formEndpoint: '',

  // URL pública de Master Chill cuando esté publicado (opcional).
  masterChillUrl: ''
};
