// Only logged-in users can see this page
if (!localStorage.getItem('token')) {
  window.location.href = 'index.html';
}

buildNav(document.getElementById('nav-right'));
const msg = document.getElementById('msg');

function showMessage(text, type) {
  msg.textContent = text;
  msg.className = 'message ' + type;
}

function fillForm(u) {
  document.getElementById('p-email').value = u.email || '';
  document.getElementById('p-name').value = u.name || '';
  document.getElementById('p-city').value = u.city || '';
  document.getElementById('p-neighborhood').value = u.neighborhood || '';
  document.getElementById('p-backup').value = u.backup_setup || 'none';
}

async function loadProfile() {
  try {
    fillForm(await api('/users/me'));
  } catch (err) {
    logout(); // expired or invalid token
  }
}

document.getElementById('save-btn').addEventListener('click', async () => {
  try {
    const updated = await api('/users/me', {
      method: 'PUT',
      body: JSON.stringify({
        name: document.getElementById('p-name').value.trim(),
        city: document.getElementById('p-city').value.trim(),
        neighborhood: document.getElementById('p-neighborhood').value.trim(),
        backup_setup: document.getElementById('p-backup').value,
      }),
    });
    localStorage.setItem('user', JSON.stringify(updated));
    buildNav(document.getElementById('nav-right'));
    showMessage('Profile updated!', 'ok');
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

loadProfile();
