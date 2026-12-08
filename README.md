# SEMILLA.INK — Estudio de diseño y desarrollo web

Sitio comercial, portafolio y sistema de cotizaciones de **Semilla.ink**, diseñado para negocios, emprendimientos, profesionales y pequeñas empresas en Chile.

URL pública en Cloudflare Workers: `https://semilla-ink.egahumada.workers.dev/`

---

## 1. Arquitectura del proyecto

El proyecto combina un **sitio estático liviano** (HTML, CSS y JavaScript puro) con un **Cloudflare Worker con Static Assets** que sirve los archivos públicos y procesa el backend de cotizaciones en la misma URL:

- `index.html` y `404.html` — Sitio principal y página 404 personalizada.
- `css/` — Sistema de diseño (`tokens.css`, `base.css`, `layout.css`, `components.css`, `sections.css`).
- `js/config.js` — Datos públicos de contacto (`+56 9 3229 5088`, `egahumada@gmail.com`) y ruta relativa `/api/cotizar`.
- `js/contact.js` — Enlaces reales de WhatsApp/correo, validación de formulario, clave de deduplicación (`submissionId`), protección contra pérdida de datos en errores y respaldo directo por WhatsApp si falla el envío.
- `js/portfolio.js` y `js/main.js` — Filtros, visor interactivo de demostraciones, menú móvil y animaciones.
- `wrangler.jsonc` y `.assetsignore` — Configuración de Cloudflare Workers con Static Assets (`run_worker_first: ["/api/*"]`, `not_found_handling: "404-page"`).
- `src/worker.js` — Backend serverless con:
  - `GET /api/health` — Estado de disponibilidad e integraciones activas (sin exponer secretos).
  - `POST /api/cotizar` — Validación en servidor, anti-spam (honeypot, tiempo mínimo, control de origen y límite de tasa por IP), deduplicación de 5 minutos por `submissionId`, envío de correo vía **Resend** y notificación vía **WhatsApp Business Cloud API**.

---

## 2. Configuración del formulario y protección anti-spam

El formulario solicita:
- Nombre
- Nombre del negocio
- Correo electrónico
- Teléfono / WhatsApp
- Servicio solicitado
- Presupuesto estimado (rangos referenciales en CLP)
- Descripción del proyecto

Medidas implementadas:
- **Anti-spam:** campo trampa oculto (`website`), validación de tiempo mínimo de llenado (`startedAt`), verificación de origen (`Origin`) y límite de 5 envíos cada 10 minutos por IP (`CF-Connecting-IP`).
- **Deduplicación:** cada solicitud genera un `submissionId` único cacheado por 5 minutos en Cloudflare Cache API para evitar avisos repetidos ante reintentos o doble clic.
- **Sin pérdida de datos:** si ocurre un error de red o falta configurar credenciales en Cloudflare, el formulario mantiene intactos todos los datos ingresados y ofrece enviar por WhatsApp directo o copiar el resumen.

---

## 3. Variables de entorno y secretos en Cloudflare

Configura estas variables en **Cloudflare Dashboard → Workers & Pages → `semilla-ink` → Settings → Variables and Secrets** (nunca las escribas en el código ni las subas a GitHub):

| Nombre | Tipo en Cloudflare | Obligatoria | Descripción |
| :--- | :--- | :--- | :--- |
| `RESEND_API_KEY` | **Secret** | Sí (para correo) | API Key privada generada en Resend. |
| `RESEND_FROM_EMAIL` | Variable / Secret | Recomendada | Remitente verificado (ej. `Semilla.ink <cotizaciones@tudominio.cl>`). Si se omite, usa `Semilla.ink <onboarding@resend.dev>` para pruebas hacia tu propio correo de cuenta Resend. |
| `NOTIFY_EMAIL_TO` | Variable (`wrangler.jsonc`) | Sí | Destinatario de avisos (`egahumada@gmail.com`). |
| `WHATSAPP_TOKEN` | **Secret** | Opcional* | Token permanente de System User en Meta Business para WhatsApp Cloud API. |
| `WHATSAPP_PHONE_NUMBER_ID` | Variable / Secret | Opcional* | ID del número emisor en Meta WhatsApp Manager. |
| `WHATSAPP_TO` | Variable (`wrangler.jsonc`) | Opcional* | Número receptor sin `+` (`56932295088`). |
| `WHATSAPP_TEMPLATE_NAME` | Variable | Recomendada si usas WhatsApp | Nombre de plantilla aprobada en Meta (ej. `nueva_cotizacion_semilla`). |
| `WHATSAPP_TEMPLATE_LANG` | Variable (`wrangler.jsonc`) | Opcional | Código de idioma de la plantilla (por defecto `es`). |

