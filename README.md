# SEMILLA.INK — Estudio de diseño y desarrollo web

Sitio comercial y portafolio de **Semilla.ink**, diseñado para negocios, emprendimientos, profesionales y pequeñas empresas en Chile.

URL pública: `https://semilla-ink.egahumada.workers.dev/`

## Estructura del proyecto

- `index.html` — Página principal con Inicio, Servicios, Portafolio, Cómo trabajamos, Planes y Contacto directo.
- `404.html` — Página personalizada de error 404.
- `_headers` — Cabeceras de seguridad y caché para Cloudflare.
- `robots.txt` y `sitemap.xml` — Configuración SEO básica.
- `assets/brand/` — Logotipos vectoriales originales (claro/oscuro), símbolo geométrico, favicons y Open Graph.
- `assets/images/` — Imágenes WebP optimizadas para Master Chill y las 3 demostraciones conceptuales.
- `css/` — Tokens (`tokens.css`), base (`base.css`), layout (`layout.css`), componentes (`components.css`) y secciones (`sections.css`).
- `js/` — Configuración de contacto (`config.js`), enlaces directos y contexto (`contact.js`), visor de portafolio (`portfolio.js`) e interacciones (`main.js`).

## Contacto directo

Los datos oficiales se gestionan en `js/config.js`:

- **WhatsApp:** `+56 9 3229 5088` (`https://wa.me/56932295088`)
- **Correo electrónico:** `egahumada@gmail.com` (`mailto:egahumada@gmail.com`)

No utiliza backend, base de datos ni dependencias externas de pago.

## Ejecutar localmente

```powershell
py -m http.server 4173
```

Luego abrir `http://localhost:4173`.
