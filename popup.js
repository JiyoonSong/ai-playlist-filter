const $ = (id) => document.getElementById(id);
const D = { enabled: true, mode: 'badge', sensitivity: 'normal', blocked: [] };

const KO = /^ko/i.test(navigator.language || '');
const T = KO ? {
  title: 'AI 플레이리스트 필터', enabled: '사용', mode: 'AI 의심 영상 처리',
  mBadge: '배지만 표시', mDim: '흐리게 + 배지', mHide: '완전히 숨김',
  sens: '민감도', sNormal: '보통 (확실한 신호만)', sHigh: '높음 ("AI" 단어만 있어도)',
  blockedList: '내가 차단한 채널', remove: '해제',
  hint: '영상 위에 마우스를 올리면 나오는 버튼으로 채널을 표시/해제할 수 있어요.'
} : {
  title: 'AI Playlist Filter', enabled: 'Enabled', mode: 'When a video looks AI-made',
  mBadge: 'Show badge only', mDim: 'Dim + badge', mHide: 'Hide completely',
  sens: 'Sensitivity', sNormal: 'Normal (clear signals only)', sHigh: 'High (even the word "AI")',
  blockedList: 'Channels I blocked', remove: 'Remove',
  hint: 'Hover a video and use the button to mark or unmark its channel.'
};
document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = T[el.dataset.i18n]; });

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
    const b = document.createElement('button'); b.textContent = T.remove;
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
