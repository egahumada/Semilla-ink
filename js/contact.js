/**
 * Canales de contacto directo y contexto de cotización — SEMILLA.INK
 */
(function () {
  function buildWhatsappUrl(phone, message) {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (!cleanPhone) return '';
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function buildMailtoUrl(email, subject, body) {
    const cleanEmail = String(email || '').trim();
    if (!cleanEmail) return '';
    const params = [`subject=${encodeURIComponent(subject)}`];
    if (body) {
      params.push(`body=${encodeURIComponent(body)}`);
    }
    return `mailto:${cleanEmail}?${params.join('&')}`;
  }

  function updateDirectLinks(selectedTopic) {
    const config = window.SEMILLA_CONFIG || {};
    const baseMessage =
      config.whatsappDefaultMessage ||
      'Hola Semilla.ink, me gustaría cotizar una página web para mi negocio.';
    const subject = config.emailSubject || 'Cotización de proyecto web - Semilla.ink';

    const waMessage = selectedTopic
      ? `${baseMessage} (Interés: ${selectedTopic})`
      : baseMessage;

    const emailBody = selectedTopic
      ? `Hola Semilla.ink,\n\nMe gustaría cotizar un proyecto web.\nInterés principal: ${selectedTopic}\n\nNombre del negocio:\nDescripción breve:\n`
      : '';

    const waHref = buildWhatsappUrl(config.whatsappNumber, waMessage);
    const mailHref = buildMailtoUrl(config.emailAddress, subject, emailBody);

    document.querySelectorAll('[data-whatsapp-link]').forEach((link) => {
      if (waHref) link.setAttribute('href', waHref);
    });

    document.querySelectorAll('[data-email-link]').forEach((link) => {
      if (mailHref) link.setAttribute('href', mailHref);
    });

    const contextBox = document.getElementById('contact-context-badge');
    if (contextBox) {
      if (selectedTopic) {
        contextBox.textContent = `Consulta: ${selectedTopic}`;
        contextBox.hidden = false;
      } else {
        contextBox.hidden = true;
      }
    }
  }

  function initDirectContact() {
    updateDirectLinks('');

    window.SemillaContactPrefill = function (topic) {
      updateDirectLinks(topic || '');
      const contactSection = document.getElementById('contacto');
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => {
        const primaryBtn = document.getElementById('whatsapp-cta-btn');
        if (primaryBtn) primaryBtn.focus({ preventScroll: true });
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
  }

  document.addEventListener('DOMContentLoaded', initDirectContact);
})();
