// Small helper used by every page to talk to the backend
async function api(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch(API_URL + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

// Builds the navigation links used on every page
function buildNav(container) {
  const user = getUser();
  container.textContent = '';
  const wrap = document.createElement('div');
  wrap.className = 'links';

  function addLink(text, href) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    wrap.appendChild(a);
  }

  addLink('Feed', 'feed.html');
  addLink('Tips', 'tips.html');
  if (user) {
    addLink('Profile', 'profile.html');
    if (user.role === 'admin') addLink('Admin', 'admin.html');
    const hello = document.createElement('span');
    hello.textContent = 'Hi, ' + user.name;
    wrap.appendChild(hello);
    const btn = document.createElement('button');
    btn.textContent = 'Logout';
    btn.addEventListener('click', logout);
    wrap.appendChild(btn);
  } else {
    addLink('Login', 'index.html');
  }
  container.appendChild(wrap);
}

function formatDate(d) {
  return new Date(d).toLocaleString();
}
