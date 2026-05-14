/* ═══════════════════════════════════════════════════════
   EXPORT.JS — Exportación de datos a CSV
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const ExportUtil = (() => {
  'use strict';

  function exportToCSV(filename, headers, rows) {
    try {
      const bom = '\uFEFF'; // UTF-8 BOM for Excel compatibility
      const headerRow = headers.join(',');
      const dataRows = rows.map(row =>
        row.map(cell => {
          const str = String(cell ?? '');
          // Escape quotes and wrap in quotes if contains comma or quote
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return '"' + str.replace(/"/g, '""') + '"';
          }
          return str;
        }).join(',')
      );

      const csvContent = bom + [headerRow, ...dataRows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);

      return true;
    } catch (error) {
      console.error('Error al exportar CSV:', error);
      App.showToast('Error al exportar los datos.', 'error');
      return false;
    }
  }

  function exportWorkers() {
    const workers = DataStore.getWorkers();
    const trades = DataStore.getTrades();

    if (workers.length === 0) {
      App.showToast('No hay trabajadores para exportar.', 'warning');
      return;
    }

    const headers = ['ID', 'Nombre', 'Oficio', 'Pago Semanal', 'Teléfono', 'Estado', 'Fecha de Alta'];
    const rows = workers.map(w => {
      const trade = trades.find(t => t.id === w.tradeId) || { name: 'Sin oficio', weeklyPay: 0 };
      return [
        w.id,
        w.name,
        trade.name,
        trade.weeklyPay,
        w.phone || '',
        w.status === 'active' ? 'Activo' : 'Inactivo',
        w.startDate || ''
      ];
    });

    const success = exportToCSV('trabajadores.csv', headers, rows);
    if (success) App.showToast('Trabajadores exportados correctamente.', 'success');
  }

  function exportTrades() {
    const trades = DataStore.getTrades();
    const workers = DataStore.getWorkers();

    if (trades.length === 0) {
      App.showToast('No hay oficios para exportar.', 'warning');
      return;
    }

    const headers = ['ID', 'Oficio', 'Descripción', 'Pago Semanal', 'Trabajadores Activos'];
    const rows = trades.map(t => {
      const count = workers.filter(w => w.tradeId === t.id && w.status === 'active').length;
      return [t.id, t.name, t.description || '', t.weeklyPay, count];
    });

    const success = exportToCSV('oficios.csv', headers, rows);
    if (success) App.showToast('Oficios exportados correctamente.', 'success');
  }

  function exportPayroll() {
    const weekId = DataStore.getCurrentWeekId();
    const summary = DataStore.getPayrollSummary(weekId);
    const payroll = summary.payroll;

    if (payroll.length === 0) {
      App.showToast('No hay datos de nómina para exportar.', 'warning');
      return;
    }

    const headers = ['Trabajador', 'Oficio', 'Pago Base Semanal', 'Días Trabajados', 'Total Días', 'Asistencia %', 'Total a Pagar'];
    const rows = payroll.map(p => [
      p.workerName,
      p.tradeName,
      p.weeklyBase,
      p.daysWorked,
      p.totalDays,
      ((p.daysWorked / p.totalDays) * 100).toFixed(1) + '%',
      p.totalPay
    ]);

    // Add total row
    rows.push(['TOTAL', '', summary.totalEstimated, '', '', summary.avgAttendance + '%', summary.totalReal]);

    const success = exportToCSV('nomina_semanal.csv', headers, rows);
    if (success) App.showToast('Nómina exportada correctamente.', 'success');
  }

  function exportAttendance() {
    const workers = DataStore.getActiveWorkers();
    const trades = DataStore.getTrades();
    const settings = DataStore.getSettings();
    const days = settings.workDays || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const weekId = DataStore.getCurrentWeekId();
    const weekAttendance = DataStore.getWeekAttendance(weekId);

    if (workers.length === 0) {
      App.showToast('No hay datos de asistencia para exportar.', 'warning');
      return;
    }

    const statusLabels = { present: 'Asistencia', absent: 'Falta', half: 'Medio día', permission: 'Permiso' };
    const headers = ['Trabajador', 'Oficio', ...days, 'Días Trabajados'];
    const rows = workers.map(w => {
      const trade = trades.find(t => t.id === w.tradeId) || { name: '-' };
      const attendance = weekAttendance[w.id] || {};
      let daysWorked = 0;

      const dayCells = days.map(day => {
        const status = attendance[day] || 'Sin marcar';
        if (status === 'present') daysWorked++;
        else if (status === 'half') daysWorked += 0.5;
        else if (status === 'permission') daysWorked++;
        return statusLabels[status] || status;
      });

      return [w.name, trade.name, ...dayCells, daysWorked];
    });

    const success = exportToCSV('asistencia_semanal.csv', headers, rows);
    if (success) App.showToast('Asistencia exportada correctamente.', 'success');
  }

  function exportAll() {
    exportWorkers();
    setTimeout(() => exportTrades(), 300);
    setTimeout(() => exportPayroll(), 600);
    setTimeout(() => exportAttendance(), 900);
  }

  return {
    exportWorkers,
    exportTrades,
    exportPayroll,
    exportAttendance,
    exportAll
  };
})();
