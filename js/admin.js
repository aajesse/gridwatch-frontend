const user = getUser();
// Only admins may see this page (the backend also enforces this)
if (!user || user.role !== 'admin') {
  window.location.href = 'feed.html';
}
buildNav(document.getElementById('nav-right'));

const STATUS_LABELS = { on: 'Power On', outage: 'Outage', fluctuating: 'Low voltage' };
let editingId = null;

function aMessage(text, type) {
  const m = document.getElementById('a-msg');
  m.textContent = text;
  m.className = 'message ' + type;
}

// ----- Stats -----
async function loadStats() {
  try {
    const s = await api('/admin/stats');
    document.getElementById('st-reports').textContent = s.total_reports;
    document.getElementById('st-areas').textContent = s.active_outage_areas;
    document.getElementById('st-users').textContent = s.registered_users;
  } catch (err) {
    aMessage(err.message, 'error');
  }
}

// ----- Reports moderation -----
async function loadReports() {
  const body = document.getElementById('report-rows');
  try {
    const reports = await api('/reports');
    body.textContent = '';
    reports.forEach((r) => {
      const tr = document.createElement('tr');
      const cells = [
        r.area,
        STATUS_LABELS[r.status] || r.status,
        r.notes || '',
        r.reporter,
        formatDate(r.created_at) + (r.is_verified ? ' (verified)' : ''),
      ];
      cells.forEach((text) => {
        const td = document.createElement('td');
        td.textContent = text;
        tr.appendChild(td);
      });

      const actions = document.createElement('td');
      const verifyBtn = document.createElement('button');
      verifyBtn.className = 'small good';
      verifyBtn.textContent = r.is_verified ? 'Unverify' : 'Verify';
      verifyBtn.addEventListener('click', async () => {
        await api('/admin/reports/' + r.id + '/verify', {
          method: 'PUT',
          body: JSON.stringify({ verified: !r.is_verified }),
        });
        loadReports();
      });
      const delBtn = document.createElement('button');
      delBtn.className = 'small danger';
      delBtn.textContent = 'Remove';
      delBtn.addEventListener('click', async () => {
        if (!confirm('Remove this report?')) return;
        await api('/admin/reports/' + r.id, { method: 'DELETE' });
        loadReports();
        loadStats();
      });
      actions.append(verifyBtn, delBtn);
      tr.appendChild(actions);
      body.appendChild(tr);
    });
  } catch (err) {
    body.textContent = 'Could not load reports: ' + err.message;
  }
}

// ----- Advisories -----
async function loadAdvisories() {
  const box = document.getElementById('advisory-list');
  try {
    const items = await api('/advisories');
    box.textContent = '';
    if (!items.length) box.textContent = 'No advisories yet.';
    items.forEach((a) => {
      const div = document.createElement('div');
      div.className = 'advisory';
      const h = document.createElement('h3');
      h.textContent = a.title;
      const p = document.createElement('p');
      p.textContent = a.content;
      const edit = document.createElement('button');
      edit.className = 'small';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => {
        editingId = a.id;
        document.getElementById('a-title').value = a.title;
        document.getElementById('a-content').value = a.content;
        document.getElementById('a-save').textContent = 'Save changes';
        document.getElementById('a-cancel').classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      const del = document.createElement('button');
      del.className = 'small danger';
      del.textContent = 'Delete';
      del.addEventListener('click', async () => {
        if (!confirm('Delete this advisory?')) return;
        await api('/advisories/' + a.id, { method: 'DELETE' });
        loadAdvisories();
      });
      div.append(h, p, edit, del);
      box.appendChild(div);
    });
  } catch (err) {
    box.textContent = 'Could not load advisories: ' + err.message;
  }
}

function resetForm() {
  editingId = null;
  document.getElementById('a-title').value = '';
  document.getElementById('a-content').value = '';
  document.getElementById('a-save').textContent = 'Publish advisory';
  document.getElementById('a-cancel').classList.add('hidden');
}

document.getElementById('a-cancel').addEventListener('click', resetForm);

document.getElementById('a-save').addEventListener('click', async () => {
  const title = document.getElementById('a-title').value.trim();
  const content = document.getElementById('a-content').value.trim();
  try {
    if (editingId) {
      await api('/advisories/' + editingId, { method: 'PUT', body: JSON.stringify({ title, content }) });
      aMessage('Advisory updated.', 'ok');
    } else {
      await api('/advisories', { method: 'POST', body: JSON.stringify({ title, content }) });
      aMessage('Advisory published.', 'ok');
    }
    resetForm();
    loadAdvisories();
  } catch (err) {
    aMessage(err.message, 'error');
  }
});

loadStats();
loadReports();
loadAdvisories();
