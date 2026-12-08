/**
 * Canales de contacto reales y formulario de cotización — SEMILLA.INK
 */
(function () {
  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createSubmissionId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `semilla-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
  }

  function buildWhatsappUrl(phone, text) {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (!cleanPhone) return '';
    const message = encodeURIComponent(text || 'Hola Semilla.ink, quiero cotizar una página web.');
    return `https://wa.me/${cleanPhone}?text=${message}`;
  }

  function buildMailtoUrl(email, subject) {
    const cleanEmail = String(email || '').trim();
    if (!cleanEmail) return '';
    return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject || 'Cotización sitio web — Semilla.ink')}`;
  }

  function initContactChannels() {
    const config = window.SEMILLA_CONFIG || {};
    const cleanPhone = String(config.whatsappNumber || '').replace(/\D/g, '');
    const cleanEmail = String(config.emailAddress || '').trim();
    const waDisplay = document.getElementById('whatsapp-display');
    const waBadge = document.getElementById('whatsapp-status-badge');
    const emailDisplay = document.getElementById('email-display');
    const emailBadge = document.getElementById('email-status-badge');
    const footerStatus = document.getElementById('footer-contact-status');

    const waHref = buildWhatsappUrl(cleanPhone, config.whatsappPrefillMessage);
    const mailHref = buildMailtoUrl(cleanEmail, 'Cotización sitio web — Semilla.ink');

    document.querySelectorAll('[data-whatsapp-link]').forEach((link) => {
      if (waHref) {
        link.setAttribute('href', waHref);
      }
    });

    document.querySelectorAll('[data-email-link]').forEach((link) => {
      if (mailHref) {
        link.setAttribute('href', mailHref);
      }
    });

    if (waDisplay) {
      waDisplay.textContent = config.whatsappDisplay || (cleanPhone ? `+${cleanPhone}` : '[WhatsApp por configurar]');
    }
    if (waBadge) {
      waBadge.textContent = cleanPhone ? 'Escribir' : 'Por configurar';
      waBadge.className = cleanPhone ? 'badge badge--accent' : 'badge badge--pending';
    }

    if (emailDisplay) {
      emailDisplay.textContent = config.emailDisplay || cleanEmail || '[Correo por configurar]';
    }
    if (emailBadge) {
      emailBadge.textContent = cleanEmail ? 'Enviar' : 'Por configurar';
      emailBadge.className = cleanEmail ? 'badge badge--accent' : 'badge badge--pending';
    }

    if (footerStatus && cleanEmail) {
      footerStatus.textContent = cleanEmail;
    }
  }

  function initQuoteForm() {
    const config = window.SEMILLA_CONFIG || {};
    const form = document.getElementById('quote-form');
    const endpointBadge = document.getElementById('form-endpoint-badge');
    const submitBtn = document.getElementById('quote-submit');
    const statusBox = document.getElementById('form-status');
    const tipoSelect = document.getElementById('tipo-pagina');
    const honeypotEl = document.getElementById('website');

    if (!form || !submitBtn || !statusBox) return;

    const endpoint = String(config.formEndpoint || '/api/cotizar').trim();
    if (endpointBadge) {
      endpointBadge.textContent = endpoint ? 'Envío directo' : 'Sin endpoint';
      endpointBadge.className = endpoint ? 'badge badge--accent' : 'badge badge--dark';
    }

    let formStartedAt = Date.now();
    let currentSubmissionId = createSubmissionId();
    let isSubmitting = false;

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
      telefono: {
        el: document.getElementById('telefono'),
        err: document.getElementById('error-telefono'),
        validate: (v) => {
          const digits = v.replace(/\D/g, '');
          return digits.length >= 8 && digits.length <= 15
            ? ''
            : 'Ingresa un teléfono o WhatsApp válido (ej: +56 9 3229 5088).';
        }
      },
      tipoPagina: {
        el: tipoSelect,
        err: document.getElementById('error-tipo-pagina'),
        validate: (v) => (v.trim() ? '' : 'Selecciona el servicio que necesitas.')
      },
      presupuesto: {
        el: document.getElementById('presupuesto'),
        err: document.getElementById('error-presupuesto'),
        validate: (v) => (v.trim() ? '' : 'Selecciona un rango de presupuesto estimado.')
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
        currentSubmissionId = createSubmissionId();
        if (field.el.getAttribute('aria-invalid') === 'true') {
          validateField(key);
        }
      });
      field.el.addEventListener('change', () => {
        currentSubmissionId = createSubmissionId();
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
          currentSubmissionId = createSubmissionId();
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
        `Teléfono: ${payload.telefono}`,
        `Servicio: ${payload.tipoPagina}`,
        `Presupuesto estimado: ${payload.presupuesto}`,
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
        btn.textContent = 'No se pudo copiar';
      }
    }

    function showFailureWithFallback(title, detail, payload) {
      const summary = buildSummaryText(payload);
      const waFallbackHref = buildWhatsappUrl(config.whatsappNumber, summary);

      statusBox.hidden = false;
      statusBox.className = 'form-status form-status--pending';
      statusBox.innerHTML = `
        <div>
          <strong style="color: var(--color-white);">${escapeHtml(title)}</strong>
          <p style="margin-top: 0.4rem; color: var(--color-gray);">${escapeHtml(detail)}</p>
        </div>
        <div class="form-status__actions">
          ${waFallbackHref ? `<a class="btn btn--primary btn--sm" href="${escapeHtml(waFallbackHref)}" target="_blank" rel="noopener noreferrer">Enviar por WhatsApp directo</a>` : ''}
          <button class="btn btn--ghost-dark btn--sm" type="button" id="copy-quote-summary">Copiar resumen</button>
        </div>
      `;

      const copyBtn = document.getElementById('copy-quote-summary');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => copyToClipboard(summary, copyBtn));
      }
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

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
        telefono: fields.telefono.el.value.trim(),
        tipoPagina: fields.tipoPagina.el.value.trim(),
        presupuesto: fields.presupuesto.el.value.trim(),
        descripcion: fields.descripcion.el.value.trim(),
        website: honeypotEl ? honeypotEl.value : '',
        startedAt: formStartedAt,
        submissionId: currentSubmissionId
      };

      if (!endpoint) {
        showFailureWithFallback(
          'Endpoint de envío no configurado.',
          'Tus datos siguen guardados en el formulario. Puedes enviarlos directamente por WhatsApp o copiar el resumen.',
          payload
        );
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      const originalBtnHtml = submitBtn.innerHTML;
      submitBtn.textContent = 'Enviando cotización...';

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });

        let result = null;
        try {
          result = await response.json();
        } catch (parseErr) {
          result = null;
        }

        if (!response.ok || !result || result.ok !== true) {
          const serverError =
            (result && result.error) ||
            `El servidor respondió con estado ${response.status}. Tus datos permanecen en el formulario.`;
          showFailureWithFallback('No pudimos completar el envío automático.', serverError, payload);
          return;
        }

        const refCode = result.submissionId ? String(result.submissionId).slice(0, 8).toUpperCase() : 'RECIBIDA';
        statusBox.hidden = false;
        statusBox.className = 'form-status form-status--success';
        statusBox.innerHTML = `
          <div>
            <strong style="color: var(--color-white);">Cotización recibida correctamente (Ref. ${escapeHtml(refCode)}).</strong>
            <p style="margin-top: 0.4rem; color: var(--color-gray);">
              Gracias, ${escapeHtml(payload.nombre)}. Recibimos los detalles de ${escapeHtml(payload.negocio)} y te responderemos pronto a ${escapeHtml(payload.email)}.
            </p>
          </div>
        `;

        form.reset();
        Object.keys(fields).forEach((key) => {
          if (fields[key].err) fields[key].err.textContent = '';
          if (fields[key].el) fields[key].el.setAttribute('aria-invalid', 'false');
        });
        formStartedAt = Date.now();
        currentSubmissionId = createSubmissionId();
      } catch (networkErr) {
        showFailureWithFallback(
          'Error de conexión al enviar el formulario.',
          'Tus datos siguen intactos en el formulario. Revisa tu conexión e inténtalo de nuevo o envíanos tu solicitud por WhatsApp.',
          payload
        );
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initContactChannels();
    initQuoteForm();
  });
})();
