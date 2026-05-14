/* ═══════════════════════════════════════════════════════
   REPORTS.JS — Reportes e impresión
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Reports = (() => {
  'use strict';

  function render() {
    renderReport();
    setupEvents();
  }

  function renderReport() {
    const container = document.getElementById('report-content');
    if (!container) return;

    const settings = DataStore.getSettings();
    const weekId = DataStore.getCurrentWeekId();
    const summary = DataStore.getPayrollSummary(weekId);
    const attendanceStats = DataStore.getAttendanceStats(weekId);
    const payroll = summary.payroll;

    const weekDate = new Date(weekId + 'T12:00:00');
    const endDate = new Date(weekDate);
    endDate.setDate(endDate.getDate() + 5);

    const formatDateShort = (d) => d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });

    container.innerHTML = `
      <div class="report-preview" id="print-area">
        <div class="report-header">
          <div class="report-company">${settings.companyName}</div>
          <div class="report-title-text">Reporte de Nómina Semanal</div>
          <div class="report-date">Semana del ${formatDateShort(weekDate)} al ${formatDateShort(endDate)}</div>
        </div>

        <div class="report-summary-grid">
          <div class="report-summary-item">
            <div class="value">${summary.totalWorkers}</div>
            <div class="label">Trabajadores</div>
          </div>
          <div class="report-summary-item">
            <div class="value">${attendanceStats.rate}%</div>
            <div class="label">Asistencia</div>
          </div>
          <div class="report-summary-item">
            <div class="value">${DataStore.formatMXN(summary.totalReal)}</div>
            <div class="label">Nómina Total</div>
          </div>
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Trabajador</th>
              <th>Oficio</th>
              <th>Pago Base</th>
              <th>Días</th>
              <th>Asistencia</th>
              <th>Total a Pagar</th>
            </tr>
          </thead>
          <tbody>
            ${payroll.map((p, i) => {
              const pct = ((p.daysWorked / p.totalDays) * 100).toFixed(0);
              return `
                <tr>
                  <td>${i + 1}</td>
                  <td>${p.workerName}</td>
                  <td>${p.tradeName}</td>
                  <td>${DataStore.formatMXN(p.weeklyBase)}</td>
                  <td>${p.daysWorked}/${p.totalDays}</td>
                  <td>${pct}%</td>
                  <td style="font-weight:700">${DataStore.formatMXN(p.totalPay)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">TOTAL</td>
              <td>${DataStore.formatMXN(summary.totalEstimated)}</td>
              <td></td>
              <td>${summary.avgAttendance}%</td>
              <td style="font-weight:700;font-size:14px">${DataStore.formatMXN(summary.totalReal)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="report-footer">
          <span>Generado el ${new Date().toLocaleDateString('es-MX', { dateStyle: 'full' })}</span>
          <span>${settings.companyName} — Sistema de Nómina v1.0</span>
        </div>
      </div>
    `;
  }

  function printWeekly() {
    renderReport();

    // Mark reports section for print
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('print-target'));
    const reportsSection = document.getElementById('section-reports');
    if (reportsSection) reportsSection.classList.add('print-target');

    setTimeout(() => {
      window.print();
    }, 300);
  }

  function setupEvents() {
    const printBtn = document.getElementById('btn-print-report');
    if (printBtn) {
      printBtn.onclick = () => {
        printWeekly();
      };
    }

    const exportBtn = document.getElementById('btn-export-report');
    if (exportBtn) {
      exportBtn.onclick = () => {
        if (typeof ExportUtil !== 'undefined') {
          ExportUtil.exportPayroll();
          App.showToast('Reporte exportado correctamente.', 'success');
        }
      };
    }
  }

  return { render, printWeekly };
})();
