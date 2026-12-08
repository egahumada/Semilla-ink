/**
 * Canales de contacto configurables y formulario de cotización — SEMILLA.INK
 */
(function () {
  function initContactChannels() {
    const config = window.SEMILLA_CONFIG || {};
    const waBtn = document.getElementById('whatsapp-channel-btn');
    const waDisplay = document.getElementById('whatsapp-display');
    const waBadge = document.getElementById('whatsapp-status-badge');

    const emailBtn = document.getElementById('email-channel-btn');
    const emailDisplay = document.getElementById('email-display');
    const emailBadge = document.getElementById('email-status-badge');

    const feedbackBox = document.getElementById('channel-feedback');
    const footerStatus = document.getElementById('footer-contact-status');

    const cleanPhone = String(config.whatsappNumber || '').replace(/\D/g, '');
    const cleanEmail = String(config.emailAddress || '').trim();

    if (waDisplay) {
      waDisplay.textContent = cleanPhone ? `+${cleanPhone}` : (config.whatsappDisplay || '[Número de WhatsApp por configurar]');
    }
    if (waBadge) {
      waBadge.textContent = cleanPhone ? 'Disponible' : 'Por configurar';
      waBadge.className = cleanPhone ? 'badge badge--accent' : 'badge badge--pending';
    }

    if (emailDisplay) {
      emailDisplay.textContent = cleanEmail || (config.emailDisplay || '[Correo electrónico por configurar]');
    }
    if (emailBadge) {
      emailBadge.textContent = cleanEmail ? 'Disponible' : 'Por configurar';
      emailBadge.className = cleanEmail ? 'badge badge--accent' : 'badge badge--pending';
    }

    if (footerStatus) {
      if (cleanEmail) {
        footerStatus.textContent = cleanEmail;
      } else if (cleanPhone) {
        footerStatus.textContent = `WhatsApp +${cleanPhone}`;
      } else {
        footerStatus.textContent = 'Canales directos por configurar en js/config.js';
      }
    }

    function showChannelNotice(message) {
      if (!feedbackBox) return;
      feedbackBox.hidden = false;
      feedbackBox.innerHTML = message;
    }

    if (waBtn) {
      waBtn.addEventListener('click', () => {
        if (cleanPhone) {
          const text = encodeURIComponent(config.whatsappPrefillMessage || 'Hola Semilla.ink, quiero cotizar una página web.');
          window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank', 'noopener,noreferrer');
          return;
        }
        showChannelNotice(
          '<strong>WhatsApp pendiente de configurar:</strong> aún no se ha registrado un número oficial en <code>js/config.js</code> (propiedad <code>whatsappNumber</code>). Puedes usar el formulario de cotización a la derecha para detallar tu proyecto.'
        );
        const firstInput = document.getElementById('nombre');
        if (firstInput) firstInput.focus();
      });
    }

    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        if (cleanEmail) {
          const subject = encodeURIComponent('Cotización sitio web — Semilla.ink');
          window.location.href = `mailto:${cleanEmail}?subject=${subject}`;
          return;
        }
        showChannelNotice(
          '<strong>Correo pendiente de configurar:</strong> aún no se ha definido una dirección oficial en <code>js/config.js</code> (propiedad <code>emailAddress</code>). Completa el formulario de cotización para preparar tu solicitud.'
        );
        const firstInput = document.getElementById('nombre');
        if (firstInput) firstInput.focus();
      });
    }
  }

  function initQuoteForm() {
    const config = window.SEMILLA_CONFIG || {};
    const form = document.getElementById('quote-form');
    const endpointBadge = document.getElementById('form-endpoint-badge');
    const submitBtn = document.getElementById('quote-submit');
    const statusBox = document.getElementById('form-status');
    const tipoSelect = document.getElementById('tipo-pagina');

    if (!form || !submitBtn || !statusBox) return;

    const endpoint = String(config.formEndpoint || '').trim();
    if (endpointBadge) {
      endpointBadge.textContent = endpoint ? 'Envío activo' : 'Envío por configurar';
      endpointBadge.className = endpoint ? 'badge badge--accent' : 'badge badge--dark';
    }
    if (endpoint) {
      submitBtn.firstChild.textContent = 'Enviar solicitud de cotización ';
    }

    const fields = {
      nombre: {
        el: document.getElementById('nombre'),
        err: document.getElementById('error-nombre'),
        validate: (v) => (v.trim().length >= 2 ? '' : 'Ingresa tu nombre.')
      },
      negocio: {
        el: document.getElementById('negocio'),
        err: document.getElementById('error-negocio'),
        validate: (v) => (v.trim().length >= 2 ? '' : 'Indica el nombre de tu negocio o proyecto.')
      },
      email: {
        el: document.getElementById('email'),
        err: document.getElementById('error-email'),
        validate: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Ingresa un correo electrónico válido.')
      },
      tipoPagina: {
        el: tipoSelect,
        err: document.getElementById('error-tipo-pagina'),
        validate: (v) => (v.trim() ? '' : 'Selecciona el tipo de página que necesitas.')
      },
      descripcion: {
        el: document.getElementById('descripcion'),
        err: document.getElementById('error-descripcion'),
        validate: (v) => (v.trim().length >= 12 ? '' : 'Describe brevemente tu proyecto (mínimo 12 caracteres).')
      }
    };

    function validateField(key) {
      const field = fields[key];
      if (!field || !field.el || !field.err) return true;
      const msg = field.validate(field.el.value);
      field.err.textContent = msg;
      field.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      if (!field.el) return;
      field.el.addEventListener('blur', () => validateField(key));
      field.el.addEventListener('input', () => {
        if (field.el.getAttribute('aria-invalid') === 'true') {
          validateField(key);
        }
      });
    });

    window.SemillaContactPrefill = function (typeValue) {
      const contactSection = document.getElementById('contacto');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (tipoSelect && typeValue) {
        const optionExists = Array.from(tipoSelect.options).some((opt) => opt.value === typeValue);
        if (optionExists) {
          tipoSelect.value = typeValue;
          validateField('tipoPagina');
        }
      }
      setTimeout(() => {
        if (fields.nombre && fields.nombre.el) {
          fields.nombre.el.focus({ preventScroll: true });
        }
      }, 350);
    };

    document.querySelectorAll('[data-prefill-type]').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        const href = trigger.getAttribute('href');
        if (href && href.startsWith('#')) {
          event.preventDefault();
          window.SemillaContactPrefill(trigger.dataset.prefillType);
        }
      });
    });

    function buildSummaryText(payload) {
      return [
        'SOLICITUD DE COTIZACIÓN — SEMILLA.INK',
        `Nombre: ${payload.nombre}`,
        `Negocio: ${payload.negocio}`,
        `Correo: ${payload.email}`,
        `Tipo de página: ${payload.tipoPagina}`,
        `Descripción: ${payload.descripcion}`
      ].join('\n');
    }

    async function copyToClipboard(text, btn) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        btn.textContent = 'Resumen copiado';
      } catch (err) {
        btn.textContent = 'No se pudo copiar automáticamente';
      }
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      statusBox.hidden = true;

      const results = Object.keys(fields).map((key) => validateField(key));
      const firstInvalidKey = Object.keys(fields).find((_, idx) => !results[idx]);
      if (firstInvalidKey) {
        fields[firstInvalidKey].el.focus();
        return;
      }

      const payload = {
        nombre: fields.nombre.el.value.trim(),
        negocio: fields.negocio.el.value.trim(),
        email: fields.email.el.value.trim(),
        tipoPagina: fields.tipoPagina.el.value.trim(),
        descripcion: fields.descripcion.el.value.trim(),
        origen: 'semilla.ink'
      };

      // Si no hay endpoint configurado, no simular un envío exitoso
      if (!endpoint) {
        const summary = buildSummaryText(payload);
        statusBox.hidden = false;
        statusBox.className = 'form-status form-status--pending';
        statusBox.innerHTML = `
          <div>
            <strong style="color: var(--color-white);">Datos validados · Integración de envío pendiente</strong>
            <p style="margin-top: 0.4rem; color: var(--color-gray);">
              Este formulario aún no se ha conectado a un endpoint de recepción (<code>formEndpoint</code> en <code>js/config.js</code>), por lo que <strong>no se ha enviado ningún mensaje todavía</strong>. Puedes copiar tu resumen mientras conectas tu servidor o Worker en Cloudflare.
            </p>
          </div>
          <div class="form-status__actions">
            <button class="btn btn--primary btn--sm" type="button" id="copy-quote-summary">Copiar resumen de cotización</button>
          </div>
        `;
        const copyBtn = document.getElementById('copy-quote-summary');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => copyToClipboard(summary, copyBtn));
        }
        return;
      }

      // Envío real cuando formEndpoint está configurado
      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Enviando solicitud...';

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        statusBox.hidden = false;
        statusBox.className = 'form-status form-status--success';
        statusBox.innerHTML = `
          <strong style="color: var(--color-white);">Solicitud recibida correctamente.</strong>
          <p style="margin-top: 0.35rem; color: var(--color-gray);">Gracias, ${payload.nombre.replace(/</g, '&lt;')}. Revisaremos los detalles de ${payload.negocio.replace(/</g, '&lt;')} y te responderemos al correo indicado.</p>
        `;
        form.reset();
      } catch (err) {
        statusBox.hidden = false;
        statusBox.className = 'form-status form-status--pending';
        statusBox.innerHTML = `
          <strong style="color: var(--color-white);">No se pudo completar el envío automático.</strong>
          <p style="margin-top: 0.35rem; color: var(--color-gray);">Verifica tu conexión o el endpoint configurado en <code>js/config.js</code>. Tus datos siguen en el formulario para que no los pierdas.</p>
        `;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initContactChannels();
    initQuoteForm();
  });
})();
