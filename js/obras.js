/* ═══════════════════════════════════════════════════════
   OBRAS.JS — CRUD de obras / proyectos
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Obras = (() => {
  'use strict';

  let editingId = null;
  let viewMode = 'cards'; // cards | table
  let statusFilter = 'all';

  function render() {
    renderStats();
    renderContent();
    setupEvents();
    refreshIcons();
  }

  function renderStats() {
    const container = document.getElementById('obras-stats');
    if (!container) return;
    const s = DataStore.getObrasStats();
    container.innerHTML = `
      <div class="stat-item"><div class="stat-icon" style="background:var(--primary-50);color:var(--primary)"><i data-lucide="building-2" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.total}</div><div class="stat-label">Obras totales</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--green-bg);color:var(--green)"><i data-lucide="hammer" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.active}</div><div class="stat-label">Activas</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--yellow-bg);color:var(--yellow-text)"><i data-lucide="pause" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.paused}</div><div class="stat-label">En pausa</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--accent-light);color:var(--accent)"><i data-lucide="check-circle-2" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.completed}</div><div class="stat-label">Completadas</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--cyan-bg);color:var(--cyan)"><i data-lucide="banknote" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${DataStore.formatMXN(s.activeBudget)}</div><div class="stat-label">Presupuesto activo</div></div></div>
    `;
  }

  function getFiltered() {
    let obras = DataStore.getObras();
    if (statusFilter !== 'all') obras = obras.filter(o => o.status === statusFilter);
    return obras;
  }

  function renderContent() {
    const container = document.getElementById('obras-content');
    if (!container) return;
    const obras = getFiltered();

    if (obras.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-state-icon"><i data-lucide="building-2" aria-hidden="true"></i></div><h3>Sin obras</h3><p>Crea tu primera obra para comenzar a gestionar proyectos.</p><button class="btn btn-primary" onclick="document.getElementById('btn-add-obra').click()"><i data-lucide="plus" aria-hidden="true"></i>Nueva obra</button></div>`;
      refreshIcons();
      return;
    }

    if (viewMode === 'cards') container.innerHTML = renderCards(obras);
    else container.innerHTML = renderTable(obras);
    refreshIcons();
  }

  function renderCards(obras) {
    return `<div class="obras-grid">${obras.map(o => {
      const supervisor = DataStore.getWorkers().find(w => w.name === o.supervisor) || null;
      const nomina = o.nominaId ? DataStore.getNominaById(o.nominaId) : null;
      const statusInfo = getStatusInfo(o.status);
      return `
        <article class="obra-card" data-status="${o.status}">
          <div class="obra-card-header">
            <div class="obra-card-status status-${o.status}">
              <span class="obra-status-dot"></span>${statusInfo.label}
            </div>
            <div class="row-actions">
              <button class="row-action-btn" onclick="Obras.edit(${o.id})" title="Editar" aria-label="Editar ${o.name}"><i data-lucide="pencil" aria-hidden="true"></i></button>
              <button class="row-action-btn danger" onclick="Obras.confirmDelete(${o.id})" title="Eliminar" aria-label="Eliminar ${o.name}"><i data-lucide="trash-2" aria-hidden="true"></i></button>
            </div>
          </div>
          <h3 class="obra-card-title">${o.name}</h3>
          <div class="obra-card-address"><i data-lucide="map-pin" aria-hidden="true"></i>${o.address || 'Sin dirección'}</div>
          <div class="obra-card-progress">
            <div class="obra-card-progress-label">
              <span>Avance</span>
              <strong>${o.progress || 0}%</strong>
            </div>
            <div class="obra-progress-bar"><div class="obra-progress-fill status-${o.status}" style="width:${o.progress || 0}%"></div></div>
          </div>
          <dl class="obra-card-meta">
            <div><dt>Supervisor</dt><dd>${o.supervisor || '—'}</dd></div>
            <div><dt>Inicio</dt><dd>${DataStore.formatDate(o.startDate)}</dd></div>
            <div><dt>Fin estimado</dt><dd>${DataStore.formatDate(o.endDate)}</dd></div>
            <div><dt>Presupuesto</dt><dd class="font-mono">${DataStore.formatMXN(o.budget || 0)}</dd></div>
          </dl>
          ${nomina ? `<div class="obra-card-nomina"><i data-lucide="layers" aria-hidden="true"></i><span>Nómina:</span><strong>${nomina.name}</strong></div>` : ''}
          ${o.notes ? `<div class="obra-card-notes"><i data-lucide="sticky-note" aria-hidden="true"></i>${o.notes}</div>` : ''}
        </article>`;
    }).join('')}</div>`;
  }

  function renderTable(obras) {
    return `
      <div class="table-container">
        <table class="data-table">
          <thead><tr><th>Obra</th><th>Estado</th><th>Avance</th><th>Inicio</th><th>Fin</th><th>Supervisor</th><th>Presupuesto</th><th class="text-right">Acciones</th></tr></thead>
          <tbody>
            ${obras.map(o => {
              const s = getStatusInfo(o.status);
              return `<tr>
                <td><div style="font-weight:600">${o.name}</div><div style="font-size:11px;color:var(--text-muted)">${o.address || ''}</div></td>
                <td><span class="badge status-badge status-${o.status}">${s.label}</span></td>
                <td><div class="obra-progress-bar small"><div class="obra-progress-fill status-${o.status}" style="width:${o.progress || 0}%"></div></div><small>${o.progress || 0}%</small></td>
                <td>${DataStore.formatDate(o.startDate)}</td>
                <td>${DataStore.formatDate(o.endDate)}</td>
                <td>${o.supervisor || '—'}</td>
                <td class="font-mono">${DataStore.formatMXN(o.budget || 0)}</td>
                <td class="text-right"><div class="row-actions"><button class="row-action-btn" onclick="Obras.edit(${o.id})" aria-label="Editar"><i data-lucide="pencil"></i></button><button class="row-action-btn danger" onclick="Obras.confirmDelete(${o.id})" aria-label="Eliminar"><i data-lucide="trash-2"></i></button></div></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  }

  function getStatusInfo(status) {
    return ({
      active: { label: 'Activa', icon: 'hammer' },
      paused: { label: 'En pausa', icon: 'pause' },
      completed: { label: 'Completada', icon: 'check-circle-2' }
    })[status] || { label: status, icon: 'circle' };
  }

  function setupEvents() {
    const addBtn = document.getElementById('btn-add-obra');
    if (addBtn) addBtn.onclick = () => openNew();

    document.querySelectorAll('[data-obra-filter]').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('[data-obra-filter]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        statusFilter = btn.dataset.obraFilter;
        renderContent();
      };
    });

    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.view-toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        viewMode = btn.dataset.view;
        renderContent();
      };
    });

    const form = document.getElementById('form-obra');
    if (form) form.onsubmit = (e) => { e.preventDefault(); save(); };
  }

  function openNew() {
    editingId = null;
    document.getElementById('modal-obra-title').textContent = 'Nueva obra';
    document.getElementById('form-obra').reset();
    document.getElementById('obra-progress').value = 0;
    document.getElementById('obra-start-date').value = new Date().toISOString().split('T')[0];
    populateSelects();
    App.openModal('modal-obra');
  }

  function edit(id) {
    const o = DataStore.getObraById(id);
    if (!o) return;
    editingId = id;
    document.getElementById('modal-obra-title').textContent = 'Editar obra';
    populateSelects();
    document.getElementById('obra-name').value = o.name;
    document.getElementById('obra-status').value = o.status;
    document.getElementById('obra-address').value = o.address || '';
    document.getElementById('obra-supervisor').value = o.supervisor || '';
    document.getElementById('obra-nomina').value = o.nominaId || '';
    document.getElementById('obra-start-date').value = o.startDate || '';
    document.getElementById('obra-end-date').value = o.endDate || '';
    document.getElementById('obra-budget').value = o.budget || '';
    document.getElementById('obra-progress').value = o.progress || 0;
    document.getElementById('obra-notes').value = o.notes || '';
    App.openModal('modal-obra');
  }

  function populateSelects() {
    const supSelect = document.getElementById('obra-supervisor');
    const nomSelect = document.getElementById('obra-nomina');
    if (supSelect) {
      const workers = DataStore.getActiveWorkers();
      supSelect.innerHTML = '<option value="">Seleccionar...</option>' + workers.map(w => `<option value="${w.name}">${w.name}</option>`).join('');
    }
    if (nomSelect) {
      const nominas = DataStore.getNominas();
      nomSelect.innerHTML = '<option value="">Sin asignar</option>' + nominas.map(n => `<option value="${n.id}">${n.name}</option>`).join('');
    }
  }

  function save() {
    const data = {
      name: document.getElementById('obra-name').value.trim(),
      status: document.getElementById('obra-status').value,
      address: document.getElementById('obra-address').value.trim(),
      supervisor: document.getElementById('obra-supervisor').value,
      nominaId: parseInt(document.getElementById('obra-nomina').value) || null,
      startDate: document.getElementById('obra-start-date').value,
      endDate: document.getElementById('obra-end-date').value,
      budget: parseFloat(document.getElementById('obra-budget').value) || 0,
      progress: parseInt(document.getElementById('obra-progress').value) || 0,
      notes: document.getElementById('obra-notes').value.trim()
    };
    if (!data.name) { App.showToast('El nombre es obligatorio.', 'error'); return; }

    if (editingId) {
      DataStore.updateObra(editingId, data);
      App.showToast('Obra actualizada.', 'success');
    } else {
      DataStore.addObra(data);
      App.showToast('Obra creada.', 'success');
    }
    App.closeModal('modal-obra');
    render();
  }

  function confirmDelete(id) {
    const o = DataStore.getObraById(id);
    if (!o) return;
    App.confirm(`¿Eliminar la obra <strong>${o.name}</strong>?`, () => {
      DataStore.deleteObra(id);
      App.showToast('Obra eliminada.', 'success');
      render();
    });
  }

  function refreshIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }

  return { render, edit, confirmDelete };
})();
