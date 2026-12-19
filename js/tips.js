const user = getUser();
buildNav(document.getElementById('nav-right'));

if (!user) {
  // Bookmarks need an account
  document.getElementById('t-bookmarked').parentElement.classList.add('hidden');
}

async function loadTips() {
  const params = new URLSearchParams();
  const q = document.getElementById('t-search').value.trim();
  const category = document.getElementById('t-category').value;
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  if (user && document.getElementById('t-bookmarked').checked) params.set('bookmarked', 'true');

  const list = document.getElementById('tips');
  try {
    const tips = await api('/tips?' + params.toString());
    list.textContent = '';
    if (!tips.length) {
      list.textContent = 'No tips found.';
      return;
    }
    tips.forEach((t) => list.appendChild(buildTip(t)));
  } catch (err) {
    list.textContent = 'Could not load tips: ' + err.message;
  }
}

function buildTip(t) {
  const card = document.createElement('div');
  card.className = 'card';

  const h = document.createElement('h3');
  h.textContent = t.title;
  const p = document.createElement('p');
  p.textContent = t.content;
  const tag = document.createElement('span');
  tag.className = 'tag';
  tag.textContent = t.category.replace('-', ' ');
  card.append(h, p, tag);

  if (user) {
    const btn = document.createElement('button');
    btn.className = 'small';
    btn.textContent = t.is_bookmarked ? 'Remove bookmark' : 'Bookmark';
    btn.style.marginLeft = '10px';
    btn.addEventListener('click', async () => {
      try {
        await api('/tips/' + t.id + '/bookmark', { method: t.is_bookmarked ? 'DELETE' : 'POST' });
        loadTips();
      } catch (err) {
        alert(err.message);
      }
    });
    card.appendChild(btn);
  }
  return card;
}

document.getElementById('t-search').addEventListener('input', loadTips);
document.getElementById('t-category').addEventListener('change', loadTips);
document.getElementById('t-bookmarked').addEventListener('change', loadTips);
loadTips();
