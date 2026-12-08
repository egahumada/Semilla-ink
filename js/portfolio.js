/**
 * Portafolio interactivo y visor de demostraciones — SEMILLA.INK
 */
(function () {
  const PROJECTS = {
    'master-chill': {
      badge: 'Proyecto propio',
      badgeClass: 'badge--accent',
      title: 'Master Chill',
      barLabel: 'proyecto-propio · videojuego-web',
      image: 'assets/images/demo-master-chill.webp',
      imageAlt: 'Arte conceptual del videojuego web Master Chill',
      summary:
        'Videojuego web desarrollado como proyecto propio de Semilla.ink. Demuestra nuestra capacidad para construir experiencias interactivas fluidas directamente en el navegador, cuidando la dirección visual y la respuesta en pantalla.',
      prefillType: 'Página web para negocio',
      tabs: [
        {
          label: 'Concepto',
          items: [
            { title: 'Origen del proyecto', detail: 'Desarrollo propio de laboratorio digital Semilla.ink.' },
            { title: 'Formato', detail: 'Videojuego web ejecutable directo en navegador sin descargas.' },
            { title: 'Propósito en portafolio', detail: 'Acreditar ejecución técnica real en JavaScript, animación y UI.' }
          ]
        },
        {
          label: 'Arquitectura',
          items: [
            { title: 'Tecnología base', detail: 'HTML5, CSS, JavaScript puro y renderizado interactivo.' },
            { title: 'Rendimiento', detail: 'Carga liviana pensada para respuesta inmediata.' },
            { title: 'Independencia', detail: 'Proyecto separado; sus archivos permanecen intactos en su repositorio.' }
          ]
        }
      ],
      isOwnProject: true
    },
    restaurante: {
      badge: 'Demo conceptual',
      badgeClass: 'badge--dark',
      title: 'Restaurante — Barro & Brasa',
      barLabel: 'demo-conceptual · gastronomia-chile',
      image: 'assets/images/demo-restaurante.webp',
      imageAlt: 'Demostración de página web gastronómica Barro y Brasa',
      summary:
        'Demostración conceptual de sitio gastronómico creada por Semilla.ink. Pensada para restaurantes y cocinas de autor en Chile que necesitan mostrar su carta, horarios y facilitar reservas rápidas desde el celular.',
      prefillType: 'Página web para negocio',
      tabs: [
        {
          label: 'Carta destacada (Demo)',
          items: [
            { title: 'Plateada a las brasas', detail: 'Cocción lenta 8 horas, puré rústico y reducción de carmenere.' },
            { title: 'Pesca del día', detail: 'Sartén de fierro, papas chilotas doradas y salsa cítrica.' },
            { title: 'Degustación de temporada', detail: 'Menú de tres tiempos sujeto a disponibilidad diaria.' }
          ]
        },
        {
          label: 'Estructura del sitio',
          items: [
            { title: 'Hero editorial', detail: 'Fotografía protagónica y llamado directo a reservar mesa.' },
            { title: 'Horarios y ubicación', detail: 'Bloque claro con mapa e indicaciones para llegar.' },
            { title: 'Adaptación móvil', detail: 'Carta legible sin necesidad de descargar archivos PDF pesados.' }
          ]
        }
      ]
    },
    catalogo: {
      badge: 'Demo conceptual',
      badgeClass: 'badge--dark',
      title: 'Catálogo comercial — Taller Andino',
      barLabel: 'demo-conceptual · catalogo-whatsapp',
      image: 'assets/images/demo-catalogo.webp',
      imageAlt: 'Demostración de catálogo digital Taller Andino',
      summary:
        'Demostración conceptual de catálogo digital sin carrito de compras. Ideal para comercios, talleres y distribuidores que desean exhibir sus productos con orden y recibir consultas directas por WhatsApp.',
      prefillType: 'Catálogo digital',
      tabs: [
        {
          label: 'Líneas de producto (Demo)',
          items: [
            { title: 'Luminaria Grafito 01', detail: 'Aluminio anodizado mate · Consulta directa por disponibilidad.' },
            { title: 'Contenedor Cerámico Alto', detail: 'Terminación mineral · Pedido a medida para proyectos.' },
            { title: 'Soporte Modular Escritorio', detail: 'Acero plegado con detalle naranja · Despacho coordinado.' }
          ]
        },
        {
          label: 'Flujo comercial',
          items: [
            { title: 'Sin pasarela compleja', detail: 'Enfocado en mostrar bien el producto y cerrar venta por conversación.' },
            { title: 'Filtros por categoría', detail: 'El cliente encuentra lo que busca en pocos toques.' },
            { title: 'Botón por ficha', detail: 'Cada producto puede iniciar una consulta específica por WhatsApp.' }
          ]
        }
      ]
    },
    corporativo: {
      badge: 'Demo conceptual',
      badgeClass: 'badge--dark',
      title: 'Empresa de servicios — Vértice',
      barLabel: 'demo-conceptual · sitio-corporativo',
      image: 'assets/images/demo-corporativo.webp',
      imageAlt: 'Demostración de sitio corporativo Vértice',
      summary:
        'Demostración conceptual de sitio corporativo para empresas de ingeniería, consultoría o servicios B2B. Diseñado para proyectar confianza profesional y convertir visitas en solicitudes de cotización.',
      prefillType: 'Página web para negocio',
      tabs: [
        {
          label: 'Áreas de servicio (Demo)',
          items: [
            { title: 'Evaluación técnica', detail: 'Levantamiento en terreno e informes ejecutivos claros.' },
            { title: 'Gestión de proyectos', detail: 'Planificación, control de avance y coordinación operativa.' },
            { title: 'Asesoría continua', detail: 'Acompañamiento mensual para empresas e industrias.' }
          ]
        },
        {
          label: 'Objetivos del diseño',
          items: [
            { title: 'Credibilidad inmediata', detail: 'Jerarquía limpia y lenguaje técnico comprensible.' },
            { title: 'Captura de prospectos', detail: 'Formulario orientado a requerimientos comerciales reales.' },
            { title: 'Velocidad y SEO', detail: 'Estructura semántica lista para posicionarse en Google Chile.' }
          ]
        }
      ]
    }
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll('.filter-pill[data-filter]');
    const cards = document.querySelectorAll('#portfolio-grid .project-card');
    if (!filterButtons.length || !cards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterButtons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        cards.forEach((card) => {
          const matches = filter === 'all' || card.dataset.category === filter;
          card.hidden = !matches;
        });
      });
    });
  }

  function initProjectModal() {
    const modal = document.getElementById('project-modal');
    const modalBadge = document.getElementById('modal-badge');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.getElementById('modal-close');
    if (!modal || !modalBadge || !modalTitle || !modalBody || !closeBtn) return;

    let lastTrigger = null;

    function renderProject(projectId) {
      const data = PROJECTS[projectId];
      if (!data) return;

      modalBadge.textContent = data.badge;
      modalBadge.className = 'badge ' + data.badgeClass;
      modalTitle.textContent = data.title;

      const config = window.SEMILLA_CONFIG || {};
      let ownProjectAction = '';
      if (data.isOwnProject) {
        if (config.masterChillUrl && config.masterChillUrl.trim()) {
          ownProjectAction = `
            <a class="btn btn--primary btn--sm" href="${escapeHtml(config.masterChillUrl.trim())}" target="_blank" rel="noopener noreferrer">
              Abrir Master Chill
            </a>
          `;
        } else {
          ownProjectAction = `
            <span class="badge badge--pending">URL pública por configurar en js/config.js</span>
          `;
        }
      }

      const tabsHtml = data.tabs
        .map(
          (tab, index) => `
            <button class="demo-preview-tab ${index === 0 ? 'is-active' : ''}" type="button" data-demo-tab="${index}">
              ${escapeHtml(tab.label)}
            </button>
          `
        )
        .join('');

      const panelsHtml = data.tabs
        .map(
          (tab, index) => `
            <div class="demo-preview-items" data-demo-panel="${index}" ${index === 0 ? '' : 'hidden'}>
              ${tab.items
                .map(
                  (item) => `
                    <div class="demo-preview-item">
                      <strong>${escapeHtml(item.title)}</strong>
                      <span>${escapeHtml(item.detail)}</span>
                    </div>
                  `
                )
                .join('')}
            </div>
          `
        )
        .join('');

      modalBody.innerHTML = `
        <p style="color: var(--color-gray); font-size: var(--text-base);">${escapeHtml(data.summary)}</p>

        <div class="demo-preview-frame">
          <div class="demo-preview-bar">
            <div class="demo-preview-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span>${escapeHtml(data.barLabel)}</span>
          </div>
          <div class="demo-preview-content">
            <div class="demo-preview-hero">
              <div>
                <span class="mono-label" style="color: var(--color-accent);">${escapeHtml(data.badge)}</span>
                <h3 style="font-family: var(--font-display); font-size: 1.45rem; margin-top: 0.4rem;">${escapeHtml(data.title)}</h3>
                <div class="demo-preview-tabs" style="margin-top: 1rem;">
                  ${tabsHtml}
                </div>
              </div>
              <img class="demo-preview-img" src="${escapeHtml(data.image)}" alt="${escapeHtml(data.imageAlt)}" width="960" height="600">
            </div>
            ${panelsHtml}
          </div>
        </div>

        <div style="margin-top: 1.5rem; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;">
          ${ownProjectAction || '<span class="mono-label" style="color: var(--color-gray);">Demostración conceptual de estudio</span>'}
          <a class="btn btn--primary btn--sm" href="#contacto" data-modal-quote="${escapeHtml(data.prefillType)}">
            Cotizar algo similar
          </a>
        </div>
      `;

      modalBody.querySelectorAll('[data-demo-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          const targetIdx = tabBtn.dataset.demoTab;
          modalBody.querySelectorAll('[data-demo-tab]').forEach((b) => {
            b.classList.toggle('is-active', b === tabBtn);
          });
          modalBody.querySelectorAll('[data-demo-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.demoPanel !== targetIdx;
          });
        });
      });

      const quoteLink = modalBody.querySelector('[data-modal-quote]');
      if (quoteLink) {
        quoteLink.addEventListener('click', (event) => {
          event.preventDefault();
          const prefillValue = quoteLink.dataset.modalQuote;
          closeModal();
          if (typeof window.SemillaContactPrefill === 'function') {
            window.SemillaContactPrefill(prefillValue);
          }
        });
      }
    }

    function openModal(projectId, triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      renderProject(projectId);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('[data-open-project]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        openModal(trigger.dataset.openProject, trigger);
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPortfolioFilters();
    initProjectModal();
  });
})();
