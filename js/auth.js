const loginBox = document.getElementById('login-box');
const registerBox = document.getElementById('register-box');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const msg = document.getElementById('msg');

function showMessage(text, type) {
  msg.textContent = text;
  msg.className = 'message ' + type;
}

tabLogin.addEventListener('click', () => {
  loginBox.classList.remove('hidden');
  registerBox.classList.add('hidden');
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  msg.className = 'message';
});

tabRegister.addEventListener('click', () => {
  registerBox.classList.remove('hidden');
  loginBox.classList.add('hidden');
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  msg.className = 'message';
});

function saveSession(data) {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify(data.user));
  window.location.href = 'feed.html';
}

document.getElementById('login-btn').addEventListener('click', async () => {
  try {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('login-email').value.trim(),
        password: document.getElementById('login-password').value,
      }),
    });
    saveSession(data);
  } catch (err) {
    showMessage(err.message, 'error');
  }
});

document.getElementById('register-btn').addEventListener('click', async () => {
  try {
    const data = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('reg-name').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        password: document.getElementById('reg-password').value,
        city: document.getElementById('reg-city').value.trim(),
        neighborhood: document.getElementById('reg-neighborhood').value.trim(),
        backup_setup: document.getElementById('reg-backup').value,
      }),
    });
    saveSession(data);
  } catch (err) {
    showMessage(err.message, 'error');
  }
});
