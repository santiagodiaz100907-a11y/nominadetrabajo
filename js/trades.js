/* ═══════════════════════════════════════════════════════
   TRADES.JS — CRUD de oficios
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Trades = (() => {
  'use strict';

  let editingId = null;

  function render() {
    renderTable();
    setupEvents();
  }

  function renderTable() {
    const tbody = document.getElementById('trades-tbody');
    if (!tbody) return;

    const trades = DataStore.getTrades();
    const workers = DataStore.getWorkers();

    if (trades.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="table-empty">
              <i data-lucide="briefcase"></i>
              <p>No hay oficios registrados</p>
              <small>Agrega el primer oficio usando el botón de arriba</small>
            </div>
          </td>
        </tr>
      `;
      refreshIcons();
      return;
    }

    tbody.innerHTML = trades.map(trade => {
      const count = workers.filter(w => w.tradeId === trade.id && w.status === 'active').length;
      return `
        <tr>
          <td style="font-weight:600">${trade.name}</td>
          <td>${trade.description || '-'}</td>
          <td class="font-mono">${DataStore.formatMXN(trade.weeklyPay)}</td>
          <td><span class="badge badge-blue">${count} trabajador${count !== 1 ? 'es' : ''}</span></td>
          <td>
            <div class="row-actions">
              <button class="row-action-btn" onclick="Trades.edit(${trade.id})" title="Editar">
                <i data-lucide="pencil"></i>
              </button>
              <button class="row-action-btn danger" onclick="Trades.confirmDelete(${trade.id})" title="Eliminar">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const counter = document.getElementById('trades-count');
    if (counter) counter.textContent = `${trades.length} oficio${trades.length !== 1 ? 's' : ''}`;

    refreshIcons();
  }

  function setupEvents() {
    const addBtn = document.getElementById('btn-add-trade');
    if (addBtn) {
      addBtn.onclick = () => {
        editingId = null;
        const title = document.querySelector('#modal-trade .modal-title');
        if (title) title.textContent = 'Agregar oficio';
        App.openModal('modal-trade');
      };
    }

    const form = document.getElementById('form-trade');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        saveTrade();
      };
    }
  }

  function saveTrade() {
    const name = document.getElementById('trade-name')?.value.trim();
    const weeklyPay = parseFloat(document.getElementById('trade-pay')?.value);
    const description = document.getElementById('trade-description')?.value.trim();

    if (!name) {
      App.showToast('El nombre del oficio es obligatorio.', 'error');
      return;
    }
    if (!weeklyPay || weeklyPay <= 0) {
      App.showToast('El pago semanal debe ser mayor a 0.', 'error');
      return;
    }

    try {
      if (editingId) {
        DataStore.updateTrade(editingId, { name, weeklyPay, description });
        App.showToast('Oficio actualizado correctamente.', 'success');
      } else {
        DataStore.addTrade({ name, weeklyPay, description });
        App.showToast('Oficio registrado correctamente.', 'success');
      }

      App.closeModal('modal-trade');
      renderTable();
      App.updateDashboardMetrics();
    } catch (error) {
      App.showToast('Error al guardar el oficio.', 'error');
    }
  }

  function edit(id) {
    const trade = DataStore.getTradeById(id);
    if (!trade) return;

    editingId = id;
    document.getElementById('trade-name').value = trade.name;
    document.getElementById('trade-pay').value = trade.weeklyPay;
    document.getElementById('trade-description').value = trade.description || '';

    const title = document.querySelector('#modal-trade .modal-title');
    if (title) title.textContent = 'Editar oficio';

    App.openModal('modal-trade');
  }

  function confirmDelete(id) {
    const trade = DataStore.getTradeById(id);
    if (!trade) return;

    App.confirm(
      `¿Eliminar el oficio <strong>${trade.name}</strong>?<br>No se puede eliminar si tiene trabajadores asignados.`,
      () => {
        const result = DataStore.deleteTrade(id);
        if (result.error) {
          App.showToast(result.error, 'error');
        } else {
          App.showToast('Oficio eliminado correctamente.', 'success');
          renderTable();
          App.updateDashboardMetrics();
        }
      }
    );
  }

  function refreshIcons() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  return { render, edit, confirmDelete };
})();
