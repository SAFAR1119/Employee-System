document.addEventListener('DOMContentLoaded', () => {
  const user = requireEmployee();

  // Set greeting & date
  document.getElementById('nav-username').textContent = user.name;
  document.getElementById('greeting').textContent =
    `Hello, ${user.name}! (${user.dept}) — ${formatDate(new Date())}`;
  document.getElementById('today-date').textContent = formatDate(new Date());

  loadAttendance(user);
  loadTasks(user);
});

// ===== ATTENDANCE =====
function markAttendance(status) {
  const user = getCurrentUser();
  const key = `hrm_att_${todayKey()}`;
  let att = JSON.parse(localStorage.getItem(key) || '{}');

  if (att[user.username]) {
    alert('Attendance already marked for today.');
    return;
  }

  att[user.username] = {
    name: user.name,
    dept: user.dept,
    status,
    time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  };
  localStorage.setItem(key, JSON.stringify(att));
  loadAttendance(user);
}

function loadAttendance(user) {
  const key = `hrm_att_${todayKey()}`;
  const att = JSON.parse(localStorage.getItem(key) || '{}');
  const record = att[user.username];

  const display = document.getElementById('attendance-status-display');
  const form = document.getElementById('attendance-form');

  if (record) {
    const cls = record.status === 'Present' ? 'att-present'
               : record.status === 'Late'    ? 'att-late' : 'att-absent';
    const icon = record.status === 'Present' ? '✅'
                : record.status === 'Late'    ? '⏰' : '❌';
    display.innerHTML = `${icon} You are marked <strong>${record.status}</strong> today at ${record.time}`;
    display.className = `attendance-display ${cls}`;
    display.classList.remove('hidden');
    form.classList.add('hidden');
  } else {
    display.classList.add('hidden');
    form.classList.remove('hidden');
  }
}

// ===== WORK TASKS =====
function addTask() {
  const user = getCurrentUser();
  const name = document.getElementById('task-name').value.trim();
  const desc = document.getElementById('task-desc').value.trim();
  const status = document.getElementById('task-status').value;

  if (!name) { alert('Please enter a task name.'); return; }

  const key = `hrm_tasks_${todayKey()}_${user.username}`;
  const tasks = JSON.parse(localStorage.getItem(key) || '[]');
  tasks.push({ id: Date.now(), name, desc, status });
  localStorage.setItem(key, JSON.stringify(tasks));

  document.getElementById('task-name').value = '';
  document.getElementById('task-desc').value = '';
  document.getElementById('task-status').value = 'Completed';

  loadTasks(user);
}

function loadTasks(user) {
  const key = `hrm_tasks_${todayKey()}_${user.username}`;
  const tasks = JSON.parse(localStorage.getItem(key) || '[]');
  const container = document.getElementById('task-list');

  if (!tasks.length) {
    container.innerHTML = '<p class="empty-msg">No tasks submitted yet.</p>';
    return;
  }

  container.innerHTML = tasks.map(t => {
    const badgeCls = t.status === 'Completed'   ? 'badge-completed'
                   : t.status === 'In Progress' ? 'badge-inprogress' : 'badge-pending';
    return `
      <div class="task-item">
        <div class="task-item-header">
          <span class="task-name">${escHtml(t.name)}</span>
          <span class="badge ${badgeCls}">${t.status}</span>
        </div>
        <p class="task-desc">${escHtml(t.desc) || '<em>No description</em>'}</p>
      </div>`;
  }).join('');
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}