*\*El aviso por correo electrónico funciona de forma independiente aunque WhatsApp aún no esté activado.*

---

## 4. Configuración de Resend (Correos)

1. Crea una cuenta en [resend.com](https://resend.com) usando idealmente `egahumada@gmail.com` (así el remitente de prueba `onboarding@resend.dev` puede enviarte correos de prueba de inmediato).
2. Ve a **API Keys → Create API Key** (permiso *Sending access*) y copia la clave (`re_...`).
3. En Cloudflare Dashboard, agrégala como **Secret** con el nombre `RESEND_API_KEY`.
4. **Para producción con dominio propio:** en Resend ve a **Domains → Add Domain**, agrega los registros DNS (`SPF`, `DKIM`) de tu dominio y luego configura `RESEND_FROM_EMAIL` en Cloudflare (ej. `Semilla.ink <cotizaciones@semilla.ink>`).

---

## 5. Configuración de WhatsApp Business Cloud API

Meta exige una cuenta empresarial para enviar notificaciones automáticas:

1. Crea o abre tu portafolio en **Meta Business Suite** (`business.facebook.com`).
2. En **Meta for Developers** (`developers.facebook.com`), crea una app de tipo **Business** y agrega el producto **WhatsApp**.
3. Vincula o registra un número habilitado para la API (distinto al número que ya uses en la app móvil estándar de WhatsApp, o usando el número de prueba de Meta para desarrollo).
4. Copia el **Phone Number ID** desde *WhatsApp → API Setup* y guárdalo en Cloudflare como `WHATSAPP_PHONE_NUMBER_ID`.
5. Genera un **token permanente** desde *Meta Business Settings → System Users* con permisos `whatsapp_business_messaging` y `whatsapp_business_management`, y guárdalo en Cloudflare como **Secret** `WHATSAPP_TOKEN`.
6. **Plantilla aprobada (recomendado fuera de ventana de 24h):** en *WhatsApp Manager → Message Templates*, crea una plantilla categoría *Utility* (ej. `nueva_cotizacion_semilla`, idioma `es`) con 4 variables en el cuerpo:
   - `{{1}}`: Nombre del cliente
   - `{{2}}`: Servicio solicitado
   - `{{3}}`: Nombre del negocio
   - `{{4}}`: Resumen de solicitud
   Luego configura `WHATSAPP_TEMPLATE_NAME` en Cloudflare. Si se omite, el Worker enviará mensaje de texto libre (útil solo dentro de ventana activa de prueba de 24 horas).

---

## 6. Despliegue y pruebas

### Despliegue automático con GitHub + Cloudflare
Cada `git push origin main` hacia `https://github.com/egahumada/Semilla-ink` dispara automáticamente la compilación y despliegue en el Worker `semilla-ink` conectado a la rama `main`.

### Ejecutar localmente (vista estática)
```powershell
py -m http.server 4173
```
Abrir `http://localhost:4173`. *(Para probar `src/worker.js` localmente con secretos de prueba en `.dev.vars`, usar `npx wrangler dev` en una máquina con Node.js).*

### Probar el backend y notificaciones en producción
1. Verificar estado de canales sin exponer secretos:
   ```powershell
   curl https://semilla-ink.egahumada.workers.dev/api/health
   ```
   Debe responder `"ok": true` y mostrar `emailConfigured: true` / `whatsappConfigured: true` según lo configurado en Cloudflare.
2. Completar el formulario en `https://semilla-ink.egahumada.workers.dev/#contacto` con datos reales de prueba y enviarlo.
3. Confirmar recepción del correo en `egahumada@gmail.com` y (si está habilitado) del mensaje automático en `+56 9 3229 5088`.
4. Para diagnosticar errores por canal, revisar **Cloudflare Dashboard → Workers & Pages → `semilla-ink` → Logs / Observability** (se registran eventos JSON `cotizacion_processed` con `emailStatus`, `emailError`, `whatsappStatus` y `whatsappError`).
