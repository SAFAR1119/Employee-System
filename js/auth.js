// ===== USER DATA =====
const USERS = {
  admin: { password: 'admin123', role: 'admin', name: 'HR Admin' },
  alice: { password: 'emp123', role: 'employee', name: 'Alice Rahman', dept: 'Engineering' },
  bob:   { password: 'emp123', role: 'employee', name: 'Bob Hossain',  dept: 'Marketing' },
  carol: { password: 'emp123', role: 'employee', name: 'Carol Islam',  dept: 'Finance' },
};

function getEmployees() {
  return Object.entries(USERS)
    .filter(([, u]) => u.role === 'employee')
    .map(([username, u]) => ({ username, ...u }));
}

// ===== LOGIN =====
function login() {
  const username = document.getElementById('username').value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const errEl = document.getElementById('error-msg');

  const user = USERS[username];
  if (!user || user.password !== password) {
    errEl.textContent = 'Invalid username or password.';
    errEl.classList.remove('hidden');
    return;
  }

  sessionStorage.setItem('hrm_user', JSON.stringify({ username, ...user }));
  window.location.href = user.role === 'admin' ? 'admin.html' : 'employee.html';
}

// ===== LOGOUT =====
function logout() {
  sessionStorage.removeItem('hrm_user');
  window.location.href = 'index.html';
}

// ===== GET CURRENT USER =====
function getCurrentUser() {
  const data = sessionStorage.getItem('hrm_user');
  return data ? JSON.parse(data) : null;
}

// ===== GUARD: only employee =====
function requireEmployee() {
  const u = getCurrentUser();
  if (!u || u.role !== 'employee') { window.location.href = 'index.html'; }
  return u;
}

// ===== GUARD: only admin =====
function requireAdmin() {
  const u = getCurrentUser();
  if (!u || u.role !== 'admin') { window.location.href = 'index.html'; }
  return u;
}

// ===== DATE HELPER =====
function todayKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' });
}

// Allow Enter key on login
document.addEventListener('DOMContentLoaded', () => {
  const pwField = document.getElementById('password');
  if (pwField) pwField.addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
  const unField = document.getElementById('username');
  if (unField) unField.addEventListener('keydown', e => { if (e.key === 'Enter') login(); });
});