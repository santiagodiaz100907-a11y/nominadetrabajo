/* ═══════════════════════════════════════════════════════
   APP.JS — Core application logic
   Navigation, modals, toasts, sidebar, initialization
   Sistema de Nómina y Asistencia
   ═══════════════════════════════════════════════════════ */

const App = (() => {
  'use strict';

  // ── State ──
  let currentSection = 'dashboard';

  // ═══════════════════════════════════
  // INITIALIZATION
  // ═══════════════════════════════════

  function init() {
    // Initialize data store
    DataStore.init();

    // Check authentication
    if (!DataStore.isAuthenticated()) {
      window.location.href = 'index.html';
      return;
    }

    // Setup UI
    setupSidebar();
    setupNavigation();
    setupModals();
    setupUserMenu();
    setupNotifications();
    setupSearch();
    setupHeaderButtons();
    setupQuickActions();
    setupGlobalShortcuts();

    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // Load user info
    loadUserInfo();

    // Show dashboard section
    showSection('dashboard');

    // Update dashboard metrics
    updateDashboardMetrics();

    console.log('✅ App inicializada correctamente');
  }

  // ═══════════════════════════════════
  // NAVIGATION (SPA)
  // ═══════════════════════════════════

  function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.page-section').forEach(section => {
      section.classList.remove('active');
      section.classList.remove('print-target');
    });

    // Show target section
    const target = document.getElementById('section-' + sectionId);
    if (target) {
      target.classList.add('active');
      currentSection = sectionId;
    } else {
      // Fallback to dashboard
      const dashboard = document.getElementById('section-dashboard');
      if (dashboard) dashboard.classList.add('active');
      currentSection = 'dashboard';
    }

    // Update sidebar active state (treat detail views as their parent)
    const parentMap = { 'nomina-detail': 'nominas' };
    const sidebarSection = parentMap[currentSection] || currentSection;
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
      item.classList.remove('active');
      item.removeAttribute('aria-current');
      if (item.dataset.section === sidebarSection) {
        item.classList.add('active');
        item.setAttribute('aria-current', 'page');
      }
    });

    // Update header title
    const titles = {
      dashboard: 'Dashboard',
      locator: 'Localizador',
      workers: 'Trabajadores',
      trades: 'Oficios',
      obras: 'Obras',
      attendance: 'Asistencia',
      nominas: 'Nóminas',
      'nomina-detail': 'Detalle de nómina',
      payroll: 'Cálculo de nómina',
      payments: 'Pagos',
      reports: 'Reportes',
      users: 'Usuarios',
      settings: 'Configuración'
    };
    const headerTitle = document.querySelector('.header-title');
    if (headerTitle) {
      headerTitle.textContent = titles[currentSection] || 'Dashboard';
    }

    // Close mobile sidebar
    closeSidebar();

    // Initialize section-specific content
    initSectionContent(sectionId);
  }

  function initSectionContent(sectionId) {
    switch (sectionId) {
      case 'dashboard':
        updateDashboardMetrics();
        break;
      case 'workers':
        if (typeof Workers !== 'undefined') Workers.render();
        break;
      case 'trades':
        if (typeof Trades !== 'undefined') Trades.render();
        break;
      case 'attendance':
        if (typeof Attendance !== 'undefined') Attendance.render();
        break;
      case 'nominas':
        if (typeof Nominas !== 'undefined') Nominas.render();
        break;
      case 'locator':
        if (typeof Locator !== 'undefined') Locator.render();
        break;
      case 'payroll':
        if (typeof Payroll !== 'undefined') Payroll.render();
        break;
      case 'reports':
        if (typeof Reports !== 'undefined') Reports.render();
        break;
      case 'settings':
        if (typeof Settings !== 'undefined') Settings.render();
        break;
      case 'obras':
        if (typeof Obras !== 'undefined') Obras.render();
        break;
      case 'payments':
        if (typeof Payments !== 'undefined') Payments.render();
        break;
      case 'users':
        if (typeof Users !== 'undefined') Users.render();
        break;
    }
  }

  function setupNavigation() {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const section = item.dataset.section;
        if (section) showSection(section);
      });
    });
  }

  // ═══════════════════════════════════
  // SIDEBAR
  // ═══════════════════════════════════

  function setupSidebar() {
    const hamburger = document.getElementById('hamburger');
    const backdrop = document.getElementById('backdrop');

    if (hamburger) {
      hamburger.addEventListener('click', toggleSidebar);
    }
    if (backdrop) {
      backdrop.addEventListener('click', closeSidebar);
    }
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('backdrop');
    if (sidebar) sidebar.classList.toggle('open');
    if (backdrop) backdrop.classList.toggle('show');
  }

  function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('show');
  }

  // ═══════════════════════════════════
  // MODALS
  // ═══════════════════════════════════

  function setupModals() {
    // Close modal when clicking overlay
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    // Close modal buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal-overlay');
        if (modal) closeModal(modal.id);
      });
    });

    // Cancel buttons
    document.querySelectorAll('[data-modal-cancel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.dataset.modalCancel;
        closeModal(modalId);
      });
    });

    // Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal-overlay.show');
        if (openModal) closeModal(openModal.id);
      }
    });
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) {
      console.error(`Modal ${modalId} no encontrado`);
      return;
    }
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';

    // Focus first input
    setTimeout(() => {
      const firstInput = modal.querySelector('input:not([type="hidden"]), select, textarea');
      if (firstInput) firstInput.focus();
    }, 200);
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('show');
    document.body.style.overflow = '';

    // Reset form if exists
    const form = modal.querySelector('form');
    if (form) form.reset();

    // Clear errors
    modal.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    modal.querySelectorAll('.form-input.error').forEach(el => el.classList.remove('error'));
  }

  // ═══════════════════════════════════
  // TOASTS
  // ═══════════════════════════════════

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = {
      success: 'check-circle-2',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || 'info'}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    // Render icon
    if (typeof lucide !== 'undefined') {
      lucide.createIcons({ nodes: [toast] });
    }

    // Animate in
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Auto remove
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ═══════════════════════════════════
  // USER MENU
  // ═══════════════════════════════════

  function setupUserMenu() {
    const userChip = document.getElementById('user-chip');
    const dropdown = document.getElementById('user-dropdown');

    if (userChip && dropdown) {
      userChip.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
        // Close notifications
        const notifPanel = document.getElementById('notifications-panel');
        if (notifPanel) notifPanel.classList.remove('show');
      });
    }

    // Logout button
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', handleLogout);
    }

    const sidebarLogout = document.getElementById('nav-logout');
    if (sidebarLogout) {
      sidebarLogout.addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
      });
    }

    // Close dropdowns on outside click
    document.addEventListener('click', () => {
      if (dropdown) dropdown.classList.remove('show');
    });
  }

  function handleLogout() {
    // TODO: Reemplazar por Supabase Auth
    // await supabase.auth.signOut();
    DataStore.logout();
    showToast('Sesión cerrada correctamente.', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 500);
  }

  function loadUserInfo() {
    const user = DataStore.getCurrentUser();
    if (!user) return;

    const nameEl = document.querySelector('.user-chip-info .name');
    const roleEl = document.querySelector('.user-chip-info .role');
    const avatarEl = document.querySelector('.user-chip .avatar');

    if (nameEl) nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = user.role;
    if (avatarEl) avatarEl.textContent = user.initials;
  }

  // ═══════════════════════════════════
  // NOTIFICATIONS
  // ═══════════════════════════════════

  function setupNotifications() {
    const notifBtn = document.getElementById('btn-notifications');
    const notifPanel = document.getElementById('notifications-panel');

    if (notifBtn && notifPanel) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('show');
        // Close user dropdown
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) dropdown.classList.remove('show');
      });

      document.addEventListener('click', () => {
        notifPanel.classList.remove('show');
      });

      notifPanel.addEventListener('click', (e) => e.stopPropagation());
    }
  }

  // ═══════════════════════════════════
  // SEARCH
  // ═══════════════════════════════════

  function setupSearch() {
    const searchInput = document.getElementById('global-search');
    if (!searchInput) return;

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim().toLowerCase();
        if (!query) return;

        // Search workers
        const workers = DataStore.getWorkers();
        const trades = DataStore.getTrades();
        const match = workers.find(w => w.name.toLowerCase().includes(query));
        const tradeMatch = trades.find(t => t.name.toLowerCase().includes(query));

        if (match) {
          showSection('workers');
          showToast(`Trabajador encontrado: ${match.name}`, 'info');
        } else if (tradeMatch) {
          showSection('trades');
          showToast(`Oficio encontrado: ${tradeMatch.name}`, 'info');
        } else {
          showToast('No se encontraron resultados.', 'warning');
        }

        searchInput.value = '';
      }
    });
  }

  // ═══════════════════════════════════
  // HEADER BUTTONS
  // ═══════════════════════════════════

  function setupHeaderButtons() {
    // Export button
    const exportBtn = document.getElementById('btn-export-header');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        if (typeof ExportUtil !== 'undefined') {
          ExportUtil.exportAll();
        }
      });
    }

    // New week button
    const newWeekBtn = document.getElementById('btn-new-week');
    if (newWeekBtn) {
      newWeekBtn.addEventListener('click', () => {
        openModal('modal-new-week');
      });
    }
  }

  // ═══════════════════════════════════
  // QUICK ACTIONS
  // ═══════════════════════════════════

  function setupQuickActions() {
    const actions = {
      'quick-add-worker': () => {
        showSection('workers');
        setTimeout(() => openModal('modal-worker'), 200);
      },
      'quick-attendance': () => showSection('attendance'),
      'quick-payroll': () => showSection('payroll'),
      'quick-payment': () => showSection('payments'),
      'quick-report': () => {
        showSection('reports');
        setTimeout(() => {
          if (typeof Reports !== 'undefined') Reports.printWeekly();
        }, 300);
      },
      'quick-monthly': () => {
        showSection('payroll');
        setTimeout(() => {
          if (typeof Payroll !== 'undefined') Payroll.showMonthly();
        }, 200);
      }
    };

    Object.entries(actions).forEach(([id, handler]) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', handler);
    });
  }

  // ═══════════════════════════════════
  // GLOBAL SHORTCUTS
  // ═══════════════════════════════════

  function setupGlobalShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Cmd/Ctrl + K → Localizador
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        showSection('locator');
        return;
      }
      // "/" sin modificadores → focus en buscador global (excepto si estás escribiendo)
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable);
      if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        showSection('locator');
      }
    });
  }

  // ═══════════════════════════════════
  // DASHBOARD METRICS
  // ═══════════════════════════════════

  function updateDashboardMetrics() {
    const metrics = DataStore.getDashboardMetrics();

    const updates = {
      'metric-active-workers': metrics.activeWorkers,
      'metric-total-trades': metrics.totalTrades,
      'metric-weekly-estimated': DataStore.formatMXN(metrics.weeklyEstimated),
      'metric-weekly-real': DataStore.formatMXN(metrics.weeklyReal),
      'metric-monthly-estimated': DataStore.formatMXN(metrics.monthlyEstimated),
      'metric-attendance-rate': metrics.attendanceRate + '%',
      'metric-absences': metrics.totalAbsences,
      'metric-pending-payments': DataStore.formatMXN(metrics.pendingPayments),
      'metric-advances': DataStore.formatMXN(metrics.advances),
      'metric-cost-per-site': DataStore.formatMXN(metrics.costPerSite)
    };

    Object.entries(updates).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  }

  // ═══════════════════════════════════
  // CONFIRM DIALOG
  // ═══════════════════════════════════

  function confirm(message, onConfirm) {
    const modalBody = document.querySelector('#modal-confirm .modal-body');
    if (modalBody) {
      modalBody.innerHTML = `
        <div class="confirm-icon danger">
          <i data-lucide="alert-triangle"></i>
        </div>
        <p class="confirm-message">${message}</p>
      `;
      if (typeof lucide !== 'undefined') {
        lucide.createIcons({ nodes: [modalBody] });
      }
    }

    const confirmBtn = document.getElementById('btn-confirm-action');
    if (confirmBtn) {
      const newBtn = confirmBtn.cloneNode(true);
      confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
      newBtn.addEventListener('click', () => {
        closeModal('modal-confirm');
        if (typeof onConfirm === 'function') onConfirm();
      });
    }

    openModal('modal-confirm');
  }

  // ── Public API ──
  return {
    init,
    showSection,
    openModal,
    closeModal,
    showToast,
    confirm,
    updateDashboardMetrics,
    handleLogout
  };
})();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
