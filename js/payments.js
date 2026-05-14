/* ═══════════════════════════════════════════════════════
   PAYMENTS.JS — CRUD de pagos, anticipos y bonos
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Payments = (() => {
  'use strict';

  let editingId = null;
  let typeFilter = 'all';
  let searchQuery = '';

  function render() {
    renderStats();
    renderTable();
    setupEvents();
    refreshIcons();
  }

  function renderStats() {
    const container = document.getElementById('payments-stats');
    if (!container) return;
    const s = DataStore.getPaymentsStats();
    container.innerHTML = `
      <div class="stat-item"><div class="stat-icon" style="background:var(--primary-50);color:var(--primary)"><i data-lucide="banknote" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${DataStore.formatMXN(s.totalMonth)}</div><div class="stat-label">Total del mes</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--green-bg);color:var(--green)"><i data-lucide="check-circle-2" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${DataStore.formatMXN(s.paidMonth)}</div><div class="stat-label">Pagado</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--yellow-bg);color:var(--yellow-text)"><i data-lucide="clock" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${DataStore.formatMXN(s.pendingMonth)}</div><div class="stat-label">Pendiente</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--accent-light);color:var(--accent)"><i data-lucide="hand-coins" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${DataStore.formatMXN(s.advancesMonth)}</div><div class="stat-label">Anticipos</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--pink-bg);color:var(--pink)"><i data-lucide="gift" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${DataStore.formatMXN(s.bonusesMonth)}</div><div class="stat-label">Bonos</div></div></div>
    `;
  }

  function getFiltered() {
    let payments = DataStore.getPayments();
    if (typeFilter === 'pending') payments = payments.filter(p => p.status === 'pending');
    else if (typeFilter !== 'all') payments = payments.filter(p => p.type === typeFilter);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const workers = DataStore.getWorkers();
      payments = payments.filter(p => {
        const w = workers.find(w => w.id === p.workerId);
        return (w && w.name.toLowerCase().includes(q)) ||
               (p.concept || '').toLowerCase().includes(q);
      });
    }
    return payments.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  function renderTable() {
    const tbody = document.getElementById('payments-tbody');
    if (!tbody) return;
    const payments = getFiltered();
    const workers = DataStore.getWorkers();
    const nominas = DataStore.getNominas();

    if (payments.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="table-empty"><i data-lucide="banknote" aria-hidden="true"></i><p>Sin pagos</p><small>Registra tu primer pago con el botón de arriba.</small></div></td></tr>`;
      refreshIcons();
      const counter = document.getElementById('payments-count');
      if (counter) counter.textContent = '0 pagos';
      return;
    }

    tbody.innerHTML = payments.map(p => {
      const w = workers.find(x => x.id === p.workerId) || { name: '—' };
      const n = p.nominaId ? (nominas.find(x => x.id === p.nominaId) || null) : null;
      const initials = w.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      const typeMeta = getTypeMeta(p.type);
      const methodMeta = getMethodMeta(p.method);
      const statusMeta = getStatusMeta(p.status);
      return `
        <tr>
          <td><span style="font-weight:600">${DataStore.formatDate(p.date)}</span></td>
          <td><div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar-sm" aria-hidden="true">${initials}</div><span style="font-weight:600;font-size:13px">${w.name}</span></div></td>
          <td><span class="type-pill type-${p.type}"><i data-lucide="${typeMeta.icon}" aria-hidden="true"></i>${typeMeta.label}</span></td>
          <td>${p.concept || '—'}</td>
          <td>${n ? `<span class="badge badge-violet">${n.name}</span>` : '<span style="color:var(--text-muted)">—</span>'}</td>
          <td><span class="method-pill"><i data-lucide="${methodMeta.icon}" aria-hidden="true"></i>${methodMeta.label}</span></td>
          <td class="font-mono" style="font-weight:700">${DataStore.formatMXN(p.amount)}</td>
          <td><span class="badge ${statusMeta.cls}">${statusMeta.label}</span></td>
          <td class="text-right">
            <div class="row-actions">
              ${p.status === 'pending' ? `<button class="row-action-btn success" onclick="Payments.markPaid(${p.id})" title="Marcar pagado" aria-label="Marcar pagado"><i data-lucide="check" aria-hidden="true"></i></button>` : ''}
              <button class="row-action-btn" onclick="Payments.edit(${p.id})" title="Editar" aria-label="Editar"><i data-lucide="pencil" aria-hidden="true"></i></button>
              <button class="row-action-btn danger" onclick="Payments.confirmDelete(${p.id})" title="Eliminar" aria-label="Eliminar"><i data-lucide="trash-2" aria-hidden="true"></i></button>
            </div>
          </td>
        </tr>`;
    }).join('');

    const counter = document.getElementById('payments-count');
    if (counter) counter.textContent = `${payments.length} pago${payments.length !== 1 ? 's' : ''}`;
    refreshIcons();
  }

  function getTypeMeta(type) {
    return ({
      payroll: { label: 'Nómina', icon: 'wallet' },
      advance: { label: 'Anticipo', icon: 'hand-coins' },
      bonus: { label: 'Bono', icon: 'gift' }
    })[type] || { label: type, icon: 'circle' };
  }

  function getMethodMeta(method) {
    return ({
      cash: { label: 'Efectivo', icon: 'banknote' },
      transfer: { label: 'Transferencia', icon: 'arrow-right-left' },
      check: { label: 'Cheque', icon: 'file-text' }
    })[method] || { label: method || '—', icon: 'circle' };
  }

  function getStatusMeta(status) {
    return ({
      paid: { label: 'Pagado', cls: 'badge-green' },
      pending: { label: 'Pendiente', cls: 'badge-yellow' },
      cancelled: { label: 'Cancelado', cls: 'badge-red' }
    })[status] || { label: status, cls: 'badge-gray' };
  }

  function setupEvents() {
    const addBtn = document.getElementById('btn-add-payment');
    if (addBtn) addBtn.onclick = () => openNew();

    const exportBtn = document.getElementById('btn-export-payments');
    if (exportBtn) exportBtn.onclick = () => exportCSV();

    document.querySelectorAll('[data-payment-filter]').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('[data-payment-filter]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        typeFilter = btn.dataset.paymentFilter;
        renderTable();
      };
    });

    const search = document.getElementById('payments-search');
    if (search) search.oninput = (e) => { searchQuery = e.target.value.trim(); renderTable(); };

    const form = document.getElementById('form-payment');
    if (form) form.onsubmit = (e) => { e.preventDefault(); save(); };
  }

  function openNew() {
    editingId = null;
    document.getElementById('modal-payment-title').textContent = 'Registrar pago';
    document.getElementById('form-payment').reset();
    document.getElementById('payment-date').value = new Date().toISOString().split('T')[0];
    populateSelects();
    App.openModal('modal-payment');
  }

  function edit(id) {
    const p = DataStore.getPaymentById(id);
    if (!p) return;
    editingId = id;
    document.getElementById('modal-payment-title').textContent = 'Editar pago';
    populateSelects();
    document.getElementById('payment-type').value = p.type;
    document.getElementById('payment-status').value = p.status;
    document.getElementById('payment-worker').value = p.workerId;
    document.getElementById('payment-nomina').value = p.nominaId || '';
    document.getElementById('payment-amount').value = p.amount;
    document.getElementById('payment-method').value = p.method;
    document.getElementById('payment-date').value = p.date;
    document.getElementById('payment-concept').value = p.concept || '';
    App.openModal('modal-payment');
  }

  function populateSelects() {
    const wSel = document.getElementById('payment-worker');
    const nSel = document.getElementById('payment-nomina');
    if (wSel) {
      const workers = DataStore.getActiveWorkers();
      wSel.innerHTML = '<option value="">Seleccionar...</option>' + workers.map(w => `<option value="${w.id}">${w.name}</option>`).join('');
    }
    if (nSel) {
      const nominas = DataStore.getNominas();
      nSel.innerHTML = '<option value="">Sin asignar</option>' + nominas.map(n => `<option value="${n.id}">${n.name}</option>`).join('');
    }
  }

  function save() {
    const data = {
      type: document.getElementById('payment-type').value,
      status: document.getElementById('payment-status').value,
      workerId: parseInt(document.getElementById('payment-worker').value),
      nominaId: parseInt(document.getElementById('payment-nomina').value) || null,
      amount: parseFloat(document.getElementById('payment-amount').value),
      method: document.getElementById('payment-method').value,
      date: document.getElementById('payment-date').value,
      concept: document.getElementById('payment-concept').value.trim()
    };
    if (!data.workerId) { App.showToast('Selecciona un trabajador.', 'error'); return; }
    if (!data.amount || data.amount <= 0) { App.showToast('Monto inválido.', 'error'); return; }

    if (editingId) {
      DataStore.updatePayment(editingId, data);
      App.showToast('Pago actualizado.', 'success');
    } else {
      DataStore.addPayment(data);
      App.showToast('Pago registrado.', 'success');
    }
    App.closeModal('modal-payment');
    render();
  }

  function markPaid(id) {
    DataStore.updatePayment(id, { status: 'paid' });
    App.showToast('Pago marcado como pagado.', 'success');
    render();
  }

  function confirmDelete(id) {
    const p = DataStore.getPaymentById(id);
    if (!p) return;
    App.confirm(`¿Eliminar el pago de <strong>${DataStore.formatMXN(p.amount)}</strong>?`, () => {
      DataStore.deletePayment(id);
      App.showToast('Pago eliminado.', 'success');
      render();
    });
  }

  function exportCSV() {
    const payments = getFiltered();
    const workers = DataStore.getWorkers();
    const nominas = DataStore.getNominas();
    const rows = payments.map(p => {
      const w = workers.find(x => x.id === p.workerId) || { name: '' };
      const n = p.nominaId ? (nominas.find(x => x.id === p.nominaId) || { name: '' }) : { name: '' };
      return [p.date, w.name, p.type, p.concept || '', n.name, p.method, p.amount, p.status];
    });
    const csv = ['Fecha,Trabajador,Tipo,Concepto,Nómina,Método,Monto,Estado'].concat(rows.map(r => r.map(v => `"${v}"`).join(','))).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `pagos-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    App.showToast('Pagos exportados.', 'success');
  }

  function refreshIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }

  return { render, edit, confirmDelete, markPaid };
})();
