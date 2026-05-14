/* ═══════════════════════════════════════════════════════
   NOMINAS.JS — Gestión de múltiples nóminas (multi-payroll)
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Nominas = (() => {
  'use strict';

  // ── Estado ──
  let editingId = null;
  let currentTab = 'switch';
  let selectedWorkers = new Set();
  let workerSearch = '';
  let workerFilter = 'active'; // 'active' | 'all' | 'inactive'
  let summaryCharts = [];

  // Paleta elegante: tonos joya muteados
  const NOMINA_COLORS = [
    { main: '#1E293B', light: '#E2E8F0', soft: 'rgba(30,41,59,0.10)' },    // slate navy
    { main: '#8B6F4E', light: '#F5EBD0', soft: 'rgba(139,111,78,0.12)' },  // champagne gold
    { main: '#5C7F6F', light: '#DDE5DF', soft: 'rgba(92,127,111,0.12)' },  // sage
    { main: '#4A6FA5', light: '#DCE4EF', soft: 'rgba(74,111,165,0.12)' },  // dusty blue
    { main: '#9F4F4F', light: '#EBD9D9', soft: 'rgba(159,79,79,0.12)' },   // burgundy
    { main: '#B57589', light: '#ECDCE0', soft: 'rgba(181,117,137,0.12)' }, // dusty rose
    { main: '#7C6A5A', light: '#E8E0D6', soft: 'rgba(124,106,90,0.12)' },  // warm taupe
    { main: '#3E5A48', light: '#D6E0DA', soft: 'rgba(62,90,72,0.12)' }     // forest
  ];

  function getColor(idx) { return NOMINA_COLORS[idx % NOMINA_COLORS.length]; }

  // ── Helpers para "Origen" ──
  function daysSince(dateStr) {
    if (!dateStr) return 0;
    const start = new Date(dateStr + 'T00:00:00');
    const now = new Date();
    return Math.max(0, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
  }

  function relativeTime(dateStr) {
    const d = daysSince(dateStr);
    if (d === 0) return 'hoy';
    if (d === 1) return 'ayer';
    if (d < 7) return `hace ${d} días`;
    if (d < 30) return `hace ${Math.floor(d / 7)} semanas`;
    if (d < 365) return `hace ${Math.floor(d / 30)} meses`;
    return `hace ${Math.floor(d / 365)} años`;
  }

  function buildOrigenBlock(nomina, data, color) {
    const trades = DataStore.getTrades();
    const byTrade = {};
    data.payroll.forEach(p => {
      if (!byTrade[p.tradeName]) byTrade[p.tradeName] = { count: 0, total: 0 };
      byTrade[p.tradeName].count += 1;
      byTrade[p.tradeName].total += p.weeklyBase;
    });
    const tradeRows = Object.entries(byTrade)
      .sort((a, b) => b[1].total - a[1].total)
      .map(([name, info]) => `
        <li>
          <span class="origen-trade-name"><i data-lucide="briefcase" aria-hidden="true"></i>${name}</span>
          <span class="origen-trade-count">${info.count} ${info.count === 1 ? 'trabajador' : 'trabajadores'}</span>
          <span class="origen-trade-total">${DataStore.formatMXN(info.total)}/sem</span>
        </li>`).join('');

    const days = daysSince(nomina.createdAt);
    const weeks = Math.max(1, Math.floor(days / 7));
    const acumulado = data.totalReal * weeks;

    return `
      <div class="origen-block" style="--nomina-color:${color.main};--nomina-light:${color.light}">
        <div class="origen-header">
          <div class="origen-header-icon"><i data-lucide="info" aria-hidden="true"></i></div>
          <div>
            <div class="origen-header-title">Origen de esta nómina</div>
            <div class="origen-header-sub">De dónde viene y cómo se compone</div>
          </div>
        </div>
        <div class="origen-grid">
          <div class="origen-cell">
            <div class="origen-cell-label">Creada</div>
            <div class="origen-cell-value">${DataStore.formatDate(nomina.createdAt)}</div>
            <div class="origen-cell-meta">${relativeTime(nomina.createdAt)}</div>
          </div>
          <div class="origen-cell">
            <div class="origen-cell-label">Antigüedad</div>
            <div class="origen-cell-value">${weeks} ${weeks === 1 ? 'semana' : 'semanas'}</div>
            <div class="origen-cell-meta">${days} días activa</div>
          </div>
          <div class="origen-cell">
            <div class="origen-cell-label">Estado</div>
            <div class="origen-cell-value">${nomina.status === 'active' ? '<span class="badge badge-green">Activa</span>' : '<span class="badge badge-gray">Inactiva</span>'}</div>
            <div class="origen-cell-meta">ID interno #${nomina.id}</div>
          </div>
          <div class="origen-cell">
            <div class="origen-cell-label">Acumulado estimado</div>
            <div class="origen-cell-value" style="color:var(--green)">${DataStore.formatMXN(acumulado)}</div>
            <div class="origen-cell-meta">${weeks} sem × ${DataStore.formatMXN(data.totalReal)}</div>
          </div>
        </div>
        ${nomina.description ? `
          <div class="origen-quote">
            <i data-lucide="quote" aria-hidden="true"></i>
            <span>${nomina.description}</span>
          </div>` : ''}
        <div class="origen-section-title"><i data-lucide="pie-chart" aria-hidden="true"></i><span>Composición por oficio</span></div>
        ${tradeRows ? `<ul class="origen-trade-list">${tradeRows}</ul>` : '<div class="origen-empty">Sin trabajadores asignados todavía.</div>'}
        <div class="origen-section-title"><i data-lucide="how-to-reg" aria-hidden="true"></i><span>¿Cómo se calcula?</span></div>
        <ul class="origen-formula">
          <li><strong>Base semanal:</strong> suma del pago semanal del oficio de cada trabajador asignado.</li>
          <li><strong>Real:</strong> base ajustada por la asistencia registrada (presente, medio día, permiso o falta).</li>
          <li><strong>Diferencia:</strong> base − real. Refleja descuentos por inasistencia.</li>
          <li><strong>Asistencia promedio:</strong> días trabajados ÷ días laborales × 100.</li>
        </ul>
      </div>`;
  }

  // ═══════════════════════════════════
  // RENDER PRINCIPAL
  // ═══════════════════════════════════
  function render() {
    setupTabs();
    renderActiveLabel();
    renderSwitch();
    setupEvents();
    refreshIcons();
  }

  function setupTabs() {
    const tabs = document.querySelectorAll('#section-nominas .nominas-tab');
    tabs.forEach(tab => {
      tab.onclick = () => {
        tabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('#section-nominas .nominas-tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        currentTab = tab.dataset.nominaTab;
        const content = document.getElementById('nominas-tab-' + currentTab);
        if (content) content.classList.add('active');

        if (currentTab === 'switch') renderSwitch();
        if (currentTab === 'list') renderList();
        if (currentTab === 'summary') renderSummary();
        refreshIcons();
      };
    });
  }

  function renderActiveLabel() {
    const activeId = DataStore.getActiveNominaId();
    const nomina = activeId ? DataStore.getNominaById(activeId) : null;
    const el = document.getElementById('active-nomina-name');
    if (el) el.textContent = nomina ? nomina.name : 'Ninguna';
  }

  // ═══════════════════════════════════
  // TAB 1: CAMBIAR NÓMINA
  // ═══════════════════════════════════
  function renderSwitch() {
    const container = document.getElementById('nominas-switch-grid');
    if (!container) return;
    const nominas = DataStore.getNominas();
    const activeId = DataStore.getActiveNominaId();
    const weekId = DataStore.getCurrentWeekId();

    if (nominas.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon"><i data-lucide="layers"></i></div>
          <h3>Sin nóminas</h3>
          <p>Crea tu primera nómina para comenzar a gestionar trabajadores por proyecto.</p>
          <button class="btn btn-primary" onclick="document.getElementById('btn-add-nomina').click()"><i data-lucide="plus"></i>Nueva nómina</button>
        </div>`;
      refreshIcons();
      return;
    }

    container.innerHTML = `
      <div class="nominas-hero">
        <div class="nominas-hero-icon"><i data-lucide="repeat"></i></div>
        <div>
          <div class="nominas-hero-title">Selecciona una nómina activa</div>
          <div class="nominas-hero-sub">Haz click en cualquier tarjeta para activarla. La nómina activa se usará por defecto en cálculos y reportes.</div>
        </div>
      </div>
      <div class="nominas-switch-grid">
        ${nominas.map((n, i) => {
          const data = DataStore.getNominaPayroll(n.id, weekId);
          const isActive = n.id === activeId;
          const c = getColor(i);
          return `
            <div class="nomina-switch-card ${isActive ? 'is-active' : ''}" style="--nomina-color:${c.main};--nomina-soft:${c.soft};--nomina-light:${c.light}" onclick="Nominas.setActive(${n.id})">
              ${isActive ? '<div class="nomina-switch-active-badge"><i data-lucide="check"></i>Activa</div>' : ''}
              <div class="nomina-switch-icon" style="background:${c.light};color:${c.main}"><i data-lucide="layers"></i></div>
              <div class="nomina-switch-name">${n.name}</div>
              <div class="nomina-switch-desc">${n.description || 'Sin descripción'}</div>
              <div class="nomina-switch-stats">
                <div><span>${data.totalWorkers}</span><small>Trabajadores</small></div>
                <div><span>${DataStore.formatMXN(data.totalReal)}</span><small>Nómina real</small></div>
                <div><span>${data.avgAttendance}%</span><small>Asistencia</small></div>
              </div>
              <div class="nomina-switch-footer">
                <span class="badge ${n.status === 'active' ? 'badge-green' : 'badge-gray'}">${n.status === 'active' ? 'Activa' : 'Inactiva'}</span>
                <div class="row-actions">
                  <button class="row-action-btn" onclick="event.stopPropagation();Nominas.viewDetail(${n.id})" title="Ver detalle"><i data-lucide="eye"></i></button>
                  <button class="row-action-btn" onclick="event.stopPropagation();Nominas.edit(${n.id})" title="Editar"><i data-lucide="pencil"></i></button>
                  <button class="row-action-btn danger" onclick="event.stopPropagation();Nominas.confirmDelete(${n.id})" title="Eliminar"><i data-lucide="trash-2"></i></button>
                </div>
              </div>
            </div>`;
        }).join('')}
        <div class="nomina-add-card" onclick="document.getElementById('btn-add-nomina').click()">
          <div class="nomina-add-icon"><i data-lucide="plus"></i></div>
          <div class="nomina-add-text">Crear nueva nómina</div>
          <div class="nomina-add-sub">Agrega un proyecto u obra</div>
        </div>
      </div>`;
    refreshIcons();
  }

  function setActive(id) {
    DataStore.setActiveNomina(id);
    const n = DataStore.getNominaById(id);
    App.showToast(`Nómina activa: ${n.name}`, 'success');
    renderActiveLabel();
    renderSwitch();
    if (typeof App.updateDashboardMetrics === 'function') App.updateDashboardMetrics();
  }

  // ═══════════════════════════════════
  // TAB 2: TODAS LAS NÓMINAS (list)
  // ═══════════════════════════════════
  function renderList() {
    const container = document.getElementById('nominas-list-view');
    if (!container) return;
    const nominas = DataStore.getNominas();
    const weekId = DataStore.getCurrentWeekId();

    if (nominas.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon"><i data-lucide="list"></i></div><h3>Sin nóminas</h3><p>No hay nóminas registradas todavía.</p></div>`;
      refreshIcons(); return;
    }

    container.innerHTML = nominas.map((n, i) => {
      const data = DataStore.getNominaPayroll(n.id, weekId);
      const c = getColor(i);
      return `
        <div class="nomina-detail-block" style="--nomina-color:${c.main};--nomina-light:${c.light}">
          <div class="nomina-detail-header">
            <div class="nomina-detail-header-left">
              <div class="nomina-detail-icon"><i data-lucide="layers"></i></div>
              <div>
                <div class="nomina-detail-title">${n.name}</div>
                <div class="nomina-detail-sub">${n.description || 'Sin descripción'} · Creada el ${DataStore.formatDate(n.createdAt)}</div>
              </div>
            </div>
            <div class="nomina-detail-actions">
              <span class="badge ${n.status === 'active' ? 'badge-green' : 'badge-gray'}">${n.status === 'active' ? 'Activa' : 'Inactiva'}</span>
              <button class="btn btn-sm btn-secondary" onclick="Nominas.edit(${n.id})" aria-label="Editar nómina ${n.name}"><i data-lucide="pencil" aria-hidden="true"></i>Editar</button>
              <button class="btn btn-sm btn-danger" onclick="Nominas.confirmDelete(${n.id})" aria-label="Eliminar nómina ${n.name}"><i data-lucide="trash-2" aria-hidden="true"></i></button>
            </div>
          </div>

          ${buildOrigenBlock(n, data, c)}

          <div class="nomina-mini-stats">
            <div class="nomina-mini-stat"><div class="label">Trabajadores</div><div class="value">${data.totalWorkers}</div></div>
            <div class="nomina-mini-stat"><div class="label">Estimado</div><div class="value">${DataStore.formatMXN(data.totalEstimated)}</div></div>
            <div class="nomina-mini-stat"><div class="label">Real</div><div class="value" style="color:var(--green)">${DataStore.formatMXN(data.totalReal)}</div></div>
            <div class="nomina-mini-stat"><div class="label">Diferencia</div><div class="value" style="color:var(--red)">-${DataStore.formatMXN(data.difference)}</div></div>
            <div class="nomina-mini-stat"><div class="label">Asistencia</div><div class="value">${data.avgAttendance}%</div></div>
          </div>

          ${data.payroll.length > 0 ? `
          <div class="nomina-table-wrap">
            <table class="data-table">
              <thead><tr>
                <th>Trabajador</th><th>Oficio</th><th>Base</th><th>Días</th><th>Asistencia</th><th>Total</th>
              </tr></thead>
              <tbody>
                ${data.payroll.map(p => {
                  const pct = ((p.daysWorked / p.totalDays) * 100).toFixed(0);
                  const cls = pct >= 90 ? 'badge-green' : pct >= 70 ? 'badge-yellow' : 'badge-red';
                  const initials = p.workerName.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
                  return `<tr>
                    <td><div style="display:flex;gap:10px;align-items:center"><div class="avatar" style="width:28px;height:28px;font-size:10px;background:${c.main}">${initials}</div><span style="font-weight:600">${p.workerName}</span></div></td>
                    <td>${p.tradeName}</td>
                    <td class="font-mono">${DataStore.formatMXN(p.weeklyBase)}</td>
                    <td class="text-center">${p.daysWorked}/${p.totalDays}</td>
                    <td class="text-center"><span class="badge ${cls}">${pct}%</span></td>
                    <td class="font-mono" style="font-weight:700">${DataStore.formatMXN(p.totalPay)}</td>
                  </tr>`;
                }).join('')}
              </tbody>
              <tfoot><tr>
                <td colspan="5" style="font-weight:700;text-align:right;padding-right:20px">Subtotal ${n.name}:</td>
                <td class="font-mono" style="font-weight:700;font-size:15px;color:var(--primary)">${DataStore.formatMXN(data.totalReal)}</td>
              </tr></tfoot>
            </table>
          </div>` : `
          <div class="nomina-empty-list">
            <i data-lucide="users"></i>
            <p>Sin trabajadores asignados a esta nómina</p>
            <button class="btn btn-sm btn-secondary" onclick="Nominas.edit(${n.id})"><i data-lucide="user-plus"></i>Asignar trabajadores</button>
          </div>`}
        </div>`;
    }).join('');
    refreshIcons();
  }

  // ═══════════════════════════════════
  // TAB 3: RESUMEN GENERAL
  // ═══════════════════════════════════
  function renderSummary() {
    const container = document.getElementById('nominas-summary-content');
    if (!container) return;
    const weekId = DataStore.getCurrentWeekId();
    const combined = DataStore.getCombinedSummary(weekId);

    if (combined.nominas.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon"><i data-lucide="bar-chart-3"></i></div><h3>Sin nóminas activas</h3><p>Crea al menos una nómina para ver el resumen general.</p></div>`;
      refreshIcons(); return;
    }

    let html = `
      <div class="summary-hero-grid">
        <div class="summary-hero-card primary">
          <div class="summary-hero-icon"><i data-lucide="layers"></i></div>
          <div class="summary-hero-label">Total Nóminas</div>
          <div class="summary-hero-value">${combined.totalNominas}</div>
        </div>
        <div class="summary-hero-card cyan">
          <div class="summary-hero-icon"><i data-lucide="users"></i></div>
          <div class="summary-hero-label">Trabajadores</div>
          <div class="summary-hero-value">${combined.grandTotalWorkers}</div>
        </div>
        <div class="summary-hero-card green">
          <div class="summary-hero-icon"><i data-lucide="trending-up"></i></div>
          <div class="summary-hero-label">Estimado Total</div>
          <div class="summary-hero-value">${DataStore.formatMXN(combined.grandTotalEstimated)}</div>
        </div>
        <div class="summary-hero-card violet">
          <div class="summary-hero-icon"><i data-lucide="banknote"></i></div>
          <div class="summary-hero-label">Real Total</div>
          <div class="summary-hero-value">${DataStore.formatMXN(combined.grandTotalReal)}</div>
        </div>
        <div class="summary-hero-card pink">
          <div class="summary-hero-icon"><i data-lucide="trending-down"></i></div>
          <div class="summary-hero-label">Diferencia</div>
          <div class="summary-hero-value">-${DataStore.formatMXN(combined.grandDifference)}</div>
        </div>
      </div>

      <div class="summary-section-title"><i data-lucide="bar-chart-3"></i><span>Gráficas por nómina</span></div>
      <div class="summary-charts-grid">
        <div class="chart-card"><div class="chart-card-header"><div><div class="chart-title">Costo real por nómina</div><div class="chart-subtitle">Distribución del gasto semanal</div></div></div><div class="chart-canvas-wrapper" style="min-height:280px"><canvas id="chartNominasCost"></canvas></div></div>
        <div class="chart-card"><div class="chart-card-header"><div><div class="chart-title">Trabajadores por nómina</div><div class="chart-subtitle">Personal asignado a cada proyecto</div></div></div><div class="chart-canvas-wrapper" style="min-height:280px"><canvas id="chartNominasWorkers"></canvas></div></div>
      </div>
      <div class="summary-charts-grid" style="margin-top:16px">
        <div class="chart-card"><div class="chart-card-header"><div><div class="chart-title">Estimado vs Real por nómina</div><div class="chart-subtitle">Comparativa de presupuesto</div></div></div><div class="chart-canvas-wrapper" style="min-height:300px"><canvas id="chartNominasCompare"></canvas></div></div>
        <div class="chart-card"><div class="chart-card-header"><div><div class="chart-title">Asistencia por nómina</div><div class="chart-subtitle">% promedio semanal</div></div></div><div class="chart-canvas-wrapper" style="min-height:300px"><canvas id="chartNominasAttendance"></canvas></div></div>
      </div>

      <div class="summary-section-title" style="margin-top:24px"><i data-lucide="users"></i><span>Trabajadores agrupados por nómina</span></div>`;

    combined.nominas.forEach((n, i) => {
      const c = getColor(i);
      const byTrade = {};
      n.payroll.forEach(p => {
        if (!byTrade[p.tradeName]) byTrade[p.tradeName] = { workers: [], total: 0, count: 0 };
        byTrade[p.tradeName].workers.push(p);
        byTrade[p.tradeName].total += p.totalPay;
        byTrade[p.tradeName].count += 1;
      });

      html += `
        <div class="summary-nomina-block" style="--nomina-color:${c.main};--nomina-light:${c.light}">
          <div class="summary-nomina-header">
            <div style="display:flex;gap:14px;align-items:center">
              <div class="summary-nomina-icon"><i data-lucide="layers"></i></div>
              <div>
                <div class="summary-nomina-title">${n.name}</div>
                <div class="summary-nomina-sub">${n.description || ''}</div>
              </div>
            </div>
            <div class="summary-nomina-meta">
              <div><span class="label">Trabajadores</span><span class="value">${n.totalWorkers}</span></div>
              <div><span class="label">Asistencia</span><span class="value">${n.avgAttendance}%</span></div>
              <div><span class="label">Total a pagar</span><span class="value strong">${DataStore.formatMXN(n.totalReal)}</span></div>
            </div>
          </div>
          <div class="summary-nomina-trades">
            ${Object.entries(byTrade).map(([trade, info]) => `
              <div class="trade-group">
                <div class="trade-group-header">
                  <div class="trade-group-name"><i data-lucide="briefcase"></i>${trade}</div>
                  <div class="trade-group-meta"><span>${info.count} ${info.count === 1 ? 'trabajador' : 'trabajadores'}</span><span class="trade-group-total">${DataStore.formatMXN(info.total)}</span></div>
                </div>
                <div class="trade-group-workers">
                  ${info.workers.map(p => {
                    const initials = p.workerName.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
                    const pct = ((p.daysWorked / p.totalDays) * 100).toFixed(0);
                    return `
                      <div class="worker-chip">
                        <div class="worker-chip-avatar" style="background:${c.main}">${initials}</div>
                        <div class="worker-chip-info">
                          <div class="worker-chip-name">${p.workerName}</div>
                          <div class="worker-chip-meta">${p.daysWorked}/${p.totalDays} días · ${pct}% · ${DataStore.formatMXN(p.totalPay)}</div>
                        </div>
                      </div>`;
                  }).join('')}
                </div>
              </div>`).join('')}
          </div>
        </div>`;
    });

    html += `
      <div class="summary-grand-total">
        <div>
          <div class="summary-grand-label">GRAN TOTAL — Todas las nóminas</div>
          <div class="summary-grand-sub">${combined.totalNominas} nóminas · ${combined.grandTotalWorkers} trabajadores</div>
        </div>
        <div class="summary-grand-value">${DataStore.formatMXN(combined.grandTotalReal)}</div>
      </div>`;

    container.innerHTML = html;
    renderSummaryCharts(combined);
    refreshIcons();
  }

  function renderSummaryCharts(combined) {
    // Limpiar charts previos para evitar duplicados
    summaryCharts.forEach(c => { try { c.destroy(); } catch (e) {} });
    summaryCharts = [];

    const labels = combined.nominas.map(n => n.name);
    const colors = combined.nominas.map((_, i) => getColor(i).main);
    const costData = combined.nominas.map(n => n.totalReal);
    const workerData = combined.nominas.map(n => n.totalWorkers);
    const estData = combined.nominas.map(n => n.totalEstimated);
    const realData = combined.nominas.map(n => n.totalReal);
    const attData = combined.nominas.map(n => parseFloat(n.avgAttendance));

    if (typeof Chart === 'undefined') return;

    const fmtMXN = v => '$' + Number(v).toLocaleString('es-MX', {minimumFractionDigits:0, maximumFractionDigits:0});

    const c1 = document.getElementById('chartNominasCost');
    if (c1) summaryCharts.push(new Chart(c1, {
      type: 'doughnut',
      data: { labels, datasets: [{ data: costData, backgroundColor: colors, borderWidth: 3, borderColor: '#fff' }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '62%',
        plugins: {
          legend: { position: 'bottom', labels: { padding: 14, font: { size: 11.5 }, usePointStyle: true } },
          tooltip: { callbacks: { label: ctx => ' ' + ctx.label + ': ' + fmtMXN(ctx.parsed) } }
        }
      }
    }));

    const c2 = document.getElementById('chartNominasWorkers');
    if (c2) summaryCharts.push(new Chart(c2, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Trabajadores', data: workerData, backgroundColor: colors, borderRadius: 10, maxBarThickness: 56 }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, grid: { color: '#EDE9E0' }, ticks: { stepSize: 1 } }, x: { grid: { display: false } } }
      }
    }));

    const c3 = document.getElementById('chartNominasCompare');
    if (c3) summaryCharts.push(new Chart(c3, {
      type: 'bar',
      data: { labels, datasets: [
        { label: 'Estimado', data: estData, backgroundColor: 'rgba(30,41,59,0.85)', borderRadius: 8, maxBarThickness: 32 },
        { label: 'Real', data: realData, backgroundColor: 'rgba(184,149,111,0.90)', borderRadius: 8, maxBarThickness: 32 }
      ]},
      options: { responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', align: 'end', labels: { padding: 14, usePointStyle: true } },
          tooltip: { callbacks: { label: ctx => ' ' + ctx.dataset.label + ': ' + fmtMXN(ctx.parsed.y) } }
        },
        scales: { y: { beginAtZero: true, grid: { color: '#EDE9E0' }, ticks: { callback: v => '$' + (v/1000).toFixed(0) + 'K' } }, x: { grid: { display: false } } }
      }
    }));

    const c4 = document.getElementById('chartNominasAttendance');
    if (c4) summaryCharts.push(new Chart(c4, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Asistencia %', data: attData, backgroundColor: colors, borderRadius: 10, maxBarThickness: 56 }] },
      options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y',
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ' ' + ctx.parsed.x + '%' } } },
        scales: { x: { beginAtZero: true, max: 100, grid: { color: '#EDE9E0' }, ticks: { callback: v => v + '%' } }, y: { grid: { display: false } } }
      }
    }));
  }

  // ═══════════════════════════════════
  // DETALLE INDIVIDUAL (sección aparte)
  // ═══════════════════════════════════
  function viewDetail(id) {
    DataStore.setActiveNomina(id);
    App.showSection('nomina-detail');
    renderDetail(id);
  }

  function renderDetail(id) {
    const container = document.getElementById('nomina-detail-content');
    if (!container) return;
    const weekId = DataStore.getCurrentWeekId();
    const data = DataStore.getNominaPayroll(id, weekId);
    if (!data.nomina) { container.innerHTML = '<p>Nómina no encontrada.</p>'; return; }

    const idx = DataStore.getNominas().findIndex(n => n.id === id);
    const c = getColor(idx);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title" style="display:flex;align-items:center;gap:12px"><span class="nomina-detail-pill" style="background:${c.light};color:${c.main}"><i data-lucide="layers"></i></span>${data.nomina.name}</h1>
          <p class="page-subtitle">${data.nomina.description || ''} · ${data.totalWorkers} trabajadores</p>
        </div>
        <div class="page-header-actions">
          <button class="btn btn-secondary" onclick="App.showSection('nominas')"><i data-lucide="arrow-left"></i>Volver</button>
          <button class="btn btn-secondary" onclick="Nominas.edit(${id})"><i data-lucide="pencil"></i>Editar</button>
          <button class="btn btn-primary" onclick="ExportUtil.exportPayroll()"><i data-lucide="download"></i>Exportar</button>
        </div>
      </div>
      <div class="payroll-summary">
        <div class="payroll-card"><div class="label">Estimada</div><div class="value">${DataStore.formatMXN(data.totalEstimated)}</div></div>
        <div class="payroll-card"><div class="label">Real</div><div class="value" style="color:var(--green)">${DataStore.formatMXN(data.totalReal)}</div></div>
        <div class="payroll-card"><div class="label">Diferencia</div><div class="value" style="color:var(--red)">-${DataStore.formatMXN(data.difference)}</div></div>
        <div class="payroll-card"><div class="label">Asistencia</div><div class="value">${data.avgAttendance}%</div></div>
      </div>
      ${buildOrigenBlock(data.nomina, data, c)}
      <div class="table-container" style="margin-top:16px">
        <div class="table-header"><span class="table-title">Trabajadores en ${data.nomina.name}</span></div>
        <table class="data-table"><thead><tr><th>Trabajador</th><th>Oficio</th><th>Base</th><th>Días</th><th>Asistencia</th><th>Total</th></tr></thead>
        <tbody>${data.payroll.length === 0 ? `<tr><td colspan="6"><div class="table-empty"><i data-lucide="users"></i><p>Sin trabajadores asignados</p></div></td></tr>` : data.payroll.map(p => {
          const pct = ((p.daysWorked / p.totalDays) * 100).toFixed(0);
          const cls = pct >= 90 ? 'badge-green' : pct >= 70 ? 'badge-yellow' : 'badge-red';
          return `<tr><td style="font-weight:600">${p.workerName}</td><td>${p.tradeName}</td><td class="font-mono">${DataStore.formatMXN(p.weeklyBase)}</td><td class="text-center">${p.daysWorked}/${p.totalDays}</td><td class="text-center"><span class="badge ${cls}">${pct}%</span></td><td class="font-mono" style="font-weight:700">${DataStore.formatMXN(p.totalPay)}</td></tr>`;
        }).join('')}</tbody>
        <tfoot><tr><td colspan="5" style="font-weight:700;text-align:right;padding-right:20px">Total</td><td class="font-mono" style="font-weight:700;font-size:15px;color:var(--primary)">${DataStore.formatMXN(data.totalReal)}</td></tr></tfoot>
        </table>
      </div>`;
    refreshIcons();
  }

  // ═══════════════════════════════════
  // EVENTOS / FORMULARIO
  // ═══════════════════════════════════
  function setupEvents() {
    const addBtn = document.getElementById('btn-add-nomina');
    if (addBtn) addBtn.onclick = () => openNew();

    const form = document.getElementById('form-nomina');
    if (form) form.onsubmit = (e) => { e.preventDefault(); saveNomina(); };

    const search = document.getElementById('nomina-worker-search');
    if (search) search.oninput = (e) => { workerSearch = e.target.value.toLowerCase(); renderWorkerPicker(); updateMasterCheck(); };

    document.querySelectorAll('.picker-filter-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.picker-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        workerFilter = btn.dataset.pickerFilter;
        renderWorkerPicker();
        updateMasterCheck();
      };
    });

    const masterCheck = document.getElementById('nomina-master-check');
    if (masterCheck) masterCheck.onchange = (e) => {
      const visibleIds = getVisibleWorkers().map(w => w.id);
      if (e.target.checked) visibleIds.forEach(id => selectedWorkers.add(id));
      else visibleIds.forEach(id => selectedWorkers.delete(id));
      renderWorkerPicker();
      updateWorkersCount();
    };

    const selectAll = document.getElementById('nomina-select-all');
    if (selectAll) selectAll.onclick = () => {
      DataStore.getWorkers().forEach(w => selectedWorkers.add(w.id));
      renderWorkerPicker(); updateWorkersCount(); updateMasterCheck();
      App.showToast(`${selectedWorkers.size} trabajadores seleccionados.`, 'success');
    };

    const selectVisible = document.getElementById('nomina-select-visible');
    if (selectVisible) selectVisible.onclick = () => {
      const visible = getVisibleWorkers();
      visible.forEach(w => selectedWorkers.add(w.id));
      renderWorkerPicker(); updateWorkersCount(); updateMasterCheck();
      App.showToast(`${visible.length} visibles agregados.`, 'success');
    };

    const selectNone = document.getElementById('nomina-select-none');
    if (selectNone) selectNone.onclick = () => {
      selectedWorkers.clear();
      renderWorkerPicker(); updateWorkersCount(); updateMasterCheck();
    };

    const invert = document.getElementById('nomina-invert');
    if (invert) invert.onclick = () => {
      DataStore.getWorkers().forEach(w => {
        if (selectedWorkers.has(w.id)) selectedWorkers.delete(w.id);
        else selectedWorkers.add(w.id);
      });
      renderWorkerPicker(); updateWorkersCount(); updateMasterCheck();
    };

    const exportBtn = document.getElementById('btn-export-nominas');
    if (exportBtn) exportBtn.onclick = () => { if (typeof ExportUtil !== 'undefined') ExportUtil.exportPayroll(); };
  }

  function getVisibleWorkers() {
    const trades = DataStore.getTrades();
    let pool = DataStore.getWorkers();
    if (workerFilter === 'active') pool = pool.filter(w => w.status === 'active');
    else if (workerFilter === 'inactive') pool = pool.filter(w => w.status === 'inactive');
    if (workerSearch) {
      pool = pool.filter(w => {
        const t = trades.find(tr => tr.id === w.tradeId);
        return w.name.toLowerCase().includes(workerSearch) || (t && t.name.toLowerCase().includes(workerSearch));
      });
    }
    return pool;
  }

  function updateMasterCheck() {
    const cb = document.getElementById('nomina-master-check');
    if (!cb) return;
    const visible = getVisibleWorkers();
    if (visible.length === 0) { cb.checked = false; cb.indeterminate = false; return; }
    const selectedVisible = visible.filter(w => selectedWorkers.has(w.id)).length;
    cb.checked = selectedVisible === visible.length;
    cb.indeterminate = selectedVisible > 0 && selectedVisible < visible.length;
  }

  function openNew() {
    editingId = null;
    selectedWorkers = new Set();
    workerSearch = '';
    workerFilter = 'active';
    document.getElementById('modal-nomina-title').textContent = 'Nueva nómina';
    document.getElementById('nomina-name').value = '';
    document.getElementById('nomina-description').value = '';
    document.getElementById('nomina-status').value = 'active';
    const search = document.getElementById('nomina-worker-search');
    if (search) search.value = '';
    document.querySelectorAll('.picker-filter-btn').forEach(b => b.classList.toggle('active', b.dataset.pickerFilter === 'active'));
    renderWorkerPicker();
    updateWorkersCount();
    updateMasterCheck();
    App.openModal('modal-nomina');
  }

  function edit(id) {
    const n = DataStore.getNominaById(id);
    if (!n) return;
    editingId = id;
    selectedWorkers = new Set(n.workerIds || []);
    workerSearch = '';
    workerFilter = 'active';
    document.getElementById('modal-nomina-title').textContent = 'Editar nómina';
    document.getElementById('nomina-name').value = n.name;
    document.getElementById('nomina-description').value = n.description || '';
    document.getElementById('nomina-status').value = n.status || 'active';
    const search = document.getElementById('nomina-worker-search');
    if (search) search.value = '';
    document.querySelectorAll('.picker-filter-btn').forEach(b => b.classList.toggle('active', b.dataset.pickerFilter === 'active'));
    renderWorkerPicker();
    updateWorkersCount();
    updateMasterCheck();
    App.openModal('modal-nomina');
  }

  function renderWorkerPicker() {
    const container = document.getElementById('nomina-workers-picker');
    if (!container) return;
    const trades = DataStore.getTrades();
    const workers = getVisibleWorkers();

    if (workers.length === 0) {
      container.innerHTML = `<div class="picker-empty"><i data-lucide="users-round"></i><p>Sin resultados</p><small>Cambia el filtro o limpia la búsqueda.</small></div>`;
      refreshIcons();
      return;
    }

    container.innerHTML = workers.map(w => {
      const t = trades.find(tr => tr.id === w.tradeId) || { name: '—' };
      const initials = w.name.split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
      const checked = selectedWorkers.has(w.id);
      return `
        <label class="worker-pick-row ${checked ? 'selected' : ''} ${w.status === 'inactive' ? 'is-inactive' : ''}" role="option" aria-selected="${checked}">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="Nominas.toggleWorker(${w.id}, this.checked)" aria-label="Seleccionar ${w.name}">
          <div class="worker-pick-avatar">${initials}</div>
          <div class="worker-pick-info">
            <div class="worker-pick-name">${w.name} ${w.status === 'inactive' ? '<span class="badge badge-gray" style="margin-left:6px">Inactivo</span>' : ''}</div>
            <div class="worker-pick-trade">${t.name}</div>
          </div>
          <div class="worker-pick-pay">${DataStore.formatMXN(t.weeklyPay || 0)}</div>
        </label>`;
    }).join('');
    refreshIcons();
  }

  function toggleWorker(id, checked) {
    if (checked) selectedWorkers.add(id); else selectedWorkers.delete(id);
    updateWorkersCount();
    updateMasterCheck();
    const labels = document.querySelectorAll('.worker-pick-row');
    labels.forEach(l => {
      const cb = l.querySelector('input');
      if (cb && cb.checked) { l.classList.add('selected'); l.setAttribute('aria-selected', 'true'); }
      else { l.classList.remove('selected'); l.setAttribute('aria-selected', 'false'); }
    });
  }

  function updateWorkersCount() {
    const el = document.getElementById('nomina-workers-count');
    if (el) el.textContent = selectedWorkers.size;
  }

  function saveNomina() {
    const name = document.getElementById('nomina-name').value.trim();
    const description = document.getElementById('nomina-description').value.trim();
    const status = document.getElementById('nomina-status').value;
    if (!name) { App.showToast('El nombre es obligatorio.', 'error'); return; }

    const workerIds = Array.from(selectedWorkers);

    if (editingId) {
      DataStore.updateNomina(editingId, { name, description, status, workerIds });
      App.showToast('Nómina actualizada correctamente.', 'success');
    } else {
      const created = DataStore.addNomina({ name, description, status, workerIds });
      if (!DataStore.getActiveNominaId()) DataStore.setActiveNomina(created.id);
      App.showToast('Nómina creada correctamente.', 'success');
    }

    App.closeModal('modal-nomina');
    editingId = null;
    selectedWorkers.clear();
    renderActiveLabel();
    if (currentTab === 'switch') renderSwitch();
    if (currentTab === 'list') renderList();
    if (currentTab === 'summary') renderSummary();
    if (typeof App.updateDashboardMetrics === 'function') App.updateDashboardMetrics();
  }

  function confirmDelete(id) {
    const n = DataStore.getNominaById(id);
    if (!n) return;
    App.confirm(`¿Eliminar la nómina <strong>${n.name}</strong>?<br>Los trabajadores seguirán existiendo, pero quedarán sin asignar.`, () => {
      DataStore.deleteNomina(id);
      const active = DataStore.getActiveNominaId();
      if (active === id) {
        const remaining = DataStore.getNominas();
        DataStore.setActiveNomina(remaining[0] ? remaining[0].id : null);
      }
      App.showToast('Nómina eliminada.', 'success');
      renderActiveLabel();
      if (currentTab === 'switch') renderSwitch();
      if (currentTab === 'list') renderList();
      if (currentTab === 'summary') renderSummary();
    });
  }

  function refreshIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }

  return {
    render, renderSwitch, renderList, renderSummary,
    setActive, viewDetail, renderDetail,
    edit, confirmDelete, toggleWorker
  };
})();
