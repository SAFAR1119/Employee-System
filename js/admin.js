document.addEventListener('DOMContentLoaded', () => {
  requireAdmin();
  document.getElementById('admin-date').textContent = formatDate(new Date());
  loadAdminDashboard();
});

function loadAdminDashboard() {
  const employees = getEmployees();
  const attKey = `hrm_att_${todayKey()}`;
  const attData = JSON.parse(localStorage.getItem(attKey) || '{}');

  // ===== Counts =====
  let present = 0, late = 0, absent = 0;
  employees.forEach(emp => {
    const rec = attData[emp.username];
    if (rec) {
      if (rec.status === 'Present') present++;
      else if (rec.status === 'Late') late++;
      else if (rec.status === 'Absent') absent++;
    }
  });

  document.getElementById('count-present').textContent = present;
  document.getElementById('count-late').textContent    = late;
  document.getElementById('count-absent').textContent  = absent;
  document.getElementById('count-total').textContent   = employees.length;

  // ===== Attendance Table =====
  const attBody = document.getElementById('attendance-table-body');
  const attRows = Object.entries(attData);
  if (!attRows.length) {
    attBody.innerHTML = '<tr><td colspan="3" class="empty-msg">No attendance records yet.</td></tr>';
  } else {
    attBody.innerHTML = attRows.map(([, rec]) => {
      const cls = rec.status === 'Present' ? '#28a745' : rec.status === 'Late' ? '#f0a500' : '#dc3545';
      return `<tr>
        <td>${escHtml(rec.name)} <span style="color:#888;font-size:12px">(${escHtml(rec.dept)})</span></td>
        <td><span style="color:${cls};font-weight:700">${rec.status}</span></td>
        <td>${rec.time}</td>
      </tr>`;
    }).join('');
  }

  // ===== Work Logs Table =====
  const logBody = document.getElementById('worklogs-table-body');
  let allLogs = [];
  employees.forEach(emp => {
    const key = `hrm_tasks_${todayKey()}_${emp.username}`;
    const tasks = JSON.parse(localStorage.getItem(key) || '[]');
    tasks.forEach(t => allLogs.push({ empName: emp.name, ...t }));
  });

  if (!allLogs.length) {
    logBody.innerHTML = '<tr><td colspan="4" class="empty-msg">No work logs submitted yet.</td></tr>';
  } else {
    logBody.innerHTML = allLogs.map(t => {
      const badgeCls = t.status === 'Completed'   ? 'badge-completed'
                     : t.status === 'In Progress' ? 'badge-inprogress' : 'badge-pending';
      return `<tr>
        <td>${escHtml(t.empName)}</td>
        <td>${escHtml(t.name)}</td>
        <td>${escHtml(t.desc) || '—'}</td>
        <td><span class="badge ${badgeCls}">${t.status}</span></td>
      </tr>`;
    }).join('');
  }

  // ===== Employee Overview Table =====
  const empBody = document.getElementById('employee-table-body');
  empBody.innerHTML = employees.map(emp => {
    const rec = attData[emp.username];
    const statusHtml = rec
      ? `<span style="color:${rec.status==='Present'?'#28a745':rec.status==='Late'?'#f0a500':'#dc3545'};font-weight:700">${rec.status}</span>`
      : '<span style="color:#aaa">Not Marked</span>';
    return `<tr>
      <td><code>${escHtml(emp.username)}</code></td>
      <td>${escHtml(emp.name)}</td>
      <td>${escHtml(emp.dept)}</td>
      <td>${statusHtml}</td>
    </tr>`;
  }).join('');
}

function escHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}