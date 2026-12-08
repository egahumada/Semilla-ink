# SEMILLA.INK — Estudio de diseño y desarrollo web

Sitio comercial y portafolio digital de **Semilla.ink**, orientado a negocios, emprendimientos, profesionales y pequeñas empresas en Chile.

## Estructura del proyecto

- `index.html` — Página principal con Inicio, Servicios, Portafolio, Cómo trabajamos, Planes y Contacto.
- `404.html` — Página personalizada de error 404.
- `robots.txt` y `sitemap.xml` — Configuración SEO básica (actualizar con el dominio final antes de publicar).
- `_headers` — Cabeceras de seguridad y caché compatibles con Cloudflare Pages.
- `assets/brand/` — Logotipos SVG sobre fondo claro y oscuro, símbolo geométrico, favicons y Open Graph.
- `assets/images/` — Imágenes WebP optimizadas para Master Chill (proyecto propio) y las 3 demostraciones conceptuales.
- `css/` — Tokens de diseño (`tokens.css`), base (`base.css`), layout (`layout.css`), componentes (`components.css`) y secciones (`sections.css`).
- `js/` — Configuración (`config.js`), visor de portafolio (`portfolio.js`), contacto y formulario (`contact.js`), e interacciones generales (`main.js`).

## Ejecutar localmente

Desde la carpeta `semilla-ink`:

```powershell
py -m http.server 4173
```

Luego abrir en el navegador: `http://localhost:4173`

## Configuración pendiente antes de publicar

Editar `js/config.js`:

1. **`whatsappNumber`**: ingresar el número real en formato internacional sin `+` (ej. `'56912345678'`).
2. **`emailAddress`**: ingresar el correo oficial del estudio (ej. `'hola@semilla.ink'`).
3. **`formEndpoint`**: conectar un endpoint real para recibir cotizaciones vía `POST` JSON (por ejemplo, una Cloudflare Pages Function en `/api/cotizar`, un Cloudflare Worker o Formspree). Mientras permanezca vacío, el formulario valida los datos y permite copiar el resumen sin simular envíos.
4. **`masterChillUrl`** (opcional): URL pública de Master Chill cuando esté desplegado.
5. En `robots.txt`, `sitemap.xml` e `index.html`, confirmar la URL final del dominio si es distinta de `https://semilla.ink`.
