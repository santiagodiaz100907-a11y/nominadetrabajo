/* ═══════════════════════════════════════════════════════
   USERS.JS — CRUD de usuarios del sistema
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const Users = (() => {
  'use strict';

  let editingId = null;
  let searchQuery = '';

  const ROLES = {
    admin: { label: 'Administrador', cls: 'role-admin', icon: 'shield-check' },
    manager: { label: 'Gerente', cls: 'role-manager', icon: 'briefcase' },
    accountant: { label: 'Contador', cls: 'role-accountant', icon: 'calculator' },
    supervisor: { label: 'Supervisor', cls: 'role-supervisor', icon: 'eye' },
    viewer: { label: 'Visor', cls: 'role-viewer', icon: 'user' }
  };

  function render() {
    renderStats();
    renderTable();
    setupEvents();
    refreshIcons();
  }

  function renderStats() {
    const container = document.getElementById('users-stats');
    if (!container) return;
    const s = DataStore.getUsersStats();
    container.innerHTML = `
      <div class="stat-item"><div class="stat-icon" style="background:var(--primary-50);color:var(--primary)"><i data-lucide="users" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.total}</div><div class="stat-label">Usuarios totales</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--green-bg);color:var(--green)"><i data-lucide="user-check" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.active}</div><div class="stat-label">Activos</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--accent-light);color:var(--accent)"><i data-lucide="shield-check" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${s.byRole.admin || 0}</div><div class="stat-label">Administradores</div></div></div>
      <div class="stat-item"><div class="stat-icon" style="background:var(--cyan-bg);color:var(--cyan)"><i data-lucide="briefcase" aria-hidden="true"></i></div><div class="stat-info"><div class="stat-value">${(s.byRole.manager || 0) + (s.byRole.supervisor || 0)}</div><div class="stat-label">Gerentes/Supervisores</div></div></div>
    `;
  }

  function getFiltered() {
    let users = DataStore.getUsers();
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      users = users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    return users;
  }

  function renderTable() {
    const tbody = document.getElementById('users-tbody');
    if (!tbody) return;
    const users = getFiltered();
    if (users.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="table-empty"><i data-lucide="user-cog" aria-hidden="true"></i><p>Sin usuarios</p><small>Agrega el primer usuario al sistema.</small></div></td></tr>`;
      refreshIcons();
      return;
    }

    tbody.innerHTML = users.map(u => {
      const initials = u.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
      const role = ROLES[u.role] || { label: u.role, cls: 'role-viewer', icon: 'user' };
      const isCurrent = DataStore.getCurrentUser() && DataStore.getCurrentUser().username === 'admin' && u.role === 'admin' && u.id === 1;
      return `
        <tr class="${isCurrent ? 'is-current-user' : ''}">
          <td>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="avatar" aria-hidden="true">${initials}</div>
              <div>
                <div style="font-weight:600;font-size:13px">${u.name} ${isCurrent ? '<span class="badge badge-blue" style="margin-left:6px">Tú</span>' : ''}</div>
                <div style="font-size:11px;color:var(--text-muted)">Desde ${DataStore.formatDate(u.createdAt)}</div>
              </div>
            </div>
          </td>
          <td><a href="mailto:${u.email}" style="color:var(--primary);text-decoration:none">${u.email}</a></td>
          <td><span class="role-pill ${role.cls}"><i data-lucide="${role.icon}" aria-hidden="true"></i>${role.label}</span></td>
          <td><span class="badge ${u.status === 'active' ? 'badge-green' : 'badge-gray'}">${u.status === 'active' ? 'Activo' : 'Inactivo'}</span></td>
          <td>${DataStore.formatDate(u.lastLogin)}</td>
          <td class="text-right">
            <div class="row-actions">
              <button class="row-action-btn" onclick="Users.edit(${u.id})" title="Editar" aria-label="Editar"><i data-lucide="pencil" aria-hidden="true"></i></button>
              <button class="row-action-btn" onclick="Users.toggleStatus(${u.id})" title="${u.status === 'active' ? 'Desactivar' : 'Activar'}"><i data-lucide="${u.status === 'active' ? 'user-x' : 'user-check'}" aria-hidden="true"></i></button>
              ${!isCurrent ? `<button class="row-action-btn danger" onclick="Users.confirmDelete(${u.id})" title="Eliminar" aria-label="Eliminar"><i data-lucide="trash-2" aria-hidden="true"></i></button>` : ''}
            </div>
          </td>
        </tr>`;
    }).join('');

    const counter = document.getElementById('users-count');
    if (counter) counter.textContent = `${users.length} usuario${users.length !== 1 ? 's' : ''}`;
    refreshIcons();
  }

  function setupEvents() {
    const addBtn = document.getElementById('btn-add-user');
    if (addBtn) addBtn.onclick = () => openNew();

    const search = document.getElementById('users-search');
    if (search) search.oninput = (e) => { searchQuery = e.target.value.trim(); renderTable(); };

    const form = document.getElementById('form-user');
    if (form) form.onsubmit = (e) => { e.preventDefault(); save(); };
  }

  function openNew() {
    editingId = null;
    document.getElementById('modal-user-title').textContent = 'Nuevo usuario';
    document.getElementById('form-user').reset();
    App.openModal('modal-user');
  }

  function edit(id) {
    const u = DataStore.getUserById(id);
    if (!u) return;
    editingId = id;
    document.getElementById('modal-user-title').textContent = 'Editar usuario';
    document.getElementById('user-name').value = u.name;
    document.getElementById('user-email').value = u.email;
    document.getElementById('user-role').value = u.role;
    document.getElementById('user-status').value = u.status;
    App.openModal('modal-user');
  }

  function save() {
    const data = {
      name: document.getElementById('user-name').value.trim(),
      email: document.getElementById('user-email').value.trim(),
      role: document.getElementById('user-role').value,
      status: document.getElementById('user-status').value
    };
    if (!data.name || !data.email) { App.showToast('Nombre y email son obligatorios.', 'error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { App.showToast('Email inválido.', 'error'); return; }

    if (editingId) {
      DataStore.updateUser(editingId, data);
      App.showToast('Usuario actualizado.', 'success');
    } else {
      DataStore.addUser(data);
      App.showToast('Usuario creado.', 'success');
    }
    App.closeModal('modal-user');
    render();
  }

  function toggleStatus(id) {
    const u = DataStore.getUserById(id);
    if (!u) return;
    const newStatus = u.status === 'active' ? 'inactive' : 'active';
    DataStore.updateUser(id, { status: newStatus });
    App.showToast(`Usuario ${newStatus === 'active' ? 'activado' : 'desactivado'}.`, 'success');
    render();
  }

  function confirmDelete(id) {
    const u = DataStore.getUserById(id);
    if (!u) return;
    App.confirm(`¿Eliminar al usuario <strong>${u.name}</strong>?`, () => {
      DataStore.deleteUser(id);
      App.showToast('Usuario eliminado.', 'success');
      render();
    });
  }

  function refreshIcons() { if (typeof lucide !== 'undefined') lucide.createIcons(); }

  return { render, edit, confirmDelete, toggleStatus };
})();
