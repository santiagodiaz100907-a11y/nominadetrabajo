/* ═══════════════════════════════════════════════════════
   WORKERS.JS — CRUD + multi-select + bulk actions
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Workers = (() => {
  'use strict';

  let editingId = null;
  let searchQuery = '';
  let statusFilter = 'all';
  let selected = new Set();

  function render() {
    renderTable();
    setupEvents();
    updateBulkBar();
  }

  function getFilteredWorkers() {
    let workers = DataStore.getWorkers();
    if (statusFilter === 'active') workers = workers.filter(w => w.status === 'active');
    else if (statusFilter === 'inactive') workers = workers.filter(w => w.status === 'inactive');
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      workers = workers.filter(w => {
        const trade = DataStore.getTradeById(w.tradeId);
        return w.name.toLowerCase().includes(q) ||
               (trade && trade.name.toLowerCase().includes(q)) ||
               (w.phone || '').includes(q);
      });
    }
    return workers;
  }

  function renderTable() {
    const tbody = document.getElementById('workers-tbody');
    if (!tbody) return;

    const workers = getFilteredWorkers();
    const trades = DataStore.getTrades();

    if (workers.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="table-empty">
              <i data-lucide="users-round" aria-hidden="true"></i>
              <p>${searchQuery || statusFilter !== 'all' ? 'No se encontraron resultados' : 'No hay trabajadores registrados'}</p>
              <small>${searchQuery || statusFilter !== 'all' ? 'Limpia los filtros o intenta con otra búsqueda' : 'Agrega el primer trabajador con el botón de arriba'}</small>
            </div>
          </td>
        </tr>`;
      refreshIcons();
      updateMasterCheckbox(workers);
      return;
    }

    tbody.innerHTML = workers.map(worker => {
      const trade = trades.find(t => t.id === worker.tradeId) || { name: 'Sin oficio', weeklyPay: 0 };
      const statusClass = worker.status === 'active' ? 'badge-green' : 'badge-gray';
      const statusText = worker.status === 'active' ? 'Activo' : 'Inactivo';
      const initials = worker.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      const isChecked = selected.has(worker.id);
      const rowClass = isChecked ? 'is-selected' : '';

      return `
        <tr class="${rowClass}" data-worker-row="${worker.id}">
          <td class="col-checkbox"><input type="checkbox" data-worker-check="${worker.id}" ${isChecked ? 'checked' : ''} aria-label="Seleccionar ${worker.name}"></td>
          <td>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="avatar avatar-sm" aria-hidden="true">${initials}</div>
              <div>
                <div style="font-weight:600;font-size:13px">${worker.name}</div>
                <div style="font-size:11px;color:var(--text-muted)">${worker.phone || '—'}</div>
              </div>
            </div>
          </td>
          <td>${trade.name}</td>
          <td class="font-mono">${DataStore.formatMXN(trade.weeklyPay)}</td>
          <td><span class="badge ${statusClass}">${statusText}</span></td>
          <td>${DataStore.formatDate(worker.startDate)}</td>
          <td class="text-right">
            <div class="row-actions">
              <button class="row-action-btn" onclick="Workers.edit(${worker.id})" title="Editar" aria-label="Editar ${worker.name}">
                <i data-lucide="pencil" aria-hidden="true"></i>
              </button>
              <button class="row-action-btn" onclick="Workers.toggleStatus(${worker.id})" title="${worker.status === 'active' ? 'Desactivar' : 'Activar'}" aria-label="${worker.status === 'active' ? 'Desactivar' : 'Activar'} ${worker.name}">
                <i data-lucide="${worker.status === 'active' ? 'user-x' : 'user-check'}" aria-hidden="true"></i>
              </button>
              <button class="row-action-btn danger" onclick="Workers.confirmDelete(${worker.id})" title="Eliminar" aria-label="Eliminar ${worker.name}">
                <i data-lucide="trash-2" aria-hidden="true"></i>
              </button>
            </div>
          </td>
        </tr>`;
    }).join('');

    const counter = document.getElementById('workers-count');
    if (counter) counter.textContent = `${workers.length} trabajador${workers.length !== 1 ? 'es' : ''}`;

    // Wire row checkboxes
    document.querySelectorAll('[data-worker-check]').forEach(cb => {
      cb.onchange = (e) => {
        const id = parseInt(cb.dataset.workerCheck);
        if (e.target.checked) selected.add(id); else selected.delete(id);
        document.querySelector(`[data-worker-row="${id}"]`)?.classList.toggle('is-selected', e.target.checked);
        updateBulkBar();
        updateMasterCheckbox(workers);
      };
    });

    refreshIcons();
    updateMasterCheckbox(workers);
  }

  function updateMasterCheckbox(workers) {
    const master = document.getElementById('workers-select-all');
    if (!master) return;
    if (workers.length === 0) { master.checked = false; master.indeterminate = false; return; }
    const inSelected = workers.filter(w => selected.has(w.id)).length;
    master.checked = inSelected === workers.length;
    master.indeterminate = inSelected > 0 && inSelected < workers.length;
  }

  function updateBulkBar() {
    const bar = document.getElementById('workers-bulk-toolbar');
    const count = document.getElementById('workers-bulk-count');
    if (!bar || !count) return;
    if (selected.size === 0) {
      bar.hidden = true;
    } else {
      bar.hidden = false;
      count.textContent = selected.size;
    }
  }

  function setupEvents() {
    const addBtn = document.getElementById('btn-add-worker');
    if (addBtn) addBtn.onclick = () => {
      editingId = null;
      populateTradeSelect();
      const title = document.querySelector('#modal-worker .modal-title');
      if (title) title.textContent = 'Agregar trabajador';
      App.openModal('modal-worker');
    };

    const searchInput = document.getElementById('workers-search');
    if (searchInput) searchInput.oninput = (e) => { searchQuery = e.target.value.trim(); renderTable(); };

    const filter = document.getElementById('workers-filter');
    if (filter) filter.onchange = (e) => { statusFilter = e.target.value; renderTable(); };

    const master = document.getElementById('workers-select-all');
    if (master) master.onchange = (e) => {
      const visible = getFilteredWorkers();
      if (e.target.checked) visible.forEach(w => selected.add(w.id));
      else visible.forEach(w => selected.delete(w.id));
      renderTable();
      updateBulkBar();
    };

    const form = document.getElementById('form-worker');
    if (form) form.onsubmit = (e) => { e.preventDefault(); saveWorker(); };

    // Bulk actions
    const bulkActivate = document.getElementById('workers-bulk-activate');
    if (bulkActivate) bulkActivate.onclick = () => bulkSetStatus('active');

    const bulkDeactivate = document.getElementById('workers-bulk-deactivate');
    if (bulkDeactivate) bulkDeactivate.onclick = () => bulkSetStatus('inactive');

    const bulkDelete = document.getElementById('workers-bulk-delete');
    if (bulkDelete) bulkDelete.onclick = () => bulkDeleteSelected();

    const bulkAssign = document.getElementById('workers-bulk-assign');
    if (bulkAssign) bulkAssign.onclick = () => openAssignModal();

    const bulkExport = document.getElementById('workers-bulk-export');
    if (bulkExport) bulkExport.onclick = () => exportSelected();

    const bulkClear = document.getElementById('workers-bulk-clear');
    if (bulkClear) bulkClear.onclick = () => { selected.clear(); renderTable(); updateBulkBar(); };

    const assignConfirm = document.getElementById('btn-assign-confirm');
    if (assignConfirm) assignConfirm.onclick = () => confirmAssign();
  }

  function bulkSetStatus(status) {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    DataStore.bulkUpdateWorkers(ids, { status });
    App.showToast(`${ids.length} trabajadores ${status === 'active' ? 'activados' : 'desactivados'}.`, 'success');
    renderTable();
    updateBulkBar();
    App.updateDashboardMetrics();
  }

  function bulkDeleteSelected() {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    App.confirm(`¿Eliminar <strong>${ids.length} trabajadores</strong>?<br>Esta acción no se puede deshacer y los quitará de todas las nóminas.`, () => {
      DataStore.bulkDeleteWorkers(ids);
      App.showToast(`${ids.length} trabajadores eliminados.`, 'success');
      selected.clear();
      renderTable();
      updateBulkBar();
      App.updateDashboardMetrics();
    });
  }

  function openAssignModal() {
    if (selected.size === 0) return;
    const sel = document.getElementById('assign-nomina-select');
    const count = document.getElementById('assign-count');
    if (count) count.textContent = selected.size;
    if (sel) {
      const nominas = DataStore.getNominas();
      sel.innerHTML = nominas.map(n => `<option value="${n.id}">${n.name}</option>`).join('') ||
        '<option value="">Sin nóminas — crea una primero</option>';
    }
    App.openModal('modal-assign-nomina');
  }

  function confirmAssign() {
    const sel = document.getElementById('assign-nomina-select');
    if (!sel || !sel.value) { App.showToast('Selecciona una nómina.', 'warning'); return; }
    const nominaId = parseInt(sel.value);
    const ids = Array.from(selected);
    DataStore.bulkAssignToNomina(ids, nominaId);
    const n = DataStore.getNominaById(nominaId);
    App.showToast(`${ids.length} trabajadores asignados a "${n.name}".`, 'success');
    App.closeModal('modal-assign-nomina');
    selected.clear();
    renderTable();
    updateBulkBar();
  }

  function exportSelected() {
    if (selected.size === 0) return;
    const ids = new Set(selected);
    const trades = DataStore.getTrades();
    const rows = DataStore.getWorkers().filter(w => ids.has(w.id)).map(w => {
      const t = trades.find(tr => tr.id === w.tradeId) || { name: '', weeklyPay: 0 };
      return [w.id, w.name, t.name, t.weeklyPay, w.status, w.phone || '', w.startDate || ''];
    });
    const csv = ['ID,Nombre,Oficio,Pago,Estado,Teléfono,Alta'].concat(rows.map(r => r.map(v => `"${v}"`).join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `trabajadores-seleccionados-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    App.showToast(`${selected.size} trabajadores exportados.`, 'success');
  }

  function populateTradeSelect() {
    const select = document.getElementById('worker-trade');
    if (!select) return;
    const trades = DataStore.getTrades();
    select.innerHTML = '<option value="">Seleccionar oficio...</option>' +
      trades.map(t => `<option value="${t.id}">${t.name} — ${DataStore.formatMXN(t.weeklyPay)}/sem</option>`).join('');
  }

  function saveWorker() {
    const name = document.getElementById('worker-name')?.value.trim();
    const tradeId = parseInt(document.getElementById('worker-trade')?.value);
    const phone = document.getElementById('worker-phone')?.value.trim();
    const startDate = document.getElementById('worker-start-date')?.value;

    if (!name) { showFieldError('worker-name', 'El nombre es obligatorio'); return; }
    if (!tradeId) { showFieldError('worker-trade', 'Selecciona un oficio'); return; }

    try {
      if (editingId) {
        DataStore.updateWorker(editingId, { name, tradeId, phone, startDate });
        App.showToast('Trabajador actualizado correctamente.', 'success');
      } else {
        DataStore.addWorker({ name, tradeId, phone, startDate });
        App.showToast('Trabajador registrado correctamente.', 'success');
      }
      App.closeModal('modal-worker');
      renderTable();
      App.updateDashboardMetrics();
    } catch (error) {
      App.showToast('Error al guardar el trabajador.', 'error');
      console.error(error);
    }
  }

  function edit(id) {
    const worker = DataStore.getWorkerById(id);
    if (!worker) { App.showToast('Trabajador no encontrado.', 'error'); return; }
    editingId = id;
    populateTradeSelect();
    document.getElementById('worker-name').value = worker.name;
    document.getElementById('worker-trade').value = worker.tradeId;
    document.getElementById('worker-phone').value = worker.phone || '';
    document.getElementById('worker-start-date').value = worker.startDate || '';
    const title = document.querySelector('#modal-worker .modal-title');
    if (title) title.textContent = 'Editar trabajador';
    App.openModal('modal-worker');
  }

  function toggleStatus(id) {
    const worker = DataStore.toggleWorkerStatus(id);
    if (worker) {
      const msg = worker.status === 'active' ? 'activado' : 'desactivado';
      App.showToast(`Trabajador ${msg} correctamente.`, 'success');
      renderTable();
      App.updateDashboardMetrics();
    }
  }

  function confirmDelete(id) {
    const worker = DataStore.getWorkerById(id);
    if (!worker) return;
    App.confirm(
      `¿Estás seguro de que deseas eliminar a <strong>${worker.name}</strong>?<br>Esta acción no se puede deshacer.`,
      () => {
        DataStore.deleteWorker(id);
        selected.delete(id);
        App.showToast('Trabajador eliminado correctamente.', 'success');
        renderTable();
        updateBulkBar();
        App.updateDashboardMetrics();
      }
    );
  }

  function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (field) {
      field.classList.add('error');
      const errorEl = field.parentElement.querySelector('.form-error');
      if (errorEl) errorEl.textContent = message;
      field.focus();
    }
  }

  function refreshIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }

  return { render, edit, toggleStatus, confirmDelete };
})();
