/* ═══════════════════════════════════════════════════════
   DATA.JS — Capa de datos con localStorage
   Sistema de Nómina y Asistencia
   
   TODO: Reemplazar localStorage por Supabase
   Cada función tiene un comentario indicando la consulta
   equivalente de Supabase para facilitar la migración.
   ═══════════════════════════════════════════════════════ */

const DataStore = (() => {
  'use strict';

  // ── Claves de localStorage ──
  const KEYS = {
    WORKERS: 'nomina_workers',
    TRADES: 'nomina_trades',
    ATTENDANCE: 'nomina_attendance',
    PAYROLL: 'nomina_payroll',
    SETTINGS: 'nomina_settings',
    WEEKS: 'nomina_weeks',
    USER: 'nomina_currentUser',
    INITIALIZED: 'nomina_initialized',
    NOMINAS: 'nomina_nominas',
    ACTIVE_NOMINA: 'nomina_active_nomina',
    OBRAS: 'nomina_obras',
    PAYMENTS: 'nomina_payments',
    USERS: 'nomina_users'
  };

  // ── Datos semilla para demo ──
  const SEED_TRADES = [
    { id: 1, name: 'Albañil', weeklyPay: 1800, description: 'Construcción general' },
    { id: 2, name: 'Ayudante general', weeklyPay: 1400, description: 'Apoyo en obra' },
    { id: 3, name: 'Plomero', weeklyPay: 2000, description: 'Instalaciones hidráulicas' },
    { id: 4, name: 'Electricista', weeklyPay: 2200, description: 'Instalaciones eléctricas' },
    { id: 5, name: 'Carpintero', weeklyPay: 2000, description: 'Cimbra y acabados' },
    { id: 6, name: 'Pintor', weeklyPay: 1700, description: 'Acabados y pintura' },
    { id: 7, name: 'Soldador', weeklyPay: 2200, description: 'Trabajo de herrería' },
    { id: 8, name: 'Supervisor', weeklyPay: 3000, description: 'Supervisión de obra' },
    { id: 9, name: 'Fierrero', weeklyPay: 1900, description: 'Armado de estructura' },
    { id: 10, name: 'Operador de maquinaria', weeklyPay: 2500, description: 'Maquinaria pesada' },
    { id: 11, name: 'Yesero', weeklyPay: 1800, description: 'Acabados en yeso' },
    { id: 12, name: 'Azulejero', weeklyPay: 1900, description: 'Colocación de pisos' },
    { id: 13, name: 'Impermeabilizador', weeklyPay: 1700, description: 'Impermeabilización' },
    { id: 14, name: 'Vidriero', weeklyPay: 1800, description: 'Instalación de cristales' },
    { id: 15, name: 'Tablarroquero', weeklyPay: 1750, description: 'Muros y plafones' },
    { id: 16, name: 'Jardinero', weeklyPay: 1500, description: 'Áreas verdes' },
    { id: 17, name: 'Velador', weeklyPay: 1600, description: 'Vigilancia nocturna' }
  ];

  const SEED_WORKERS = [
    { id: 1, name: 'Juan Pérez López', tradeId: 1, phone: '555-0101', status: 'active', startDate: '2025-01-15' },
    { id: 2, name: 'María García Hernández', tradeId: 8, phone: '555-0102', status: 'active', startDate: '2024-06-20' },
    { id: 3, name: 'Carlos Rodríguez Martínez', tradeId: 4, phone: '555-0103', status: 'active', startDate: '2025-03-01' },
    { id: 4, name: 'Ana Martínez Sánchez', tradeId: 2, phone: '555-0104', status: 'active', startDate: '2025-02-10' },
    { id: 5, name: 'Roberto Sánchez Díaz', tradeId: 3, phone: '555-0105', status: 'active', startDate: '2024-11-05' },
    { id: 6, name: 'Laura Torres González', tradeId: 6, phone: '555-0106', status: 'active', startDate: '2025-04-01' },
    { id: 7, name: 'Miguel Ángel Flores', tradeId: 1, phone: '555-0107', status: 'active', startDate: '2024-08-15' },
    { id: 8, name: 'Patricia Ruiz Castro', tradeId: 5, phone: '555-0108', status: 'active', startDate: '2025-01-20' },
    { id: 9, name: 'Fernando López Vargas', tradeId: 7, phone: '555-0109', status: 'active', startDate: '2024-09-10' },
    { id: 10, name: 'Isabel Morales Jiménez', tradeId: 2, phone: '555-0110', status: 'active', startDate: '2025-03-15' },
    { id: 11, name: 'Jorge Hernández Peña', tradeId: 1, phone: '555-0111', status: 'active', startDate: '2024-07-01' },
    { id: 12, name: 'Sofía Díaz Romero', tradeId: 9, phone: '555-0112', status: 'active', startDate: '2025-02-01' },
    { id: 13, name: 'Alejandro Vargas Luna', tradeId: 1, phone: '555-0113', status: 'active', startDate: '2024-10-20' },
    { id: 14, name: 'Daniela Castro Medina', tradeId: 2, phone: '555-0114', status: 'active', startDate: '2025-04-10' },
    { id: 15, name: 'Ricardo Peña Fuentes', tradeId: 4, phone: '555-0115', status: 'active', startDate: '2024-12-01' },
    { id: 16, name: 'Gabriela Romero Ríos', tradeId: 10, phone: '555-0116', status: 'active', startDate: '2025-01-05' },
    { id: 17, name: 'Héctor Luna Salazar', tradeId: 1, phone: '555-0117', status: 'active', startDate: '2024-05-15' },
    { id: 18, name: 'Carmen Medina Ortega', tradeId: 11, phone: '555-0118', status: 'active', startDate: '2025-03-20' },
    { id: 19, name: 'Óscar Fuentes Reyes', tradeId: 2, phone: '555-0119', status: 'active', startDate: '2024-08-01' },
    { id: 20, name: 'Verónica Ríos Silva', tradeId: 12, phone: '555-0120', status: 'active', startDate: '2025-02-15' },
    { id: 21, name: 'Andrés Salazar Méndez', tradeId: 1, phone: '555-0121', status: 'active', startDate: '2024-11-15' },
    { id: 22, name: 'Elena Ortega Navarro', tradeId: 3, phone: '555-0122', status: 'active', startDate: '2025-04-05' },
    { id: 23, name: 'Ramón Reyes Campos', tradeId: 5, phone: '555-0123', status: 'active', startDate: '2024-07-20' },
    { id: 24, name: 'Lucía Silva Guerrero', tradeId: 2, phone: '555-0124', status: 'active', startDate: '2025-01-10' },
    { id: 25, name: 'Sergio Méndez Herrera', tradeId: 13, phone: '555-0125', status: 'active', startDate: '2024-09-25' },
    { id: 26, name: 'Adriana Navarro Delgado', tradeId: 1, phone: '555-0126', status: 'active', startDate: '2025-03-10' },
    { id: 27, name: 'José Campos Vega', tradeId: 4, phone: '555-0127', status: 'active', startDate: '2024-06-15' },
    { id: 28, name: 'Rosa Guerrero Cruz', tradeId: 2, phone: '555-0128', status: 'active', startDate: '2025-02-20' },
    { id: 29, name: 'David Herrera Molina', tradeId: 14, phone: '555-0129', status: 'active', startDate: '2024-10-10' },
    { id: 30, name: 'Martha Delgado Ramos', tradeId: 1, phone: '555-0130', status: 'active', startDate: '2025-04-15' },
    { id: 31, name: 'Francisco Vega Soto', tradeId: 7, phone: '555-0131', status: 'active', startDate: '2024-08-20' },
    { id: 32, name: 'Teresa Cruz Aguilar', tradeId: 2, phone: '555-0132', status: 'active', startDate: '2025-01-25' },
    { id: 33, name: 'Pablo Molina Espinoza', tradeId: 1, phone: '555-0133', status: 'active', startDate: '2024-12-15' },
    { id: 34, name: 'Alicia Ramos Cordero', tradeId: 15, phone: '555-0134', status: 'active', startDate: '2025-03-25' },
    { id: 35, name: 'Manuel Soto Figueroa', tradeId: 3, phone: '555-0135', status: 'active', startDate: '2024-07-10' },
    { id: 36, name: 'Norma Aguilar Sandoval', tradeId: 2, phone: '555-0136', status: 'active', startDate: '2025-02-05' },
    { id: 37, name: 'Raúl Espinoza León', tradeId: 4, phone: '555-0137', status: 'active', startDate: '2024-09-15' },
    { id: 38, name: 'Gloria Cordero Ibarra', tradeId: 6, phone: '555-0138', status: 'active', startDate: '2025-04-20' },
    { id: 39, name: 'Luis Figueroa Chávez', tradeId: 1, phone: '555-0139', status: 'active', startDate: '2024-06-01' },
    { id: 40, name: 'Beatriz Sandoval Moreno', tradeId: 16, phone: '555-0140', status: 'active', startDate: '2025-01-30' },
    { id: 41, name: 'Enrique León Paredes', tradeId: 2, phone: '555-0141', status: 'active', startDate: '2024-10-25' },
    { id: 42, name: 'Silvia Ibarra Torres', tradeId: 1, phone: '555-0142', status: 'active', startDate: '2025-03-05' },
    { id: 43, name: 'Arturo Chávez Guzmán', tradeId: 7, phone: '555-0143', status: 'active', startDate: '2024-08-10' },
    { id: 44, name: 'Claudia Moreno Bautista', tradeId: 2, phone: '555-0144', status: 'active', startDate: '2025-02-25' },
    { id: 45, name: 'Víctor Paredes Rojas', tradeId: 17, phone: '555-0145', status: 'active', startDate: '2024-11-20' },
    { id: 46, name: 'Cecilia Guzmán Lara', tradeId: 6, phone: '555-0146', status: 'inactive', startDate: '2025-01-15' },
    { id: 47, name: 'Eduardo Bautista Juárez', tradeId: 2, phone: '555-0147', status: 'inactive', startDate: '2024-07-25' },
    { id: 48, name: 'Mónica Rojas Valenzuela', tradeId: 8, phone: '555-0148', status: 'active', startDate: '2025-04-25' }
  ];

  // ── Generar asistencia demo para la semana actual ──
  function generateSeedAttendance() {
    const workers = SEED_WORKERS.filter(w => w.status === 'active');
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const statuses = ['present', 'present', 'present', 'present', 'present', 'present', 'present', 'absent', 'half', 'permission'];
    const weekId = getCurrentWeekId();
    const records = {};

    workers.forEach(w => {
      records[w.id] = {};
      days.forEach(day => {
        const rand = statuses[Math.floor(Math.random() * statuses.length)];
        records[w.id][day] = rand;
      });
    });

    return { [weekId]: records };
  }

  function getCurrentWeekId() {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay() + 1);
    return start.toISOString().split('T')[0];
  }

  // ── Helpers de localStorage ──
  function get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error(`Error reading ${key}:`, e);
      return null;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`Error writing ${key}:`, e);
      return false;
    }
  }

  function getNextId(items) {
    if (!items || items.length === 0) return 1;
    return Math.max(...items.map(i => i.id)) + 1;
  }

  // ── Inicialización ──
  function init() {
    if (!get(KEYS.INITIALIZED)) {
      set(KEYS.TRADES, SEED_TRADES);
      set(KEYS.WORKERS, SEED_WORKERS);
      set(KEYS.ATTENDANCE, generateSeedAttendance());
      set(KEYS.NOMINAS, SEED_NOMINAS);
      set(KEYS.ACTIVE_NOMINA, 1);
      set(KEYS.OBRAS, SEED_OBRAS);
      set(KEYS.PAYMENTS, SEED_PAYMENTS);
      set(KEYS.USERS, SEED_USERS);
      set(KEYS.SETTINGS, {
        companyName: 'Constructora Ejemplo S.A. de C.V.',
        currency: 'MXN',
        workDays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
        weekStartDay: 'Lun'
      });
      set(KEYS.INITIALIZED, true);
      console.log('✅ Datos iniciales cargados');
    }
    // Ensure new collections exist for upgrading users
    if (!get(KEYS.NOMINAS)) { set(KEYS.NOMINAS, SEED_NOMINAS); set(KEYS.ACTIVE_NOMINA, 1); }
    if (!get(KEYS.OBRAS)) set(KEYS.OBRAS, SEED_OBRAS);
    if (!get(KEYS.PAYMENTS)) set(KEYS.PAYMENTS, SEED_PAYMENTS);
    if (!get(KEYS.USERS)) set(KEYS.USERS, SEED_USERS);
  }

  // ═══════════════════════════════════
  // WORKERS — CRUD
  // ═══════════════════════════════════

  function getWorkers() {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('workers').select('*').order('name');
    return get(KEYS.WORKERS) || [];
  }

  function getActiveWorkers() {
    return getWorkers().filter(w => w.status === 'active');
  }

  function getWorkerById(id) {
    // TODO: Reemplazar por Supabase
    // const { data } = await supabase.from('workers').select('*').eq('id', id).single();
    return getWorkers().find(w => w.id === id) || null;
  }

  function addWorker(worker) {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('workers').insert(worker).select().single();
    const workers = getWorkers();
    worker.id = getNextId(workers);
    worker.status = worker.status || 'active';
    worker.startDate = worker.startDate || new Date().toISOString().split('T')[0];
    workers.push(worker);
    set(KEYS.WORKERS, workers);
    return worker;
  }

  function updateWorker(id, updates) {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('workers').update(updates).eq('id', id).select().single();
    const workers = getWorkers();
    const index = workers.findIndex(w => w.id === id);
    if (index === -1) return null;
    workers[index] = { ...workers[index], ...updates };
    set(KEYS.WORKERS, workers);
    return workers[index];
  }

  function deleteWorker(id) {
    // TODO: Reemplazar por Supabase
    // const { error } = await supabase.from('workers').delete().eq('id', id);
    const workers = getWorkers().filter(w => w.id !== id);
    set(KEYS.WORKERS, workers);
    return true;
  }

  function toggleWorkerStatus(id) {
    const worker = getWorkerById(id);
    if (!worker) return null;
    const newStatus = worker.status === 'active' ? 'inactive' : 'active';
    return updateWorker(id, { status: newStatus });
  }

  // ═══════════════════════════════════
  // TRADES — CRUD
  // ═══════════════════════════════════

  function getTrades() {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('trades').select('*').order('name');
    return get(KEYS.TRADES) || [];
  }

  function getTradeById(id) {
    return getTrades().find(t => t.id === id) || null;
  }

  function addTrade(trade) {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('trades').insert(trade).select().single();
    const trades = getTrades();
    trade.id = getNextId(trades);
    trades.push(trade);
    set(KEYS.TRADES, trades);
    return trade;
  }

  function updateTrade(id, updates) {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('trades').update(updates).eq('id', id).select().single();
    const trades = getTrades();
    const index = trades.findIndex(t => t.id === id);
    if (index === -1) return null;
    trades[index] = { ...trades[index], ...updates };
    set(KEYS.TRADES, trades);
    return trades[index];
  }

  function deleteTrade(id) {
    // TODO: Reemplazar por Supabase
    // const { error } = await supabase.from('trades').delete().eq('id', id);
    const workers = getWorkers();
    const hasWorkers = workers.some(w => w.tradeId === id);
    if (hasWorkers) return { error: 'No se puede eliminar un oficio con trabajadores asignados.' };
    const trades = getTrades().filter(t => t.id !== id);
    set(KEYS.TRADES, trades);
    return { success: true };
  }

  // ═══════════════════════════════════
  // ATTENDANCE
  // ═══════════════════════════════════

  function getAttendance() {
    // TODO: Reemplazar por Supabase
    // const { data } = await supabase.from('attendance').select('*').eq('week_id', weekId);
    return get(KEYS.ATTENDANCE) || {};
  }

  function getWeekAttendance(weekId) {
    const all = getAttendance();
    return all[weekId] || {};
  }

  function saveAttendanceRecord(weekId, workerId, day, status) {
    // TODO: Reemplazar por Supabase
    // const { data, error } = await supabase.from('attendance').upsert({ week_id: weekId, worker_id: workerId, day, status });
    const all = getAttendance();
    if (!all[weekId]) all[weekId] = {};
    if (!all[weekId][workerId]) all[weekId][workerId] = {};
    all[weekId][workerId][day] = status;
    set(KEYS.ATTENDANCE, all);
    return true;
  }

  function getAttendanceStats(weekId) {
    const weekData = getWeekAttendance(weekId);
    let present = 0, absent = 0, half = 0, permission = 0, total = 0;

    Object.values(weekData).forEach(workerDays => {
      Object.values(workerDays).forEach(status => {
        total++;
        if (status === 'present') present++;
        else if (status === 'absent') absent++;
        else if (status === 'half') half++;
        else if (status === 'permission') permission++;
      });
    });

    const rate = total > 0 ? ((present + half * 0.5 + permission) / total * 100).toFixed(1) : 0;
    return { present, absent, half, permission, total, rate };
  }

  // ═══════════════════════════════════
  // PAYROLL
  // ═══════════════════════════════════

  function calculateWeeklyPayroll(weekId) {
    // TODO: Reemplazar por Supabase function o query
    const workers = getActiveWorkers();
    const trades = getTrades();
    const weekAttendance = getWeekAttendance(weekId || getCurrentWeekId());
    const settings = getSettings();
    const workDays = settings.workDays || ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    return workers.map(worker => {
      const trade = trades.find(t => t.id === worker.tradeId) || { name: 'Sin oficio', weeklyPay: 0 };
      const dailyPay = trade.weeklyPay / workDays.length;
      const attendance = weekAttendance[worker.id] || {};

      let daysWorked = 0;
      let daysAbsent = 0;
      let daysHalf = 0;
      let daysPermission = 0;

      workDays.forEach(day => {
        const status = attendance[day] || 'absent';
        if (status === 'present') daysWorked++;
        else if (status === 'half') { daysHalf++; daysWorked += 0.5; }
        else if (status === 'permission') { daysPermission++; daysWorked++; }
        else daysAbsent++;
      });

      const totalPay = dailyPay * daysWorked;

      return {
        workerId: worker.id,
        workerName: worker.name,
        tradeName: trade.name,
        weeklyBase: trade.weeklyPay,
        dailyPay: dailyPay,
        daysWorked,
        daysAbsent,
        daysHalf,
        daysPermission,
        totalDays: workDays.length,
        totalPay: Math.round(totalPay * 100) / 100
      };
    });
  }

  function getPayrollSummary(weekId) {
    const payroll = calculateWeeklyPayroll(weekId);
    const totalEstimated = payroll.reduce((sum, p) => sum + p.weeklyBase, 0);
    const totalReal = payroll.reduce((sum, p) => sum + p.totalPay, 0);
    const totalWorkers = payroll.length;
    const avgAttendance = payroll.length > 0
      ? (payroll.reduce((sum, p) => sum + (p.daysWorked / p.totalDays), 0) / payroll.length * 100).toFixed(1)
      : 0;

    return {
      totalEstimated,
      totalReal,
      totalWorkers,
      avgAttendance,
      difference: totalEstimated - totalReal,
      payroll
    };
  }

  // ═══════════════════════════════════
  // SETTINGS
  // ═══════════════════════════════════

  function getSettings() {
    // TODO: Reemplazar por Supabase
    // const { data } = await supabase.from('settings').select('*').single();
    return get(KEYS.SETTINGS) || {
      companyName: 'Mi Empresa',
      currency: 'MXN',
      workDays: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
      weekStartDay: 'Lun'
    };
  }

  function saveSettings(settings) {
    // TODO: Reemplazar por Supabase
    // const { error } = await supabase.from('settings').update(settings).eq('id', 1);
    set(KEYS.SETTINGS, settings);
    return true;
  }

  // ═══════════════════════════════════
  // SESSION
  // ═══════════════════════════════════

  function login(username, password) {
    // TODO: Reemplazar por Supabase Auth
    // const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (username === 'admin' && password === 'admin') {
      const user = { username: 'admin', name: 'Bruno Díaz', role: 'Administrador', initials: 'BD' };
      set(KEYS.USER, user);
      return { success: true, user };
    }
    return { success: false, error: 'Usuario o contraseña incorrectos.' };
  }

  function logout() {
    // TODO: Reemplazar por Supabase Auth
    // await supabase.auth.signOut();
    localStorage.removeItem(KEYS.USER);
    return true;
  }

  function getCurrentUser() {
    return get(KEYS.USER);
  }

  function isAuthenticated() {
    return !!getCurrentUser();
  }

  // ═══════════════════════════════════
  // DASHBOARD METRICS
  // ═══════════════════════════════════

  function getDashboardMetrics() {
    const workers = getWorkers();
    const activeWorkers = workers.filter(w => w.status === 'active');
    const trades = getTrades();
    const weekId = getCurrentWeekId();
    const payrollSummary = getPayrollSummary(weekId);
    const attendanceStats = getAttendanceStats(weekId);

    return {
      totalWorkers: workers.length,
      activeWorkers: activeWorkers.length,
      inactiveWorkers: workers.length - activeWorkers.length,
      totalTrades: trades.length,
      weeklyEstimated: payrollSummary.totalEstimated,
      weeklyReal: payrollSummary.totalReal,
      monthlyEstimated: payrollSummary.totalEstimated * 4.33,
      attendanceRate: attendanceStats.rate,
      totalAbsences: attendanceStats.absent,
      pendingPayments: Math.round(payrollSummary.totalReal * 0.14),
      advances: Math.round(payrollSummary.totalReal * 0.21),
      costPerSite: Math.round(payrollSummary.totalReal / 6)
    };
  }

  // ═══════════════════════════════════
  // NOMINAS (Multiple payrolls)
  // ═══════════════════════════════════

  const SEED_NOMINAS = [
    { id: 1, name: 'Residencial Los Pinos', description: 'Fraccionamiento fase 2', status: 'active', createdAt: '2026-01-15', workerIds: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16] },
    { id: 2, name: 'Torre Corporativa Reforma', description: 'Edificio de oficinas 12 pisos', status: 'active', createdAt: '2026-02-01', workerIds: [17,18,19,20,21,22,23,24,25,26,27,28,29,30,31] },
    { id: 3, name: 'Centro Comercial Satélite', description: 'Remodelación interior', status: 'active', createdAt: '2026-03-10', workerIds: [32,33,34,35,36,37,38,39,40,41,42,43,44,45,48] }
  ];

  function getNominas() {
    return get(KEYS.NOMINAS) || [];
  }

  function getNominaById(id) {
    return getNominas().find(n => n.id === id) || null;
  }

  function addNomina(nomina) {
    const nominas = getNominas();
    nomina.id = getNextId(nominas);
    nomina.status = nomina.status || 'active';
    nomina.createdAt = nomina.createdAt || new Date().toISOString().split('T')[0];
    nomina.workerIds = nomina.workerIds || [];
    nominas.push(nomina);
    set(KEYS.NOMINAS, nominas);
    return nomina;
  }

  function updateNomina(id, updates) {
    const nominas = getNominas();
    const idx = nominas.findIndex(n => n.id === id);
    if (idx === -1) return null;
    nominas[idx] = { ...nominas[idx], ...updates };
    set(KEYS.NOMINAS, nominas);
    return nominas[idx];
  }

  function deleteNomina(id) {
    set(KEYS.NOMINAS, getNominas().filter(n => n.id !== id));
    return true;
  }

  function getActiveNominaId() {
    return get(KEYS.ACTIVE_NOMINA) || null;
  }

  function setActiveNomina(id) {
    set(KEYS.ACTIVE_NOMINA, id);
  }

  function getNominaPayroll(nominaId, weekId) {
    const nomina = getNominaById(nominaId);
    if (!nomina) return { payroll: [], totalEstimated: 0, totalReal: 0, totalWorkers: 0, avgAttendance: 0, difference: 0 };
    const allPayroll = calculateWeeklyPayroll(weekId || getCurrentWeekId());
    const filtered = allPayroll.filter(p => nomina.workerIds.includes(p.workerId));
    const totalEstimated = filtered.reduce((s, p) => s + p.weeklyBase, 0);
    const totalReal = filtered.reduce((s, p) => s + p.totalPay, 0);
    const avgAtt = filtered.length > 0 ? (filtered.reduce((s, p) => s + (p.daysWorked / p.totalDays), 0) / filtered.length * 100).toFixed(1) : 0;
    return { payroll: filtered, totalEstimated, totalReal, totalWorkers: filtered.length, avgAttendance: avgAtt, difference: totalEstimated - totalReal, nomina };
  }

  function getAllNominasSummary(weekId) {
    const nominas = getNominas().filter(n => n.status === 'active');
    return nominas.map(n => {
      const data = getNominaPayroll(n.id, weekId);
      return { ...n, ...data };
    });
  }

  function getCombinedSummary(weekId) {
    const summaries = getAllNominasSummary(weekId);
    return {
      nominas: summaries,
      totalNominas: summaries.length,
      grandTotalEstimated: summaries.reduce((s, n) => s + n.totalEstimated, 0),
      grandTotalReal: summaries.reduce((s, n) => s + n.totalReal, 0),
      grandTotalWorkers: summaries.reduce((s, n) => s + n.totalWorkers, 0),
      grandDifference: summaries.reduce((s, n) => s + n.difference, 0)
    };
  }

  // ═══════════════════════════════════
  // OBRAS — CRUD
  // ═══════════════════════════════════

  const SEED_OBRAS = [
    { id: 1, name: 'Residencial Los Pinos', address: 'Av. Reforma 234, CDMX', status: 'active', startDate: '2026-01-15', endDate: '2026-12-30', supervisor: 'María García Hernández', budget: 2500000, nominaId: 1, progress: 35, notes: 'Fraccionamiento fase 2 — 24 casas habitación' },
    { id: 2, name: 'Torre Corporativa Reforma', address: 'Paseo de la Reforma 789', status: 'active', startDate: '2026-02-01', endDate: '2027-06-15', supervisor: 'Mónica Rojas Valenzuela', budget: 8500000, nominaId: 2, progress: 22, notes: 'Edificio de oficinas — 12 niveles' },
    { id: 3, name: 'Centro Comercial Satélite', address: 'Cd. Satélite, Edomex', status: 'active', startDate: '2026-03-10', endDate: '2026-09-15', supervisor: 'Carlos Rodríguez Martínez', budget: 1800000, nominaId: 3, progress: 18, notes: 'Remodelación interior 4,500 m²' },
    { id: 4, name: 'Casa habitación Polanco', address: 'Polanco V Sección', status: 'paused', startDate: '2025-11-20', endDate: '2026-08-30', supervisor: 'Roberto Sánchez Díaz', budget: 950000, nominaId: null, progress: 60, notes: 'Pausada por permisos municipales' },
    { id: 5, name: 'Bodega industrial Norte', address: 'Parque Industrial Norte', status: 'completed', startDate: '2025-06-01', endDate: '2026-01-30', supervisor: 'Fernando López Vargas', budget: 3200000, nominaId: null, progress: 100, notes: 'Entregada en tiempo' },
    { id: 6, name: 'Escuela primaria Zona Sur', address: 'Tlalpan, CDMX', status: 'active', startDate: '2026-04-15', endDate: '2026-11-30', supervisor: 'Patricia Ruiz Castro', budget: 2100000, nominaId: null, progress: 8, notes: 'Obra pública — 14 aulas y áreas comunes' }
  ];

  function getObras() { return get(KEYS.OBRAS) || []; }
  function getObraById(id) { return getObras().find(o => o.id === id) || null; }

  function addObra(obra) {
    const obras = getObras();
    obra.id = getNextId(obras);
    obra.status = obra.status || 'active';
    obra.startDate = obra.startDate || new Date().toISOString().split('T')[0];
    obra.progress = obra.progress || 0;
    obras.push(obra);
    set(KEYS.OBRAS, obras);
    return obra;
  }

  function updateObra(id, updates) {
    const obras = getObras();
    const idx = obras.findIndex(o => o.id === id);
    if (idx === -1) return null;
    obras[idx] = { ...obras[idx], ...updates };
    set(KEYS.OBRAS, obras);
    return obras[idx];
  }

  function deleteObra(id) { set(KEYS.OBRAS, getObras().filter(o => o.id !== id)); return true; }

  function getObrasStats() {
    const obras = getObras();
    return {
      total: obras.length,
      active: obras.filter(o => o.status === 'active').length,
      paused: obras.filter(o => o.status === 'paused').length,
      completed: obras.filter(o => o.status === 'completed').length,
      totalBudget: obras.reduce((s, o) => s + (o.budget || 0), 0),
      activeBudget: obras.filter(o => o.status === 'active').reduce((s, o) => s + (o.budget || 0), 0)
    };
  }

  // ═══════════════════════════════════
  // PAGOS — CRUD
  // ═══════════════════════════════════

  const SEED_PAYMENTS = [
    { id: 1, workerId: 1, nominaId: 1, type: 'payroll', amount: 1800, date: '2026-04-30', concept: 'Nómina semana 17', method: 'cash', status: 'paid' },
    { id: 2, workerId: 2, nominaId: 1, type: 'payroll', amount: 3000, date: '2026-04-30', concept: 'Nómina semana 17', method: 'transfer', status: 'paid' },
    { id: 3, workerId: 3, nominaId: 1, type: 'advance', amount: 800, date: '2026-05-02', concept: 'Anticipo de quincena', method: 'cash', status: 'paid' },
    { id: 4, workerId: 5, nominaId: 1, type: 'bonus', amount: 500, date: '2026-04-28', concept: 'Bono de productividad', method: 'cash', status: 'paid' },
    { id: 5, workerId: 7, nominaId: 1, type: 'payroll', amount: 1800, date: '2026-04-30', concept: 'Nómina semana 17', method: 'transfer', status: 'paid' },
    { id: 6, workerId: 12, nominaId: 1, type: 'payroll', amount: 1900, date: '2026-04-30', concept: 'Nómina semana 17', method: 'cash', status: 'pending' },
    { id: 7, workerId: 17, nominaId: 2, type: 'payroll', amount: 2500, date: '2026-04-30', concept: 'Nómina semana 17', method: 'transfer', status: 'paid' },
    { id: 8, workerId: 18, nominaId: 2, type: 'advance', amount: 1000, date: '2026-05-01', concept: 'Anticipo viaje', method: 'transfer', status: 'paid' },
    { id: 9, workerId: 20, nominaId: 2, type: 'payroll', amount: 1900, date: '2026-04-30', concept: 'Nómina semana 17', method: 'cash', status: 'paid' },
    { id: 10, workerId: 25, nominaId: 2, type: 'payroll', amount: 1700, date: '2026-04-30', concept: 'Nómina semana 17', method: 'cash', status: 'pending' },
    { id: 11, workerId: 32, nominaId: 3, type: 'payroll', amount: 1400, date: '2026-04-30', concept: 'Nómina semana 17', method: 'transfer', status: 'paid' },
    { id: 12, workerId: 37, nominaId: 3, type: 'advance', amount: 600, date: '2026-05-03', concept: 'Anticipo médico', method: 'cash', status: 'paid' },
    { id: 13, workerId: 38, nominaId: 3, type: 'bonus', amount: 300, date: '2026-04-28', concept: 'Bono asistencia perfecta', method: 'cash', status: 'paid' },
    { id: 14, workerId: 42, nominaId: 3, type: 'payroll', amount: 1800, date: '2026-04-30', concept: 'Nómina semana 17', method: 'transfer', status: 'pending' },
    { id: 15, workerId: 48, nominaId: 3, type: 'payroll', amount: 3000, date: '2026-04-30', concept: 'Nómina semana 17 (supervisor)', method: 'transfer', status: 'paid' }
  ];

  function getPayments() { return get(KEYS.PAYMENTS) || []; }
  function getPaymentById(id) { return getPayments().find(p => p.id === id) || null; }

  function addPayment(payment) {
    const payments = getPayments();
    payment.id = getNextId(payments);
    payment.status = payment.status || 'pending';
    payment.date = payment.date || new Date().toISOString().split('T')[0];
    payment.method = payment.method || 'cash';
    payments.push(payment);
    set(KEYS.PAYMENTS, payments);
    return payment;
  }

  function updatePayment(id, updates) {
    const payments = getPayments();
    const idx = payments.findIndex(p => p.id === id);
    if (idx === -1) return null;
    payments[idx] = { ...payments[idx], ...updates };
    set(KEYS.PAYMENTS, payments);
    return payments[idx];
  }

  function deletePayment(id) { set(KEYS.PAYMENTS, getPayments().filter(p => p.id !== id)); return true; }

  function getPaymentsStats() {
    const payments = getPayments();
    const monthStart = new Date(); monthStart.setDate(1);
    const ymOf = d => d ? d.slice(0, 7) : '';
    const thisMonth = ymOf(new Date().toISOString().split('T')[0]);
    const monthly = payments.filter(p => ymOf(p.date) === thisMonth);
    return {
      total: payments.length,
      totalMonth: monthly.reduce((s, p) => s + p.amount, 0),
      paidMonth: monthly.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0),
      pendingMonth: monthly.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0),
      payrollMonth: monthly.filter(p => p.type === 'payroll').reduce((s, p) => s + p.amount, 0),
      advancesMonth: monthly.filter(p => p.type === 'advance').reduce((s, p) => s + p.amount, 0),
      bonusesMonth: monthly.filter(p => p.type === 'bonus').reduce((s, p) => s + p.amount, 0)
    };
  }

  // ═══════════════════════════════════
  // USUARIOS — CRUD
  // ═══════════════════════════════════

  const SEED_USERS = [
    { id: 1, name: 'Bruno Díaz', email: 'admin@empresa.com', role: 'admin', status: 'active', lastLogin: '2026-05-07', createdAt: '2025-01-01' },
    { id: 2, name: 'Sofía Méndez', email: 'sofia.mendez@empresa.com', role: 'manager', status: 'active', lastLogin: '2026-05-06', createdAt: '2025-03-15' },
    { id: 3, name: 'Ricardo Vega', email: 'ricardo.vega@empresa.com', role: 'accountant', status: 'active', lastLogin: '2026-05-05', createdAt: '2025-06-20' },
    { id: 4, name: 'Lucía Hernández', email: 'lucia.h@empresa.com', role: 'supervisor', status: 'active', lastLogin: '2026-05-04', createdAt: '2025-08-01' },
    { id: 5, name: 'Daniel Cortés', email: 'daniel.cortes@empresa.com', role: 'viewer', status: 'inactive', lastLogin: '2026-03-12', createdAt: '2025-11-10' }
  ];

  function getUsers() { return get(KEYS.USERS) || []; }
  function getUserById(id) { return getUsers().find(u => u.id === id) || null; }

  function addUser(user) {
    const users = getUsers();
    user.id = getNextId(users);
    user.status = user.status || 'active';
    user.role = user.role || 'viewer';
    user.createdAt = user.createdAt || new Date().toISOString().split('T')[0];
    users.push(user);
    set(KEYS.USERS, users);
    return user;
  }

  function updateUser(id, updates) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    set(KEYS.USERS, users);
    return users[idx];
  }

  function deleteUser(id) { set(KEYS.USERS, getUsers().filter(u => u.id !== id)); return true; }

  function getUsersStats() {
    const users = getUsers();
    const byRole = users.reduce((acc, u) => { acc[u.role] = (acc[u.role] || 0) + 1; return acc; }, {});
    return {
      total: users.length,
      active: users.filter(u => u.status === 'active').length,
      inactive: users.filter(u => u.status === 'inactive').length,
      byRole
    };
  }

  // ═══════════════════════════════════
  // BULK OPERATIONS — Workers
  // ═══════════════════════════════════
  function bulkUpdateWorkers(ids, updates) {
    const workers = getWorkers();
    const set_ids = new Set(ids);
    workers.forEach(w => { if (set_ids.has(w.id)) Object.assign(w, updates); });
    set(KEYS.WORKERS, workers);
    return workers.filter(w => set_ids.has(w.id));
  }

  function bulkDeleteWorkers(ids) {
    const set_ids = new Set(ids);
    set(KEYS.WORKERS, getWorkers().filter(w => !set_ids.has(w.id)));
    // Also remove from nóminas
    const nominas = getNominas();
    nominas.forEach(n => { n.workerIds = (n.workerIds || []).filter(wid => !set_ids.has(wid)); });
    set(KEYS.NOMINAS, nominas);
    return ids.length;
  }

  function bulkAssignToNomina(workerIds, nominaId) {
    const nominas = getNominas();
    const idx = nominas.findIndex(n => n.id === nominaId);
    if (idx === -1) return false;
    const current = new Set(nominas[idx].workerIds || []);
    workerIds.forEach(id => current.add(id));
    nominas[idx].workerIds = Array.from(current);
    set(KEYS.NOMINAS, nominas);
    return true;
  }

  // ═══════════════════════════════════
  // UTILITY
  // ═══════════════════════════════════

  function formatMXN(value) {
    return '$' + Number(value).toLocaleString('es-MX', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function resetAllData() {
    Object.values(KEYS).forEach(key => localStorage.removeItem(key));
    init();
  }

  // ── API Pública ──
  return {
    init,
    getCurrentWeekId,
    getWorkers, getActiveWorkers, getWorkerById, addWorker, updateWorker, deleteWorker, toggleWorkerStatus,
    bulkUpdateWorkers, bulkDeleteWorkers, bulkAssignToNomina,
    getTrades, getTradeById, addTrade, updateTrade, deleteTrade,
    getAttendance, getWeekAttendance, saveAttendanceRecord, getAttendanceStats,
    calculateWeeklyPayroll, getPayrollSummary,
    getSettings, saveSettings,
    login, logout, getCurrentUser, isAuthenticated,
    getDashboardMetrics,
    // Multi-nómina
    getNominas, getNominaById, addNomina, updateNomina, deleteNomina,
    getActiveNominaId, setActiveNomina, getNominaPayroll, getAllNominasSummary, getCombinedSummary,
    // Obras
    getObras, getObraById, addObra, updateObra, deleteObra, getObrasStats,
    // Pagos
    getPayments, getPaymentById, addPayment, updatePayment, deletePayment, getPaymentsStats,
    // Usuarios
    getUsers, getUserById, addUser, updateUser, deleteUser, getUsersStats,
    formatMXN, formatDate, resetAllData
  };
})();
