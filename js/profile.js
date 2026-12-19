// Only logged-in users can see this page
if (!localStorage.getItem('token')) {
  window.location.href = 'index.html';
}

const msg = document.getElementById('msg');

function showMessage(text, type) {
  msg.textContent = text;
  msg.className = 'message ' + type;
}

// ----- Navigation -----
const navRight = document.getElementById('nav-right');
const feedLink = document.createElement('a');
feedLink.href = 'feed.html';
feedLink.textContent = 'Feed';
const logoutBtn = document.createElement('button');
logoutBtn.textContent = 'Logout';
logoutBtn.addEventListener('click', logout);
navRight.append(feedLink, logoutBtn);

// ----- Fill the form with the user's current details -----
function fillForm(u) {
  document.getElementById('p-email').value = u.email || '';
  document.getElementById('p-name').value = u.name || '';
  document.getElementById('p-city').value = u.city || '';
  document.getElementById('p-neighborhood').value = u.neighborhood || '';
  document.getElementById('p-backup').value = u.backup_setup || 'none';
}

async function loadProfile() {
  try {
    const u = await api('/users/me');
    fillForm(u);
  } catch (err) {
    // Expired or invalid token: send them back to login
    logout();
  }
}

// ----- Save changes -----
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
    // Keep the saved copy in the browser up to date (used for "Hi, name")
    localStorage.setItem('user', JSON.stringify(updated));
    showMessage('Profile updated!', 'ok');
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

loadProfile();
