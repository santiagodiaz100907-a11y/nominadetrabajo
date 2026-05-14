/* SECTIONS.JS — Genera HTML de cada sección SPA */
const Sections = (() => {
'use strict';

function workers() {
return `
<div class="page-header">
  <div><h1 class="page-title">Trabajadores</h1><p class="page-subtitle">Gestión del personal activo e inactivo</p></div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" onclick="ExportUtil.exportWorkers()"><i data-lucide="download" aria-hidden="true"></i>Exportar</button>
    <button class="btn btn-primary" id="btn-add-worker"><i data-lucide="user-plus" aria-hidden="true"></i>Agregar trabajador</button>
  </div>
</div>

<div class="bulk-toolbar" id="workers-bulk-toolbar" hidden role="region" aria-live="polite" aria-label="Acciones en lote">
  <div class="bulk-toolbar-info">
    <span class="bulk-toolbar-count" id="workers-bulk-count">0</span>
    <span class="bulk-toolbar-label">trabajadores seleccionados</span>
  </div>
  <div class="bulk-toolbar-actions">
    <button class="btn btn-sm btn-success" id="workers-bulk-activate"><i data-lucide="user-check" aria-hidden="true"></i>Activar</button>
    <button class="btn btn-sm btn-warning" id="workers-bulk-deactivate"><i data-lucide="user-x" aria-hidden="true"></i>Desactivar</button>
    <button class="btn btn-sm btn-secondary" id="workers-bulk-assign"><i data-lucide="layers" aria-hidden="true"></i>Asignar a nómina</button>
    <button class="btn btn-sm btn-secondary" id="workers-bulk-export"><i data-lucide="download" aria-hidden="true"></i>Exportar</button>
    <button class="btn btn-sm btn-danger" id="workers-bulk-delete"><i data-lucide="trash-2" aria-hidden="true"></i>Eliminar</button>
    <button class="btn btn-sm btn-ghost" id="workers-bulk-clear" aria-label="Limpiar selección"><i data-lucide="x" aria-hidden="true"></i></button>
  </div>
</div>

<div class="table-container">
  <div class="table-header">
    <span class="table-title" id="workers-count">Cargando...</span>
    <div class="table-actions">
      <select class="form-select form-select-compact" id="workers-filter" aria-label="Filtrar por estado">
        <option value="all">Todos</option>
        <option value="active">Activos</option>
        <option value="inactive">Inactivos</option>
      </select>
      <div class="table-search"><i data-lucide="search" aria-hidden="true"></i><input type="text" id="workers-search" placeholder="Buscar trabajador..." aria-label="Buscar"></div>
    </div>
  </div>
  <table class="data-table data-table-selectable"><thead><tr>
    <th class="col-checkbox"><input type="checkbox" id="workers-select-all" aria-label="Seleccionar todos"></th>
    <th>Trabajador</th><th>Oficio</th><th>Pago semanal</th><th>Estado</th><th>Alta</th><th class="text-right">Acciones</th>
  </tr></thead><tbody id="workers-tbody"></tbody></table>
</div>`;
}

function trades() {
return `
<div class="page-header">
  <div><h1 class="page-title">Oficios</h1><p class="page-subtitle">Catálogo de oficios y pagos semanales</p></div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" onclick="ExportUtil.exportTrades()"><i data-lucide="download"></i>Exportar</button>
    <button class="btn btn-primary" id="btn-add-trade"><i data-lucide="plus"></i>Agregar oficio</button>
  </div>
</div>
<div class="table-container">
  <div class="table-header"><span class="table-title" id="trades-count">Cargando...</span></div>
  <table class="data-table"><thead><tr>
    <th>Oficio</th><th>Descripción</th><th>Pago semanal</th><th>Trabajadores</th><th>Acciones</th>
  </tr></thead><tbody id="trades-tbody"></tbody></table>
</div>`;
}

function attendance() {
return `
<div class="page-header">
  <div><h1 class="page-title">Asistencia</h1><p class="page-subtitle">Semana actual — Click en cada celda para cambiar estado</p></div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" id="btn-mark-all-present"><i data-lucide="check-square"></i>Marcar todos presente</button>
    <button class="btn btn-primary" id="btn-save-attendance"><i data-lucide="save"></i>Guardar</button>
  </div>
</div>
<div class="stats-row" id="attendance-stats"></div>
<div id="attendance-grid"></div>`;
}

function payroll() {
return `
<div class="page-header">
  <div><h1 class="page-title">Nómina</h1><p class="page-subtitle">Cálculo de nómina basado en asistencia</p></div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" onclick="ExportUtil.exportPayroll()"><i data-lucide="download"></i>Exportar</button>
    <button class="btn btn-primary" id="btn-calculate-payroll"><i data-lucide="calculator"></i>Recalcular</button>
  </div>
</div>
<div class="tabs">
  <button class="tab active" id="tab-payroll-weekly">Semanal</button>
  <button class="tab" id="tab-payroll-monthly">Mensual</button>
</div>
<div class="payroll-summary" id="payroll-summary"></div>
<div class="table-container" style="margin-top:16px">
  <table class="data-table"><thead><tr>
    <th>Trabajador</th><th>Oficio</th><th>Base semanal</th><th>Días</th><th>Asistencia</th><th>Total a pagar</th>
  </tr></thead><tbody id="payroll-tbody"></tbody><tfoot id="payroll-tfoot"></tfoot></table>
</div>`;
}

function reports() {
return `
<div class="page-header">
  <div><h1 class="page-title">Reportes</h1><p class="page-subtitle">Genera e imprime reportes de nómina</p></div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" id="btn-export-report"><i data-lucide="download"></i>Exportar CSV</button>
    <button class="btn btn-primary" id="btn-print-report"><i data-lucide="printer"></i>Imprimir</button>
  </div>
</div>
<div id="report-content"></div>`;
}

function settings() {
return `
<div class="page-header">
  <div><h1 class="page-title">Configuración</h1><p class="page-subtitle">Ajustes generales del sistema</p></div>
</div>
<div class="settings-section">
  <div class="settings-section-title">Empresa</div>
  <div class="settings-section-desc">Información general de la empresa</div>
  <div class="form-group"><label class="form-label">Nombre de la empresa</label>
    <input type="text" class="form-input" id="setting-company" placeholder="Nombre de la empresa"></div>
  <div class="form-row">
    <div class="form-group"><label class="form-label">Moneda</label>
      <select class="form-select" id="setting-currency"><option value="MXN">MXN — Peso mexicano</option><option value="USD">USD — Dólar</option></select></div>
    <div class="form-group"><label class="form-label">Inicio de semana</label>
      <select class="form-select" id="setting-week-start"><option value="Lun">Lunes</option><option value="Dom">Domingo</option></select></div>
  </div>
</div>
<div class="settings-section">
  <div class="settings-section-title">Días laborales</div>
  <div class="settings-section-desc">Selecciona los días que se trabajan normalmente</div>
  <div style="display:flex;gap:12px;flex-wrap:wrap">
    ${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d => `<label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" id="day-${d}"> ${d}</label>`).join('')}
  </div>
</div>
<div style="display:flex;gap:10px;margin-top:20px">
  <button class="btn btn-primary" id="btn-save-settings"><i data-lucide="save"></i>Guardar configuración</button>
  <button class="btn btn-danger" id="btn-reset-data"><i data-lucide="refresh-cw"></i>Restablecer datos</button>
</div>`;
}

function obras() {
return `
<div class="page-header">
  <div><h1 class="page-title">Obras</h1><p class="page-subtitle">Proyectos activos, en pausa y completados</p></div>
  <div class="page-header-actions">
    <div class="view-toggle" role="group" aria-label="Cambiar vista">
      <button class="view-toggle-btn active" data-view="cards" aria-label="Vista de tarjetas"><i data-lucide="layout-grid" aria-hidden="true"></i></button>
      <button class="view-toggle-btn" data-view="table" aria-label="Vista de tabla"><i data-lucide="list" aria-hidden="true"></i></button>
    </div>
    <button class="btn btn-primary" id="btn-add-obra"><i data-lucide="plus" aria-hidden="true"></i>Nueva obra</button>
  </div>
</div>
<div class="stats-row" id="obras-stats"></div>
<div class="filter-chips" id="obras-filter-chips" role="tablist" aria-label="Filtrar por estado">
  <button class="filter-chip active" data-obra-filter="all" role="tab" aria-selected="true">Todas</button>
  <button class="filter-chip" data-obra-filter="active" role="tab">Activas</button>
  <button class="filter-chip" data-obra-filter="paused" role="tab">En pausa</button>
  <button class="filter-chip" data-obra-filter="completed" role="tab">Completadas</button>
</div>
<div id="obras-content"></div>`;
}

function locator() {
return `
<div class="page-header">
  <div>
    <h1 class="page-title">Localizador</h1>
    <p class="page-subtitle">Acceso directo a cualquier sección, nómina, trabajador u oficio. Atajo: <kbd class="kbd">⌘</kbd>+<kbd class="kbd">K</kbd></p>
  </div>
</div>

<div class="locator-search">
  <i data-lucide="search" aria-hidden="true"></i>
  <input type="search" id="locator-input" placeholder="Buscar destino — ej. Resumen, Albañil, Juan Pérez..." autocomplete="off" aria-label="Buscar destino" autofocus>
  <kbd class="kbd locator-kbd">Esc</kbd>
</div>

<div class="locator-quick-row" id="locator-quick-row"></div>
<div id="locator-results" class="locator-results" role="listbox" aria-label="Resultados del localizador"></div>`;
}

function nominas() {
return `
<div class="page-header">
  <div>
    <h1 class="page-title">Nóminas</h1>
    <p class="page-subtitle">Gestiona múltiples nóminas — Activa: <strong id="active-nomina-name" style="color:var(--primary)">--</strong></p>
  </div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" id="btn-export-nominas"><i data-lucide="download"></i>Exportar</button>
    <button class="btn btn-primary" id="btn-add-nomina"><i data-lucide="plus"></i>Nueva nómina</button>
  </div>
</div>

<div class="nominas-tabs">
  <button class="nominas-tab active" data-nomina-tab="switch"><i data-lucide="repeat"></i><span>Cambiar nómina</span></button>
  <button class="nominas-tab" data-nomina-tab="list"><i data-lucide="list"></i><span>Todas las nóminas</span></button>
  <button class="nominas-tab" data-nomina-tab="summary"><i data-lucide="bar-chart-3"></i><span>Resumen general</span></button>
</div>

<div class="nominas-tab-content active" id="nominas-tab-switch">
  <div id="nominas-switch-grid"></div>
</div>

<div class="nominas-tab-content" id="nominas-tab-list">
  <div id="nominas-list-view"></div>
</div>

<div class="nominas-tab-content" id="nominas-tab-summary">
  <div id="nominas-summary-content"></div>
</div>`;
}

function payments() {
return `
<div class="page-header">
  <div><h1 class="page-title">Pagos</h1><p class="page-subtitle">Nóminas, anticipos y bonos pagados a trabajadores</p></div>
  <div class="page-header-actions">
    <button class="btn btn-secondary" id="btn-export-payments"><i data-lucide="download" aria-hidden="true"></i>Exportar</button>
    <button class="btn btn-primary" id="btn-add-payment"><i data-lucide="plus" aria-hidden="true"></i>Registrar pago</button>
  </div>
</div>
<div class="stats-row" id="payments-stats"></div>
<div class="filter-chips" id="payments-filter-chips" role="tablist" aria-label="Filtrar por tipo">
  <button class="filter-chip active" data-payment-filter="all" role="tab" aria-selected="true">Todos</button>
  <button class="filter-chip" data-payment-filter="payroll" role="tab">Nómina</button>
  <button class="filter-chip" data-payment-filter="advance" role="tab">Anticipos</button>
  <button class="filter-chip" data-payment-filter="bonus" role="tab">Bonos</button>
  <button class="filter-chip" data-payment-filter="pending" role="tab">Pendientes</button>
</div>
<div class="table-container">
  <div class="table-header">
    <span class="table-title" id="payments-count">Cargando...</span>
    <div class="table-actions">
      <div class="table-search"><i data-lucide="search" aria-hidden="true"></i><input type="text" id="payments-search" placeholder="Buscar por trabajador o concepto..." aria-label="Buscar"></div>
    </div>
  </div>
  <table class="data-table"><thead><tr>
    <th>Fecha</th><th>Trabajador</th><th>Tipo</th><th>Concepto</th><th>Nómina</th><th>Método</th><th>Monto</th><th>Estado</th><th class="text-right">Acciones</th>
  </tr></thead><tbody id="payments-tbody"></tbody></table>
</div>`;
}

function users() {
return `
<div class="page-header">
  <div><h1 class="page-title">Usuarios</h1><p class="page-subtitle">Cuentas con acceso al sistema y sus permisos</p></div>
  <div class="page-header-actions">
    <button class="btn btn-primary" id="btn-add-user"><i data-lucide="user-plus" aria-hidden="true"></i>Nuevo usuario</button>
  </div>
</div>
<div class="stats-row" id="users-stats"></div>
<div class="table-container">
  <div class="table-header">
    <span class="table-title" id="users-count">Cargando...</span>
    <div class="table-actions">
      <div class="table-search"><i data-lucide="search" aria-hidden="true"></i><input type="text" id="users-search" placeholder="Buscar usuario..." aria-label="Buscar"></div>
    </div>
  </div>
  <table class="data-table"><thead><tr>
    <th>Usuario</th><th>Email</th><th>Rol</th><th>Estado</th><th>Último ingreso</th><th class="text-right">Acciones</th>
  </tr></thead><tbody id="users-tbody"></tbody></table>
</div>`;
}

function modals() {
return `
<div class="modal-overlay" id="modal-worker"><div class="modal"><div class="modal-header">
  <h3 class="modal-title">Agregar trabajador</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <form id="form-worker"><div class="modal-body">
    <div class="form-group"><label class="form-label">Nombre completo <span class="required">*</span></label><input type="text" class="form-input" id="worker-name" placeholder="Nombre completo" required><div class="form-error"></div></div>
    <div class="form-group"><label class="form-label">Oficio <span class="required">*</span></label><select class="form-select" id="worker-trade" required><option value="">Seleccionar...</option></select><div class="form-error"></div></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label">Teléfono</label><input type="tel" class="form-input" id="worker-phone" placeholder="555-0000"></div>
      <div class="form-group"><label class="form-label">Fecha de alta</label><input type="date" class="form-input" id="worker-start-date"></div>
    </div>
  </div><div class="modal-footer">
    <button type="button" class="btn btn-secondary" data-modal-cancel="modal-worker">Cancelar</button>
    <button type="submit" class="btn btn-primary"><i data-lucide="save"></i>Guardar</button>
  </div></form></div></div>

<div class="modal-overlay" id="modal-trade"><div class="modal"><div class="modal-header">
  <h3 class="modal-title">Agregar oficio</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <form id="form-trade"><div class="modal-body">
    <div class="form-group"><label class="form-label">Nombre del oficio <span class="required">*</span></label><input type="text" class="form-input" id="trade-name" placeholder="Ej: Albañil" required></div>
    <div class="form-group"><label class="form-label">Pago semanal <span class="required">*</span></label><input type="number" class="form-input" id="trade-pay" placeholder="0.00" min="0" step="0.01" required></div>
    <div class="form-group"><label class="form-label">Descripción</label><input type="text" class="form-input" id="trade-description" placeholder="Descripción breve"></div>
  </div><div class="modal-footer">
    <button type="button" class="btn btn-secondary" data-modal-cancel="modal-trade">Cancelar</button>
    <button type="submit" class="btn btn-primary"><i data-lucide="save"></i>Guardar</button>
  </div></form></div></div>

<div class="modal-overlay" id="modal-confirm"><div class="modal" style="max-width:400px"><div class="modal-header">
  <h3 class="modal-title">Confirmar acción</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <div class="modal-body"></div><div class="modal-footer">
    <button class="btn btn-secondary" data-modal-cancel="modal-confirm">Cancelar</button>
    <button class="btn btn-danger" id="btn-confirm-action">Confirmar</button>
  </div></div></div>

<div class="modal-overlay" id="modal-new-week"><div class="modal" style="max-width:400px"><div class="modal-header">
  <h3 class="modal-title">Nueva semana</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <div class="modal-body"><p style="color:var(--text-secondary);font-size:13px;margin-bottom:16px">Se creará una nueva semana de trabajo con la asistencia en blanco para todos los trabajadores activos.</p>
    <div class="form-group"><label class="form-label">Fecha de inicio</label><input type="date" class="form-input" id="new-week-date"></div>
  </div><div class="modal-footer">
    <button class="btn btn-secondary" data-modal-cancel="modal-new-week">Cancelar</button>
    <button class="btn btn-primary" onclick="App.closeModal('modal-new-week');App.showToast('Nueva semana creada correctamente.','success')"><i data-lucide="plus"></i>Crear semana</button>
  </div></div></div>

<div class="modal-overlay" id="modal-obra"><div class="modal modal-lg"><div class="modal-header">
  <h3 class="modal-title" id="modal-obra-title">Nueva obra</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <form id="form-obra"><div class="modal-body">
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="obra-name">Nombre <span class="required">*</span></label><input type="text" class="form-input" id="obra-name" placeholder="Ej: Casa habitación Polanco" required></div>
      <div class="form-group"><label class="form-label" for="obra-status">Estado</label><select class="form-select" id="obra-status"><option value="active">Activa</option><option value="paused">En pausa</option><option value="completed">Completada</option></select></div>
    </div>
    <div class="form-group"><label class="form-label" for="obra-address">Dirección</label><input type="text" class="form-input" id="obra-address" placeholder="Calle, colonia, ciudad"></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="obra-supervisor">Supervisor</label><select class="form-select" id="obra-supervisor"><option value="">Seleccionar...</option></select></div>
      <div class="form-group"><label class="form-label" for="obra-nomina">Nómina vinculada</label><select class="form-select" id="obra-nomina"><option value="">Sin asignar</option></select></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="obra-start-date">Fecha de inicio</label><input type="date" class="form-input" id="obra-start-date"></div>
      <div class="form-group"><label class="form-label" for="obra-end-date">Fecha estimada de fin</label><input type="date" class="form-input" id="obra-end-date"></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="obra-budget">Presupuesto (MXN)</label><input type="number" class="form-input" id="obra-budget" placeholder="0" min="0" step="1000"></div>
      <div class="form-group"><label class="form-label" for="obra-progress">Avance (%)</label><input type="number" class="form-input" id="obra-progress" placeholder="0" min="0" max="100" value="0"></div>
    </div>
    <div class="form-group"><label class="form-label" for="obra-notes">Notas</label><textarea class="form-input" id="obra-notes" rows="2" placeholder="Notas adicionales del proyecto"></textarea></div>
  </div><div class="modal-footer">
    <button type="button" class="btn btn-secondary" data-modal-cancel="modal-obra">Cancelar</button>
    <button type="submit" class="btn btn-primary"><i data-lucide="save"></i>Guardar</button>
  </div></form></div></div>

<div class="modal-overlay" id="modal-payment"><div class="modal"><div class="modal-header">
  <h3 class="modal-title" id="modal-payment-title">Registrar pago</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <form id="form-payment"><div class="modal-body">
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="payment-type">Tipo <span class="required">*</span></label><select class="form-select" id="payment-type" required><option value="payroll">Nómina</option><option value="advance">Anticipo</option><option value="bonus">Bono</option></select></div>
      <div class="form-group"><label class="form-label" for="payment-status">Estado</label><select class="form-select" id="payment-status"><option value="pending">Pendiente</option><option value="paid">Pagado</option></select></div>
    </div>
    <div class="form-group"><label class="form-label" for="payment-worker">Trabajador <span class="required">*</span></label><select class="form-select" id="payment-worker" required><option value="">Seleccionar...</option></select></div>
    <div class="form-group"><label class="form-label" for="payment-nomina">Nómina</label><select class="form-select" id="payment-nomina"><option value="">Sin asignar</option></select></div>
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="payment-amount">Monto (MXN) <span class="required">*</span></label><input type="number" class="form-input" id="payment-amount" placeholder="0.00" min="0" step="0.01" required></div>
      <div class="form-group"><label class="form-label" for="payment-method">Método</label><select class="form-select" id="payment-method"><option value="cash">Efectivo</option><option value="transfer">Transferencia</option><option value="check">Cheque</option></select></div>
    </div>
    <div class="form-group"><label class="form-label" for="payment-date">Fecha</label><input type="date" class="form-input" id="payment-date"></div>
    <div class="form-group"><label class="form-label" for="payment-concept">Concepto</label><input type="text" class="form-input" id="payment-concept" placeholder="Ej: Nómina semana 17"></div>
  </div><div class="modal-footer">
    <button type="button" class="btn btn-secondary" data-modal-cancel="modal-payment">Cancelar</button>
    <button type="submit" class="btn btn-primary"><i data-lucide="save"></i>Guardar</button>
  </div></form></div></div>

<div class="modal-overlay" id="modal-user"><div class="modal"><div class="modal-header">
  <h3 class="modal-title" id="modal-user-title">Nuevo usuario</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <form id="form-user"><div class="modal-body">
    <div class="form-row">
      <div class="form-group"><label class="form-label" for="user-name">Nombre completo <span class="required">*</span></label><input type="text" class="form-input" id="user-name" placeholder="Nombre completo" required></div>
      <div class="form-group"><label class="form-label" for="user-status">Estado</label><select class="form-select" id="user-status"><option value="active">Activo</option><option value="inactive">Inactivo</option></select></div>
    </div>
    <div class="form-group"><label class="form-label" for="user-email">Email <span class="required">*</span></label><input type="email" class="form-input" id="user-email" placeholder="usuario@empresa.com" required></div>
    <div class="form-group"><label class="form-label" for="user-role">Rol <span class="required">*</span></label><select class="form-select" id="user-role" required>
      <option value="admin">Administrador — acceso total</option>
      <option value="manager">Gerente — gestión completa sin usuarios</option>
      <option value="accountant">Contador — pagos y reportes</option>
      <option value="supervisor">Supervisor — asistencia y obras</option>
      <option value="viewer">Visor — solo lectura</option>
    </select></div>
  </div><div class="modal-footer">
    <button type="button" class="btn btn-secondary" data-modal-cancel="modal-user">Cancelar</button>
    <button type="submit" class="btn btn-primary"><i data-lucide="save"></i>Guardar</button>
  </div></form></div></div>

<div class="modal-overlay" id="modal-assign-nomina"><div class="modal" style="max-width:440px"><div class="modal-header">
  <h3 class="modal-title">Asignar a nómina</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <div class="modal-body">
    <p style="color:var(--text-secondary);font-size:13px;margin-bottom:14px"><span id="assign-count">0</span> trabajadores serán agregados a la nómina seleccionada.</p>
    <div class="form-group"><label class="form-label" for="assign-nomina-select">Nómina destino</label><select class="form-select" id="assign-nomina-select"></select></div>
  </div><div class="modal-footer">
    <button class="btn btn-secondary" data-modal-cancel="modal-assign-nomina">Cancelar</button>
    <button class="btn btn-primary" id="btn-assign-confirm"><i data-lucide="check"></i>Asignar</button>
  </div></div></div>

<div class="modal-overlay" id="modal-nomina"><div class="modal modal-lg"><div class="modal-header">
  <h3 class="modal-title" id="modal-nomina-title">Nueva nómina</h3><button class="modal-close"><i data-lucide="x"></i></button></div>
  <form id="form-nomina"><div class="modal-body">
    <div class="form-row">
      <div class="form-group"><label class="form-label">Nombre <span class="required">*</span></label><input type="text" class="form-input" id="nomina-name" placeholder="Ej: Obra Centro" required></div>
      <div class="form-group"><label class="form-label">Estado</label><select class="form-select" id="nomina-status"><option value="active">Activa</option><option value="inactive">Inactiva</option></select></div>
    </div>
    <div class="form-group"><label class="form-label">Descripción</label><input type="text" class="form-input" id="nomina-description" placeholder="Descripción breve del proyecto"></div>
    <div class="form-group">
      <label class="form-label">Trabajadores asignados</label>
      <div class="picker-toolbar">
        <label class="picker-master" title="Seleccionar todos los visibles">
          <input type="checkbox" id="nomina-master-check" aria-label="Seleccionar todos los trabajadores visibles">
          <span class="picker-master-label"><span id="nomina-workers-count">0</span> seleccionados</span>
        </label>
        <div class="table-search" style="flex:1"><i data-lucide="search"></i><input type="text" id="nomina-worker-search" placeholder="Buscar por nombre u oficio..." aria-label="Buscar trabajador"></div>
        <div class="picker-filter-group" role="group" aria-label="Filtrar trabajadores">
          <button type="button" class="picker-filter-btn active" data-picker-filter="active">Activos</button>
          <button type="button" class="picker-filter-btn" data-picker-filter="all">Todos</button>
          <button type="button" class="picker-filter-btn" data-picker-filter="inactive">Inactivos</button>
        </div>
      </div>
      <div class="picker-bulk-actions">
        <button type="button" class="btn btn-sm btn-secondary" id="nomina-select-all"><i data-lucide="check-square"></i>Seleccionar todos</button>
        <button type="button" class="btn btn-sm btn-secondary" id="nomina-select-visible"><i data-lucide="eye"></i>Solo visibles</button>
        <button type="button" class="btn btn-sm btn-secondary" id="nomina-select-none"><i data-lucide="square"></i>Ninguno</button>
        <button type="button" class="btn btn-sm btn-secondary" id="nomina-invert"><i data-lucide="repeat"></i>Invertir</button>
      </div>
      <div id="nomina-workers-picker" class="workers-picker" role="listbox" aria-multiselectable="true" aria-label="Trabajadores disponibles"></div>
    </div>
  </div><div class="modal-footer">
    <button type="button" class="btn btn-secondary" data-modal-cancel="modal-nomina">Cancelar</button>
    <button type="submit" class="btn btn-primary"><i data-lucide="save"></i>Guardar</button>
  </div></form></div></div>`;
}

return { workers, trades, attendance, payroll, reports, settings, obras, payments, users, nominas, locator, modals };
})();
