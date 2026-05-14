/* ═══════════════════════════════════════════════════════
   ATTENDANCE.JS — Captura de asistencia semanal
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Attendance = (() => {
  'use strict';

  const STATUSES = ['present', 'absent', 'half', 'permission'];
  const STATUS_LABELS = { present: 'A', absent: 'F', half: '½', permission: 'P' };
  const STATUS_NAMES = { present: 'Asistencia', absent: 'Falta', half: 'Medio día', permission: 'Permiso' };

  function render() {
    renderStats();
    renderGrid();
    setupEvents();
  }

  function renderStats() {
    const weekId = DataStore.getCurrentWeekId();
    const stats = DataStore.getAttendanceStats(weekId);
    const container = document.getElementById('attendance-stats');
    if (!container) return;

    container.innerHTML = `
      <div class="stat-item">
        <div class="stat-icon" style="background:var(--green-bg);color:var(--green)"><i data-lucide="check-circle-2"></i></div>
        <div class="stat-info">
          <div class="stat-value">${stats.present}</div>
          <div class="stat-label">Asistencias</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background:var(--red-bg);color:var(--red)"><i data-lucide="x-circle"></i></div>
        <div class="stat-info">
          <div class="stat-value">${stats.absent}</div>
          <div class="stat-label">Faltas</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background:var(--yellow-bg);color:var(--yellow-text)"><i data-lucide="clock"></i></div>
        <div class="stat-info">
          <div class="stat-value">${stats.half}</div>
          <div class="stat-label">Medios días</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background:var(--blue-light);color:var(--blue-primary)"><i data-lucide="shield-check"></i></div>
        <div class="stat-info">
          <div class="stat-value">${stats.permission}</div>
          <div class="stat-label">Permisos</div>
        </div>
      </div>
      <div class="stat-item">
        <div class="stat-icon" style="background:var(--gray-bg);color:var(--text-secondary)"><i data-lucide="percent"></i></div>
        <div class="stat-info">
          <div class="stat-value">${stats.rate}%</div>
          <div class="stat-label">Tasa de asistencia</div>
        </div>
      </div>
    `;

    refreshIcons();
  }

  function renderGrid() {
    const container = document.getElementById('attendance-grid');
    if (!container) return;

    const workers = DataStore.getActiveWorkers();
    const trades = DataStore.getTrades();
    const settings = DataStore.getSettings();
    const days = settings.workDays || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const weekId = DataStore.getCurrentWeekId();
    const weekAttendance = DataStore.getWeekAttendance(weekId);

    if (workers.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon"><i data-lucide="calendar-x-2"></i></div>
          <h3>Sin trabajadores activos</h3>
          <p>Registra trabajadores para poder capturar asistencia.</p>
        </div>
      `;
      refreshIcons();
      return;
    }

    let html = `
      <div class="table-container">
        <div class="attendance-grid">
          <table class="data-table attendance-table">
            <thead>
              <tr>
                <th>Trabajador</th>
                <th>Oficio</th>
                ${days.map(d => `<th>${d}</th>`).join('')}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
    `;

    workers.forEach(worker => {
      const trade = trades.find(t => t.id === worker.tradeId) || { name: '-' };
      const workerAttendance = weekAttendance[worker.id] || {};
      let daysWorked = 0;

      html += `<tr>`;
      html += `<td style="font-weight:600;font-size:12.5px">${worker.name}</td>`;
      html += `<td style="font-size:12px;color:var(--text-secondary)">${trade.name}</td>`;

      days.forEach(day => {
        const status = workerAttendance[day] || '';
        const label = STATUS_LABELS[status] || '-';
        const cssClass = status ? status : '';

        if (status === 'present') daysWorked++;
        else if (status === 'half') daysWorked += 0.5;
        else if (status === 'permission') daysWorked++;

        html += `<td>
          <button class="attendance-cell ${cssClass}" 
                  onclick="Attendance.cycleStatus(${worker.id}, '${day}')"
                  title="${STATUS_NAMES[status] || 'Sin marcar'} — Click para cambiar">
            ${label}
          </button>
        </td>`;
      });

      html += `<td style="font-weight:600;text-align:center">${daysWorked}/${days.length}</td>`;
      html += `</tr>`;
    });

    html += `</tbody></table></div></div>`;
    container.innerHTML = html;
  }

  function cycleStatus(workerId, day) {
    const weekId = DataStore.getCurrentWeekId();
    const weekAttendance = DataStore.getWeekAttendance(weekId);
    const currentStatus = weekAttendance[workerId]?.[day] || '';
    const currentIndex = STATUSES.indexOf(currentStatus);
    const nextIndex = (currentIndex + 1) % STATUSES.length;
    const newStatus = STATUSES[nextIndex];

    DataStore.saveAttendanceRecord(weekId, workerId, day, newStatus);
    renderGrid();
    renderStats();
  }

  function setupEvents() {
    // Mark all present
    const markAllBtn = document.getElementById('btn-mark-all-present');
    if (markAllBtn) {
      markAllBtn.onclick = () => {
        const workers = DataStore.getActiveWorkers();
        const settings = DataStore.getSettings();
        const days = settings.workDays || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        const weekId = DataStore.getCurrentWeekId();

        workers.forEach(w => {
          days.forEach(d => {
            DataStore.saveAttendanceRecord(weekId, w.id, d, 'present');
          });
        });

        renderGrid();
        renderStats();
        App.showToast('Asistencia completa marcada para todos.', 'success');
      };
    }

    // Save attendance
    const saveBtn = document.getElementById('btn-save-attendance');
    if (saveBtn) {
      saveBtn.onclick = () => {
        App.showToast('Asistencia guardada correctamente.', 'success');
        App.updateDashboardMetrics();
      };
    }
  }

  function refreshIcons() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  return { render, cycleStatus };
})();
