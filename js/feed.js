const STATUS_LABELS = { on: 'Power On', outage: 'Outage', fluctuating: 'Fluctuating' };
const user = getUser();

// ----- Navigation + show/hide the post form -----
const navRight = document.getElementById('nav-right');
if (user) {
  const hello = document.createElement('span');
  hello.textContent = 'Hi, ' + user.name;
  const profileLink = document.createElement('a');
  profileLink.href = 'profile.html';
  profileLink.textContent = 'Profile';
  const btn = document.createElement('button');
  btn.textContent = 'Logout';
  btn.addEventListener('click', logout);
  navRight.append(hello, profileLink, btn);
  document.getElementById('post-card').classList.remove('hidden');
} else {
  const link = document.createElement('a');
  link.href = 'index.html';
  link.textContent = 'Login';
  navRight.append(link);
  document.getElementById('login-hint').classList.remove('hidden');
}

// ----- Load and display reports -----
async function loadReports() {
  const params = new URLSearchParams();
  const q = document.getElementById('f-search').value.trim();
  const status = document.getElementById('f-status').value;
  const hours = document.getElementById('f-hours').value;
  if (q) params.set('q', q);
  if (status) params.set('status', status);
  if (hours) params.set('hours', hours);

  const list = document.getElementById('reports');
  list.textContent = 'Loading...';

  try {
    const reports = await api('/reports?' + params.toString());
    list.textContent = '';
    if (reports.length === 0) {
      list.textContent = 'No reports found.';
      return;
    }
    reports.forEach((r) => list.appendChild(buildCard(r)));
  } catch (err) {
    list.textContent = 'Could not load reports: ' + err.message;
  }
}

function buildCard(r) {
  const card = document.createElement('div');
  card.className = 'card';

  const top = document.createElement('div');
  top.className = 'report-top';
  const area = document.createElement('h3');
  area.textContent = r.area;
  const badge = document.createElement('span');
  badge.className = 'badge ' + r.status;
  badge.textContent = STATUS_LABELS[r.status] || r.status;
  top.append(area, badge);
  card.appendChild(top);

  if (r.notes) {
    const notes = document.createElement('p');
    notes.textContent = r.notes;
    card.appendChild(notes);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  const parts = [
    'By ' + r.reporter,
    new Date(r.created_at).toLocaleString(),
    r.confirmations + ' confirmation(s)',
  ];
  if (r.est_duration) parts.splice(1, 0, 'Est. ' + r.est_duration);
  if (r.is_verified) parts.push('Verified');
  meta.textContent = parts.join(' | ');
  card.appendChild(meta);

  return card;
}

// ----- Filters -----
['f-search', 'f-status', 'f-hours'].forEach((id) => {
  document.getElementById(id).addEventListener(id === 'f-search' ? 'input' : 'change', loadReports);
});

// ----- Post a report -----
document.getElementById('post-btn').addEventListener('click', async () => {
  const msg = document.getElementById('post-msg');
  try {
    await api('/reports', {
      method: 'POST',
      body: JSON.stringify({
        area: document.getElementById('r-area').value.trim(),
        status: document.getElementById('r-status').value,
        est_duration: document.getElementById('r-duration').value.trim(),
        notes: document.getElementById('r-notes').value.trim(),
      }),
    });
    msg.textContent = 'Report posted!';
    msg.className = 'message ok';
    ['r-area', 'r-duration', 'r-notes'].forEach((id) => (document.getElementById(id).value = ''));
    loadReports();
  } catch (err) {
    msg.textContent = err.message;
    msg.className = 'message error';
  }
});

loadReports();
