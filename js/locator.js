/* ═══════════════════════════════════════════════════════
   LOCATOR.JS — Búsqueda y acceso directo (Cmd+K palette)
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Locator = (() => {
  'use strict';

  let query = '';
  let activeIndex = 0;
  let visibleItems = [];

  function render() {
    const input = document.getElementById('locator-input');
    if (input) {
      input.value = '';
      query = '';
      input.focus();
    }
    renderQuickRow();
    renderResults();
    setupEvents();
  }

  function setupEvents() {
    const input = document.getElementById('locator-input');
    if (!input) return;
    input.oninput = (e) => { query = e.target.value.trim().toLowerCase(); activeIndex = 0; renderResults(); };
    input.onkeydown = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIndex = Math.min(activeIndex + 1, visibleItems.length - 1); highlightActive(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIndex = Math.max(activeIndex - 1, 0); highlightActive(); }
      else if (e.key === 'Enter') { e.preventDefault(); const it = visibleItems[activeIndex]; if (it) executeAction(it); }
      else if (e.key === 'Escape') { input.value = ''; query = ''; renderResults(); }
    };
  }

  function highlightActive() {
    const rows = document.querySelectorAll('.locator-row');
    rows.forEach((r, i) => {
      if (i === activeIndex) {
        r.classList.add('is-active');
        r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        r.classList.remove('is-active');
      }
    });
  }

  function renderQuickRow() {
    const container = document.getElementById('locator-quick-row');
    if (!container) return;
    const nominas = DataStore.getNominas();
    const sections = [
      { title: 'Dashboard', icon: 'layout-dashboard', section: 'dashboard', color: 'primary' },
      { title: 'Trabajadores', icon: 'users', section: 'workers', color: 'cyan' },
      { title: 'Asistencia', icon: 'calendar-check-2', section: 'attendance', color: 'green' },
      { title: 'Nóminas', icon: 'layers', section: 'nominas', color: 'violet' },
      { title: 'Cálculo', icon: 'calculator', section: 'payroll', color: 'pink' },
      { title: 'Reportes', icon: 'file-text', section: 'reports', color: 'amber' }
    ];
    container.innerHTML = `
      <div class="locator-quick-title">Acceso rápido</div>
      <div class="locator-quick-grid">
        ${sections.map(s => `
          <button class="locator-quick-tile ${s.color}" onclick="App.showSection('${s.section}')" aria-label="Ir a ${s.title}">
            <i data-lucide="${s.icon}" aria-hidden="true"></i>
            <span>${s.title}</span>
          </button>`).join('')}
      </div>
      ${nominas.length > 0 ? `
      <div class="locator-quick-title" style="margin-top:18px">Tus nóminas</div>
      <div class="locator-nomina-row">
        ${nominas.map((n, i) => {
          const colors = ['#1E293B','#8B6F4E','#5C7F6F','#4A6FA5','#9F4F4F','#B57589','#7C6A5A','#3E5A48'];
          const c = colors[i % colors.length];
          return `<button class="locator-nomina-tile" style="--c:${c}" onclick="Nominas.viewDetail(${n.id})" aria-label="Abrir nómina ${n.name}">
            <span class="locator-nomina-dot" style="background:${c}"></span>
            <span class="locator-nomina-name">${n.name}</span>
            <span class="locator-nomina-arrow"><i data-lucide="arrow-right" aria-hidden="true"></i></span>
          </button>`;
        }).join('')}
      </div>` : ''}
    `;
    refreshIcons();
  }

  function collectAllItems() {
    const items = [];

    // ── Secciones / módulos ──
    const sections = [
      { type: 'section', label: 'Dashboard', sub: 'Vista general · Métricas y gráficas', icon: 'layout-dashboard', cat: 'Secciones', section: 'dashboard' },
      { type: 'section', label: 'Trabajadores', sub: 'CRUD de personal', icon: 'users', cat: 'Secciones', section: 'workers' },
      { type: 'section', label: 'Oficios', sub: 'Catálogo de oficios y pagos', icon: 'briefcase', cat: 'Secciones', section: 'trades' },
      { type: 'section', label: 'Obras', sub: 'Proyectos y obras', icon: 'building-2', cat: 'Secciones', section: 'obras' },
      { type: 'section', label: 'Asistencia', sub: 'Control semanal', icon: 'calendar-check-2', cat: 'Secciones', section: 'attendance' },
      { type: 'section', label: 'Nóminas — Cambiar', sub: 'Switcher de nómina activa', icon: 'repeat', cat: 'Secciones', section: 'nominas', tab: 'switch' },
      { type: 'section', label: 'Nóminas — Todas', sub: 'Listado completo con tablas', icon: 'list', cat: 'Secciones', section: 'nominas', tab: 'list' },
      { type: 'section', label: 'Nóminas — Resumen', sub: 'Gráficas y trabajadores agrupados', icon: 'bar-chart-3', cat: 'Secciones', section: 'nominas', tab: 'summary' },
      { type: 'section', label: 'Cálculo de nómina', sub: 'Cálculo semanal y mensual', icon: 'calculator', cat: 'Secciones', section: 'payroll' },
      { type: 'section', label: 'Pagos', sub: 'Registro de pagos', icon: 'banknote', cat: 'Secciones', section: 'payments' },
      { type: 'section', label: 'Reportes', sub: 'Genera e imprime reportes', icon: 'file-text', cat: 'Secciones', section: 'reports' },
      { type: 'section', label: 'Usuarios', sub: 'Acceso al sistema', icon: 'user-cog', cat: 'Secciones', section: 'users' },
      { type: 'section', label: 'Configuración', sub: 'Ajustes generales', icon: 'settings', cat: 'Secciones', section: 'settings' }
    ];
    items.push(...sections);

    // ── Nóminas individuales ──
    DataStore.getNominas().forEach((n, i) => {
      const colors = ['#1E293B','#8B6F4E','#5C7F6F','#4A6FA5','#9F4F4F','#B57589','#7C6A5A','#3E5A48'];
      items.push({
        type: 'nomina',
        label: n.name,
        sub: `Nómina · ${(n.workerIds || []).length} trabajadores · ${n.description || 'Sin descripción'}`,
        icon: 'layers',
        cat: 'Nóminas',
        nominaId: n.id,
        accent: colors[i % colors.length]
      });
    });

    // ── Trabajadores ──
    const trades = DataStore.getTrades();
    DataStore.getWorkers().forEach(w => {
      const t = trades.find(tr => tr.id === w.tradeId);
      items.push({
        type: 'worker',
        label: w.name,
        sub: `Trabajador · ${t ? t.name : 'sin oficio'} · ${w.status === 'active' ? 'Activo' : 'Inactivo'}`,
        icon: 'user',
        cat: 'Trabajadores',
        section: 'workers'
      });
    });

    // ── Oficios ──
    DataStore.getTrades().forEach(t => {
      items.push({
        type: 'trade',
        label: t.name,
        sub: `Oficio · ${DataStore.formatMXN(t.weeklyPay)}/sem · ${t.description || ''}`,
        icon: 'briefcase',
        cat: 'Oficios',
        section: 'trades'
      });
    });

    // ── Acciones rápidas ──
    items.push(
      { type: 'action', label: 'Crear nueva nómina', sub: 'Acción · Abre el formulario de creación', icon: 'plus', cat: 'Acciones', action: () => { App.showSection('nominas'); setTimeout(() => document.getElementById('btn-add-nomina')?.click(), 200); } },
      { type: 'action', label: 'Agregar trabajador', sub: 'Acción · Alta de personal', icon: 'user-plus', cat: 'Acciones', action: () => { App.showSection('workers'); setTimeout(() => document.getElementById('btn-add-worker')?.click(), 200); } },
      { type: 'action', label: 'Capturar asistencia', sub: 'Acción · Semana en curso', icon: 'calendar-check-2', cat: 'Acciones', section: 'attendance' },
      { type: 'action', label: 'Cerrar sesión', sub: 'Acción · Salir del sistema', icon: 'log-out', cat: 'Acciones', action: () => App.handleLogout() }
    );

    return items;
  }

  function filterItems(items, q) {
    if (!q) return items.slice(0, 60);
    const tokens = q.split(/\s+/).filter(Boolean);
    return items.filter(it => {
      const haystack = (it.label + ' ' + it.sub + ' ' + it.cat).toLowerCase();
      return tokens.every(tk => haystack.includes(tk));
    }).slice(0, 60);
  }

  function renderResults() {
    const container = document.getElementById('locator-results');
    if (!container) return;
    const all = collectAllItems();
    const filtered = filterItems(all, query);
    visibleItems = filtered;

    if (filtered.length === 0) {
      container.innerHTML = `<div class="locator-empty"><i data-lucide="search-x" aria-hidden="true"></i><h3>Sin resultados</h3><p>Probar con otro término. Puedes buscar por sección, nómina, trabajador, oficio o acción.</p></div>`;
      refreshIcons();
      return;
    }

    const grouped = {};
    filtered.forEach(it => { if (!grouped[it.cat]) grouped[it.cat] = []; grouped[it.cat].push(it); });

    let html = '';
    let idx = 0;
    Object.entries(grouped).forEach(([cat, list]) => {
      html += `<div class="locator-group-title">${cat} <span class="locator-group-count">${list.length}</span></div>`;
      html += list.map(it => {
        const accent = it.accent ? `style="--locator-accent:${it.accent}"` : '';
        const r = `
          <button class="locator-row" data-idx="${idx}" data-type="${it.type}" ${accent} onclick="Locator.go(${idx})" role="option">
            <span class="locator-row-icon"><i data-lucide="${it.icon}" aria-hidden="true"></i></span>
            <span class="locator-row-content">
              <span class="locator-row-label">${highlight(it.label, query)}</span>
              <span class="locator-row-sub">${it.sub}</span>
            </span>
            <span class="locator-row-type">${typeBadge(it.type)}</span>
            <span class="locator-row-arrow"><i data-lucide="arrow-right" aria-hidden="true"></i></span>
          </button>`;
        idx++;
        return r;
      }).join('');
    });

    container.innerHTML = html;
    refreshIcons();
    highlightActive();
  }

  function highlight(text, q) {
    if (!q) return escapeHtml(text);
    try {
      const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      return escapeHtml(text).replace(re, '<mark>$1</mark>');
    } catch (e) { return escapeHtml(text); }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function typeBadge(type) {
    const map = { section: 'Sección', nomina: 'Nómina', worker: 'Trabajador', trade: 'Oficio', action: 'Acción' };
    return `<span class="locator-type-pill type-${type}">${map[type] || type}</span>`;
  }

  function go(index) {
    const it = visibleItems[index];
    if (it) executeAction(it);
  }

  function executeAction(it) {
    if (it.action) { it.action(); return; }
    if (it.type === 'nomina' && it.nominaId) { Nominas.viewDetail(it.nominaId); return; }
    if (it.section) {
      App.showSection(it.section);
      if (it.tab) {
        setTimeout(() => {
          const tab = document.querySelector(`#section-${it.section} [data-nomina-tab="${it.tab}"]`);
          if (tab) tab.click();
        }, 200);
      }
    }
  }

  function refreshIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }

  return { render, go };
})();
