/* ═══════════════════════════════════════════════════════
   SETTINGS.JS — Configuración del sistema
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Settings = (() => {
  'use strict';

  function render() {
    loadSettings();
    setupEvents();
  }

  function loadSettings() {
    const settings = DataStore.getSettings();

    const companyInput = document.getElementById('setting-company');
    const currencySelect = document.getElementById('setting-currency');
    const weekStartSelect = document.getElementById('setting-week-start');

    if (companyInput) companyInput.value = settings.companyName || '';
    if (currencySelect) currencySelect.value = settings.currency || 'MXN';
    if (weekStartSelect) weekStartSelect.value = settings.weekStartDay || 'Lun';

    // Work days checkboxes
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    days.forEach(day => {
      const checkbox = document.getElementById('day-' + day);
      if (checkbox) {
        checkbox.checked = (settings.workDays || []).includes(day);
      }
    });
  }

  function saveSettingsForm() {
    const companyName = document.getElementById('setting-company')?.value.trim();
    const currency = document.getElementById('setting-currency')?.value;
    const weekStartDay = document.getElementById('setting-week-start')?.value;

    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const workDays = days.filter(day => {
      const cb = document.getElementById('day-' + day);
      return cb && cb.checked;
    });

    if (!companyName) {
      App.showToast('El nombre de la empresa es obligatorio.', 'error');
      return;
    }

    if (workDays.length === 0) {
      App.showToast('Selecciona al menos un día laboral.', 'error');
      return;
    }

    DataStore.saveSettings({ companyName, currency, weekStartDay, workDays });
    App.showToast('Configuración guardada correctamente.', 'success');
  }

  function resetData() {
    App.confirm(
      '¿Estás seguro de que deseas <strong>restablecer todos los datos</strong>?<br>Se eliminarán trabajadores, oficios, asistencia y nómina. Esta acción no se puede deshacer.',
      () => {
        DataStore.resetAllData();
        App.showToast('Datos restablecidos correctamente.', 'success');
        App.updateDashboardMetrics();
        loadSettings();
      }
    );
  }

  function setupEvents() {
    const saveBtn = document.getElementById('btn-save-settings');
    if (saveBtn) saveBtn.onclick = () => saveSettingsForm();

    const resetBtn = document.getElementById('btn-reset-data');
    if (resetBtn) resetBtn.onclick = () => resetData();
  }

  return { render };
})();
