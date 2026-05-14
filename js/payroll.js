/* ═══════════════════════════════════════════════════════
   PAYROLL.JS — Cálculo y vista de nómina
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Payroll = (() => {
  'use strict';

  let viewMode = 'weekly'; // 'weekly' | 'monthly'

  function render() {
    renderSummary();
    renderTable();
    setupEvents();
  }

  function renderSummary() {
    const container = document.getElementById('payroll-summary');
    if (!container) return;

    const weekId = DataStore.getCurrentWeekId();
    const summary = DataStore.getPayrollSummary(weekId);

    container.innerHTML = `
      <div class="payroll-card">
        <div class="label">Nómina estimada (base)</div>
        <div class="value">${DataStore.formatMXN(summary.totalEstimated)}</div>
      </div>
      <div class="payroll-card">
        <div class="label">Nómina real (calculada)</div>
        <div class="value" style="color:var(--green)">${DataStore.formatMXN(summary.totalReal)}</div>
      </div>
      <div class="payroll-card">
        <div class="label">Diferencia por faltas</div>
        <div class="value" style="color:var(--red)">-${DataStore.formatMXN(summary.difference)}</div>
      </div>
      <div class="payroll-card">
        <div class="label">Trabajadores calculados</div>
        <div class="value">${summary.totalWorkers}</div>
      </div>
      <div class="payroll-card">
        <div class="label">Asistencia promedio</div>
        <div class="value">${summary.avgAttendance}%</div>
      </div>
    `;
  }

  function renderTable() {
    const tbody = document.getElementById('payroll-tbody');
    if (!tbody) return;

    const weekId = DataStore.getCurrentWeekId();
    const summary = DataStore.getPayrollSummary(weekId);
    const payroll = summary.payroll;

    if (payroll.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="table-empty">
              <i data-lucide="calculator"></i>
              <p>No hay datos de nómina</p>
              <small>Registra asistencia para calcular la nómina</small>
            </div>
          </td>
        </tr>
      `;
      refreshIcons();
      return;
    }

    tbody.innerHTML = payroll.map(p => {
      const pctWorked = ((p.daysWorked / p.totalDays) * 100).toFixed(0);
      const badgeClass = pctWorked >= 90 ? 'badge-green' : pctWorked >= 70 ? 'badge-yellow' : 'badge-red';

      return `
        <tr>
          <td style="font-weight:600">${p.workerName}</td>
          <td>${p.tradeName}</td>
          <td class="font-mono">${DataStore.formatMXN(p.weeklyBase)}</td>
          <td class="text-center">${p.daysWorked}/${p.totalDays}</td>
          <td class="text-center"><span class="badge ${badgeClass}">${pctWorked}%</span></td>
          <td class="font-mono" style="font-weight:700">${DataStore.formatMXN(p.totalPay)}</td>
        </tr>
      `;
    }).join('');

    // Footer
    const tfoot = document.getElementById('payroll-tfoot');
    if (tfoot) {
      tfoot.innerHTML = `
        <tr>
          <td colspan="3" style="font-weight:700">Total</td>
          <td></td>
          <td class="text-center"><span class="badge badge-blue">${summary.avgAttendance}%</span></td>
          <td class="font-mono" style="font-weight:700;font-size:15px">${DataStore.formatMXN(summary.totalReal)}</td>
        </tr>
      `;
    }
  }

  function showMonthly() {
    viewMode = 'monthly';
    const tabWeekly = document.getElementById('tab-payroll-weekly');
    const tabMonthly = document.getElementById('tab-payroll-monthly');
    if (tabWeekly) tabWeekly.classList.remove('active');
    if (tabMonthly) tabMonthly.classList.add('active');

    // Show monthly summary
    const summary = DataStore.getPayrollSummary(DataStore.getCurrentWeekId());
    const monthlyEstimated = summary.totalEstimated * 4.33;
    const monthlyReal = summary.totalReal * 4.33;

    const container = document.getElementById('payroll-summary');
    if (container) {
      container.innerHTML = `
        <div class="payroll-card">
          <div class="label">Nómina mensual estimada</div>
          <div class="value">${DataStore.formatMXN(monthlyEstimated)}</div>
        </div>
        <div class="payroll-card">
          <div class="label">Nómina mensual real (proyectada)</div>
          <div class="value" style="color:var(--green)">${DataStore.formatMXN(monthlyReal)}</div>
        </div>
        <div class="payroll-card">
          <div class="label">Diferencia proyectada</div>
          <div class="value" style="color:var(--red)">-${DataStore.formatMXN(monthlyEstimated - monthlyReal)}</div>
        </div>
        <div class="payroll-card">
          <div class="label">Semanas en el mes</div>
          <div class="value">4.33</div>
        </div>
        <div class="payroll-card">
          <div class="label">Costo diario promedio</div>
          <div class="value">${DataStore.formatMXN(monthlyReal / 26)}</div>
        </div>
      `;
    }
  }

  function showWeekly() {
    viewMode = 'weekly';
    const tabWeekly = document.getElementById('tab-payroll-weekly');
    const tabMonthly = document.getElementById('tab-payroll-monthly');
    if (tabWeekly) tabWeekly.classList.add('active');
    if (tabMonthly) tabMonthly.classList.remove('active');
    renderSummary();
  }

  function setupEvents() {
    const tabWeekly = document.getElementById('tab-payroll-weekly');
    const tabMonthly = document.getElementById('tab-payroll-monthly');

    if (tabWeekly) tabWeekly.onclick = () => showWeekly();
    if (tabMonthly) tabMonthly.onclick = () => showMonthly();

    const calcBtn = document.getElementById('btn-calculate-payroll');
    if (calcBtn) {
      calcBtn.onclick = () => {
        renderSummary();
        renderTable();
        App.showToast('Nómina calculada correctamente.', 'success');
      };
    }
  }

  function refreshIcons() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  return { render, showMonthly, showWeekly };
})();
