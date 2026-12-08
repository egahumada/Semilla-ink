/**
 * Cloudflare Worker para SEMILLA.INK
 * - Sirve el sitio estático vía env.ASSETS
 * - Expone GET /api/health (estado sin exponer secretos)
 * - Expone POST /api/cotizar (validación, anti-spam, deduplicación, Resend y WhatsApp Business Cloud API)
 */

const ALLOWED_ORIGINS = new Set([
  'https://semilla-ink.egahumada.workers.dev',
  'https://semilla.ink',
  'https://www.semilla.ink',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
  'http://127.0.0.1:8787',
  'http://localhost:8787'
]);

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_SEC = 600;
const DEDUP_WINDOW_SEC = 300;
const MAX_BODY_BYTES = 32768;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatChileDateTime(date = new Date()) {
  return new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    dateStyle: 'medium',
    timeStyle: 'medium'
  }).format(date);
}

function isAllowedOrigin(request) {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const reqUrl = new URL(request.url);
    return origin === reqUrl.origin;
  } catch {
    return false;
  }
}

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function checkRateLimit(ip) {
  if (!ip || typeof caches === 'undefined' || !caches.default) {
    return { allowed: true };
  }
  const bucket = Math.floor(Date.now() / (RATE_LIMIT_WINDOW_SEC * 1000));
  const key = `https://ratelimit.semilla.ink/${encodeURIComponent(ip)}/${bucket}`;
  const cacheReq = new Request(key);
  const cached = await caches.default.match(cacheReq);
  let count = 0;
  if (cached) {
    const body = await cached.json().catch(() => ({ count: 0 }));
    count = Number(body.count || 0);
  }
  if (count >= RATE_LIMIT_MAX) {
    return { allowed: false, count };
  }
  await caches.default.put(
    cacheReq,
    new Response(JSON.stringify({ count: count + 1 }), {
      headers: { 'Cache-Control': `public, max-age=${RATE_LIMIT_WINDOW_SEC}` }
    })
  );
  return { allowed: true, count: count + 1 };
}

async function checkDedup(keyHash) {
  if (!keyHash || typeof caches === 'undefined' || !caches.default) return null;
  const cacheReq = new Request(`https://dedup.semilla.ink/${keyHash}`);
  const hit = await caches.default.match(cacheReq);
  if (!hit) return null;
  return hit.json().catch(() => null);
}

async function storeDedup(keyHash, record) {
  if (!keyHash || typeof caches === 'undefined' || !caches.default) return;
  const cacheReq = new Request(`https://dedup.semilla.ink/${keyHash}`);
  await caches.default.put(
    cacheReq,
    new Response(JSON.stringify(record), {
      headers: { 'Cache-Control': `public, max-age=${DEDUP_WINDOW_SEC}` }
    })
  );
}

function validatePayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Formato de solicitud inválido.' };
  }

  const website = String(raw.website || '').trim();
  if (website.length > 0) {
    return { ok: false, spam: 'honeypot', error: 'Solicitud rechazada por validación anti-spam.' };
  }

  if (raw.startedAt !== undefined) {
    const elapsed = Date.now() - Number(raw.startedAt);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 1500) {
      return { ok: false, spam: 'too_fast', error: 'Envío demasiado rápido. Por favor, revisa tus datos e inténtalo de nuevo.' };
    }
  }

  const nombre = String(raw.nombre || '').trim();
  const negocio = String(raw.negocio || '').trim();
  const email = String(raw.email || '').trim().toLowerCase();
  const telefono = String(raw.telefono || '').trim();
  const tipoPagina = String(raw.tipoPagina || '').trim();
  const presupuesto = String(raw.presupuesto || '').trim();
  const descripcion = String(raw.descripcion || '').trim();
  const submissionId = String(raw.submissionId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);

  if (nombre.length < 2 || nombre.length > 100) {
    return { ok: false, error: 'Ingresa un nombre válido (2 a 100 caracteres).' };
  }
  if (negocio.length < 2 || negocio.length > 120) {
    return { ok: false, error: 'Ingresa el nombre del negocio (2 a 120 caracteres).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }
  const phoneDigits = telefono.replace(/\D/g, '');
  if (phoneDigits.length < 8 || phoneDigits.length > 15 || telefono.length > 25) {
    return { ok: false, error: 'Ingresa un teléfono o WhatsApp válido.' };
  }
  if (tipoPagina.length < 2 || tipoPagina.length > 120) {
    return { ok: false, error: 'Selecciona el servicio solicitado.' };
  }
  if (presupuesto.length < 2 || presupuesto.length > 120) {
    return { ok: false, error: 'Selecciona un rango de presupuesto estimado.' };
  }
  if (descripcion.length < 12 || descripcion.length > 3000) {
    return { ok: false, error: 'Describe tu proyecto (entre 12 y 3000 caracteres).' };
  }

  return {
    ok: true,
    data: {
      nombre,
      negocio,
      email,
      telefono,
      tipoPagina,
      presupuesto,
      descripcion,
      submissionId: submissionId || crypto.randomUUID()
    }
  };
}

async function sendEmailViaResend(env, quote, receivedAt) {
  const apiKey = String(env.RESEND_API_KEY || '').trim();
  if (!apiKey) {
    return { status: 'not_configured', sent: false, error: 'RESEND_API_KEY no configurada en Cloudflare.' };
  }

  const fromEmail = String(env.RESEND_FROM_EMAIL || 'Semilla.ink <onboarding@resend.dev>').trim();
  const toEmail = String(env.NOTIFY_EMAIL_TO || 'egahumada@gmail.com').trim();
  const subject = `Nueva cotización Semilla.ink — ${quote.negocio} (${quote.nombre})`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; background:#171717; color:#FFFFFF; padding:28px; border-radius:12px; max-width:640px;">
      <p style="margin:0 0 8px; color:#FF4B19; font-size:12px; letter-spacing:1.5px; text-transform:uppercase; font-weight:bold;">
        SEMILLA.INK · NUEVA COTIZACIÓN
      </p>
      <h1 style="margin:0 0 18px; font-size:22px; color:#FFFFFF;">
        ${escapeHtml(quote.negocio)}
      </h1>
      <table style="width:100%; border-collapse:collapse; font-size:14px;">
        <tr><td style="padding:8px 0; color:#A6A6A6; width:175px;">Nombre:</td><td style="padding:8px 0; color:#FFFFFF;"><strong>${escapeHtml(quote.nombre)}</strong></td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Negocio:</td><td style="padding:8px 0; color:#FFFFFF;">${escapeHtml(quote.negocio)}</td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Correo electrónico:</td><td style="padding:8px 0; color:#FFFFFF;"><a href="mailto:${escapeHtml(quote.email)}" style="color:#FF4B19;">${escapeHtml(quote.email)}</a></td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Teléfono:</td><td style="padding:8px 0; color:#FFFFFF;">${escapeHtml(quote.telefono)}</td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Servicio solicitado:</td><td style="padding:8px 0; color:#FFFFFF;">${escapeHtml(quote.tipoPagina)}</td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Presupuesto estimado:</td><td style="padding:8px 0; color:#FFFFFF;">${escapeHtml(quote.presupuesto)}</td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Fecha y hora (Chile):</td><td style="padding:8px 0; color:#FFFFFF;">${escapeHtml(receivedAt)}</td></tr>
        <tr><td style="padding:8px 0; color:#A6A6A6;">Referencia:</td><td style="padding:8px 0; color:#A6A6A6; font-family:monospace;">${escapeHtml(quote.submissionId)}</td></tr>
      </table>
      <div style="margin-top:18px; padding:14px; background:#222222; border-left:3px solid #FF4B19; border-radius:6px;">
        <p style="margin:0 0 6px; color:#A6A6A6; font-size:12px; text-transform:uppercase;">Descripción del proyecto</p>
        <p style="margin:0; color:#FFFFFF; white-space:pre-wrap; line-height:1.5;">${escapeHtml(quote.descripcion)}</p>
      </div>
    </div>
  `;

  const text = [
    'NUEVA COTIZACIÓN — SEMILLA.INK',
    `Nombre: ${quote.nombre}`,
    `Nombre del negocio: ${quote.negocio}`,
    `Correo electrónico: ${quote.email}`,
    `Teléfono: ${quote.telefono}`,
    `Servicio solicitado: ${quote.tipoPagina}`,
    `Presupuesto estimado: ${quote.presupuesto}`,
    `Fecha y hora de recepción (Chile): ${receivedAt}`,
    `Referencia: ${quote.submissionId}`,
    '',
    'Descripción del proyecto:',
    quote.descripcion
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: quote.email,
      subject,
      html,
      text
    })
  });

  const respBody = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      status: 'failed',
      sent: false,
      httpStatus: response.status,
      error: respBody.message || respBody.name || `Resend HTTP ${response.status}`
    };
  }

  return {
    status: 'sent',
    sent: true,
    id: respBody.id || null
  };
}

async function sendWhatsAppNotification(env, quote) {
  const token = String(env.WHATSAPP_TOKEN || '').trim();
  const phoneNumberId = String(env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const recipient = String(env.WHATSAPP_TO || '56932295088').replace(/\D/g, '');

  if (!token || !phoneNumberId || !recipient) {
    return {
      status: 'not_configured',
      sent: false,
      error: 'WHATSAPP_TOKEN o WHATSAPP_PHONE_NUMBER_ID no configurados en Cloudflare.'
    };
  }

  const templateName = String(env.WHATSAPP_TEMPLATE_NAME || '').trim();
  const templateLang = String(env.WHATSAPP_TEMPLATE_LANG || 'es').trim();
  const summaryShort = quote.descripcion.length > 240
    ? `${quote.descripcion.slice(0, 237)}...`
    : quote.descripcion;

  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: quote.nombre.slice(0, 80) },
                { type: 'text', text: quote.tipoPagina.slice(0, 80) },
                { type: 'text', text: quote.negocio.slice(0, 80) },
                { type: 'text', text: summaryShort }
              ]
            }
          ]
        }
      }
    : {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: {
          preview_url: false,
          body: [
            '*Nueva cotización — Semilla.ink*',
            `Cliente: ${quote.nombre}`,
            `Negocio: ${quote.negocio}`,
            `Servicio: ${quote.tipoPagina}`,
            `Presupuesto: ${quote.presupuesto}`,
            `Tel: ${quote.telefono} | Email: ${quote.email}`,
            `Resumen: ${summaryShort}`
          ].join('\n')
        }
      };

  const apiUrl = `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`;
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const respBody = await response.json().catch(() => ({}));
  if (!response.ok) {
    const metaErr = (respBody && respBody.error && respBody.error.message) || `WhatsApp API HTTP ${response.status}`;
    return {
      status: 'failed',
      sent: false,
      httpStatus: response.status,
      error: metaErr
    };
  }

  return {
    status: 'sent',
    sent: true,
    id: (respBody.messages && respBody.messages[0] && respBody.messages[0].id) || null
  };
}

async function handleHealth(env) {
  const emailConfigured = Boolean(String(env.RESEND_API_KEY || '').trim());
  const whatsappConfigured = Boolean(
    String(env.WHATSAPP_TOKEN || '').trim() &&
    String(env.WHATSAPP_PHONE_NUMBER_ID || '').trim()
  );
  const whatsappMode = String(env.WHATSAPP_TEMPLATE_NAME || '').trim() ? 'template' : 'text';

  return jsonResponse({
    ok: true,
    service: 'semilla-ink-worker',
    channels: {
      emailConfigured,
      whatsappConfigured,
      whatsappMode
    }
  });
}

async function handleQuotePost(request, env) {
  if (!isAllowedOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Origen no autorizado.' }, 403);
  }

  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.includes('application/json')) {
    return jsonResponse({ ok: false, error: 'Se requiere Content-Type: application/json.' }, 415);
  }

  const rawText = await request.text();
  if (rawText.length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: 'La solicitud excede el tamaño máximo permitido.' }, 413);
  }

  let rawJson;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    return jsonResponse({ ok: false, error: 'JSON inválido en la solicitud.' }, 400);
  }

  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
  const rate = await checkRateLimit(clientIp);
  if (!rate.allowed) {
    console.warn(JSON.stringify({ event: 'rate_limit_exceeded', ip: clientIp }));
    return jsonResponse(
      { ok: false, error: 'Has enviado varias solicitudes seguidas. Espera unos minutos e inténtalo de nuevo.' },
      429
    );
  }

  const validation = validatePayload(rawJson);
  if (!validation.ok) {
    if (validation.spam) {
      console.warn(JSON.stringify({ event: 'anti_spam_blocked', reason: validation.spam, ip: clientIp }));
    }
    return jsonResponse({ ok: false, error: validation.error }, 400);
  }

  const quote = validation.data;
  const dedupInput = `${quote.submissionId}|${quote.email}|${quote.tipoPagina}|${quote.descripcion}`;
  const dedupHash = await sha256Hex(dedupInput);
  const existing = await checkDedup(dedupHash);
  if (existing) {
    console.log(JSON.stringify({ event: 'cotizacion_deduplicated', submissionId: quote.submissionId }));
    return jsonResponse({
      ok: true,
      deduplicated: true,
      submissionId: existing.submissionId,
      receivedAt: existing.receivedAt,
      channels: existing.channels
    });
  }

  const receivedAt = formatChileDateTime(new Date());

  const [emailRes, whatsappRes] = await Promise.allSettled([
    sendEmailViaResend(env, quote, receivedAt),
    sendWhatsAppNotification(env, quote)
  ]);

  const emailChannel =
    emailRes.status === 'fulfilled'
      ? emailRes.value
      : { status: 'failed', sent: false, error: emailRes.reason?.message || 'Error inesperado en Resend' };

  const whatsappChannel =
    whatsappRes.status === 'fulfilled'
      ? whatsappRes.value
      : { status: 'failed', sent: false, error: whatsappRes.reason?.message || 'Error inesperado en WhatsApp API' };

  console.log(
    JSON.stringify({
      event: 'cotizacion_processed',
      submissionId: quote.submissionId,
      receivedAt,
      emailStatus: emailChannel.status,
      emailError: emailChannel.error || null,
      whatsappStatus: whatsappChannel.status,
      whatsappError: whatsappChannel.error || null
    })
  );

  if (!emailChannel.sent) {
    const statusCode = emailChannel.status === 'not_configured' ? 503 : 502;
    return jsonResponse(
      {
        ok: false,
        submissionId: quote.submissionId,
        error:
          emailChannel.status === 'not_configured'
            ? 'El sistema de correo (Resend) aún no está configurado en Cloudflare.'
            : 'No fue posible enviar la notificación por correo en este momento.',
        channels: {
          email: emailChannel.status,
          whatsapp: whatsappChannel.status
        }
      },
      statusCode
    );
  }

  const channelsSummary = {
    email: emailChannel.status,
    whatsapp: whatsappChannel.status
  };

  await storeDedup(dedupHash, {
    submissionId: quote.submissionId,
    receivedAt,
    channels: channelsSummary
  });

  return jsonResponse({
    ok: true,
    submissionId: quote.submissionId,
    receivedAt,
    channels: channelsSummary
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return handleHealth(env);
    }

    if (url.pathname === '/api/cotizar') {
      if (request.method === 'POST') {
        return handleQuotePost(request, env);
      }
      return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  }
};
