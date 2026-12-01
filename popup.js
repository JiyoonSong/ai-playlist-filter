const $ = (id) => document.getElementById(id);
const D = { enabled: true, mode: 'badge', sensitivity: 'normal', blocked: [] };

async function render() {
  const s = { ...D, ...(await chrome.storage.local.get(Object.keys(D))) };
  $('enabled').checked = s.enabled;
  $('mode').value = s.mode;
  $('sensitivity').value = s.sensitivity;
  $('count').textContent = `(${s.blocked.length})`;
  const ul = $('blocked'); ul.textContent = '';
  s.blocked.forEach((k) => {
    const li = document.createElement('li');
    const name = document.createElement('span'); name.textContent = k;
    const b = document.createElement('button'); b.textContent = '해제';
    b.onclick = async () => {
      await chrome.storage.local.set({ blocked: s.blocked.filter(x => x !== k) });
      render();
    };
    li.append(name, b); ul.appendChild(li);
  });
}
$('enabled').onchange = (e) => chrome.storage.local.set({ enabled: e.target.checked });
$('mode').onchange = (e) => chrome.storage.local.set({ mode: e.target.value });
$('sensitivity').onchange = (e) => chrome.storage.local.set({ sensitivity: e.target.value });
render();
