const STATUS_LABELS = { on: 'Power On', outage: 'Outage', fluctuating: 'Low voltage' };
const user = getUser();

buildNav(document.getElementById('nav-right'));

if (user) {
  document.getElementById('post-card').classList.remove('hidden');
  if (user.neighborhood) document.getElementById('s-area').value = user.neighborhood;
} else {
  document.getElementById('login-hint').classList.remove('hidden');
}

// ----- Official advisories -----
async function loadAdvisories() {
  try {
    const items = await api('/advisories');
    if (!items.length) return;
    const box = document.getElementById('advisories');
    box.textContent = '';
    items.forEach((a) => {
      const div = document.createElement('div');
      div.className = 'advisory';
      const h = document.createElement('h3');
      h.textContent = a.title;
      const p = document.createElement('p');
      p.textContent = a.content;
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = 'Updated ' + formatDate(a.updated_at);
      div.append(h, p, meta);
      box.appendChild(div);
    });
    document.getElementById('advisories-card').classList.remove('hidden');
  } catch (err) {
    /* advisories are optional; ignore errors */
  }
}

// ----- Area summary -----
async function loadSummary() {
  const area = document.getElementById('s-area').value.trim();
  const box = document.getElementById('summary-result');
  box.textContent = '';
  if (!area) {
    box.textContent = 'Enter an area to see its summary.';
    return;
  }
  try {
    const s = await api('/reports/summary?area=' + encodeURIComponent(area));
    const line = document.createElement('div');
    line.className = 'summary-line';
    line.textContent = s.total === 0
      ? 'No reports for "' + s.area + '" in the last 24 hours.'
      : 'Last 24 hours in "' + s.area + '": ' + s.counts.outage + ' outage, ' +
        s.counts.fluctuating + ' low voltage, ' + s.counts.on + ' power on.';
    box.appendChild(line);

    if (s.latest.length) {
      const sub = document.createElement('div');
      sub.className = 'meta';
      sub.textContent = 'Most recent reports:';
      box.appendChild(sub);
      s.latest.forEach((r) => {
        const item = document.createElement('div');
        item.className = 'meta';
        item.textContent = '- ' + r.area + ': ' + (STATUS_LABELS[r.status] || r.status) +
          ' (' + formatDate(r.created_at) + ', ' + r.confirmations + ' confirmation(s))';
        box.appendChild(item);
      });
    }
  } catch (err) {
    box.textContent = 'Could not load summary: ' + err.message;
  }
}
document.getElementById('s-btn').addEventListener('click', loadSummary);
document.getElementById('s-area').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadSummary();
});

// ----- Reports feed -----
async function loadReports() {
  const params = new URLSearchParams();
  const q = document.getElementById('f-search').value.trim();
  const status = document.getElementById('f-status').value;
  const hours = document.getElementById('f-hours').value;
  if (q) params.set('q', q);
  if (status) params.set('status', status);
  if (hours) params.set('hours', hours);

  const list = document.getElementById('reports');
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
  const parts = ['By ' + r.reporter, formatDate(r.created_at), r.confirmations + ' confirmation(s)'];
  if (r.est_duration) parts.splice(1, 0, 'Est. ' + r.est_duration);
  if (r.is_verified) parts.push('Verified by admin');
  meta.textContent = parts.join(' | ');
  card.appendChild(meta);

  if (user) {
    const btn = document.createElement('button');
    btn.className = 'small ' + (r.confirmed_by_me ? '' : 'good');
    btn.textContent = r.confirmed_by_me ? 'Remove my confirmation' : 'Confirm this report';
    btn.addEventListener('click', async () => {
      try {
        await api('/reports/' + r.id + '/confirm', { method: r.confirmed_by_me ? 'DELETE' : 'POST' });
        loadReports();
      } catch (err) {
        alert(err.message);
      }
    });
    card.appendChild(btn);
  }
  return card;
}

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

loadAdvisories();
loadReports();
if (user && user.neighborhood) loadSummary();
