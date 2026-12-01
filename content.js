(() => {
  const DEFAULTS = { enabled: true, mode: 'dim', sensitivity: 'normal', scanLists: true, blocked: [], allowed: [] };
  let settings = { ...DEFAULTS };
  let version = 0;

  // 화면 문구: 브라우저 언어가 한국어면 한국어, 아니면 영어
  const KO = /^ko/i.test(navigator.language || document.documentElement.lang || '');
  const L = KO
    ? {
        suspect: 'AI 의심', blocked: 'AI 차단 채널', notAi: 'AI 아님', markAi: 'AI 채널로 표시',
        rBlocked: '내가 차단 목록에 넣은 채널', rHuman: 'AI 미사용 표기 있음',
        rChanMany: (n) => `이 채널의 영상 ${n}개에서 AI 사용 표기`, rChanOne: '이 채널의 다른 영상에서 AI 사용 표기',
        rTitleStrong: '제목에 AI 제작 표기', rTitleWeak: '제목에 "AI" 단어',
        rChanNameStrong: '채널명에 AI 제작 표기', rChanNameWeak: '채널명에 "AI" 단어',
        rDescStrong: '설명란에 AI 제작 표기', rSynth: '유튜브 "합성 콘텐츠" 표시',
        rLicense: '유료 상업 라이선스 언급 (AI 음악 도구에서 흔함)', rNotMusic: '음악 영상이 아님',
        rList: (n) => `공개 AI 아티스트 목록에 있음: ${n}`, rOfficial: '공식 영상 (VEVO / Official Video)',
        rComments: (n) => `댓글 ${n}건에서 AI 언급`, rDescMention: '설명란에서 AI 언급',
        banner: '⚠ AI로 만든 영상으로 의심됩니다', evDesc: '설명', evComment: '댓글'
      }
    : {
        suspect: 'Possible AI', blocked: 'Blocked AI channel', notAi: 'Not AI', markAi: 'Mark as AI channel',
        rBlocked: 'Channel on your block list', rHuman: 'Declares no AI use',
        rChanMany: (n) => `AI use noted in ${n} videos of this channel`, rChanOne: 'AI use noted in another video of this channel',
        rTitleStrong: 'Title says AI-made', rTitleWeak: 'Title contains "AI"',
        rChanNameStrong: 'Channel name says AI', rChanNameWeak: 'Channel name contains "AI"',
        rDescStrong: 'Description says AI-made', rSynth: 'YouTube "synthetic content" label',
        rLicense: 'Mentions a paid commercial music licence (common with AI music tools)', rNotMusic: 'Not a music video',
        rList: (n) => `Listed in the public AI-artist database: ${n}`, rOfficial: 'Official video (VEVO / Official Video)',
        rComments: (n) => `AI mentioned in ${n} comment${n > 1 ? 's' : ''}`, rDescMention: 'AI mentioned in description',
        banner: '⚠ This video looks AI-made', evDesc: 'Description', evComment: 'Comment'
      };

  // ---- 감지 규칙 -------------------------------------------------------
  const STRONG = new RegExp([
    // AI 음악·이미지·영상 생성 앱/모델 이름
    '\\bsuno(?![a-z])', '\\budio\\b', '\\bmureka', '\\briffusion', 'producer\\.ai', '\\bfuzz\\s*ai', '\\bsoundraw', '\\baiva\\b', '\\bboomy\\b',
    '\\bbeatoven', '\\bmubert', '\\bloudly\\b', '\\bsoundful\\b', 'stable[\\s\\-]*audio', 'musicgen', 'musiclm', '\\blyria\\b', 'musicfx',
    'elevenlabs', 'eleven\\s*labs', '\\bmusicfy', '\\bwondera', '\\btuney\\b', '\\becrett', '\\bamper\\s*music', 'openai\\s*jukebox',
    'midjourney', 'dall[\\s\\-]*e\\b', 'stable[\\s\\-]*diffusion', 'leonardo[\\s.]*ai', '\\bsora\\b', '\\bkling\\b', '\\bveo\\s*[23]?\\b',
    'runway\\s*(ml|gen)', 'chat\\s*gpt', '\\bgpt[\\s\\-]*[345o]', '\\bcopilot\\b.{0,10}\\bai\\b', 'nano\\s*banana', 'higgsfield',
    '수노', '유디오', '뮤레카', '무레카', '미드저니', '챗\\s*gpt', '지피티', '에이바\\s*ai', '일레븐랩스',
    // AI 자체를 언급
    'ai[\\s\\-_]*(generated|music|song|songs|cover|covers|made|created|playlist|vocal|vocals|voice|singer|artist|lyrics|beat|image|images|art|video|animation|composed|produced|assisted|powered|tool|tools|enhanced|edited|remaster\\w*|upscal\\w*)',
    '(generated|made|created|composed|produced|written|helped|assisted|powered|enhanced|edited|designed|animated|arranged|mastered|sung|voiced|done|built|crafted|curated)\\s+(by|with|using|via|through|from|thanks\\s+to|help\\s+of)\\s+(an?\\s+|the\\s+|some\\s+)?(ai|a\\.i\\.|artificial\\s+intelligence|machine\\s+learning|neural)',
    '(help|helped|helping|assist|assisted|aid|aided)\\s+(of|from|by)\\s+(an?\\s+)?(ai|artificial)', 'ai\\s+(helped|assisted|generated|created|made|composed|produced|wrote)',
    '(used|using|uses|use|with|via|utiliz\\w+|leverag\\w+|employ\\w+)\\s+(an?\\s+|the\\s+|some\\s+)?(ai|artificial\\s+intelligence)\\b',
    'artificial\\s+intelligence', 'generative\\s+ai', '生成\\s*ai', 'inspired\\s+by\\s+ai', 'a\\.i\\.\\s*(generated|music|made)', 'text[\\s\\-]*to[\\s\\-]*(music|speech|image|video)', 'voice\\s+clon\\w+', 'synthetic\\s+(voice|vocals|media|music)',
    // 한국어 표현
    '인공지능', '생성형', '생성\\s*ai', 'ai\\s*(음악|노래|커버|플레이리스트|플리|작곡|가수|보컬|목소리|음원|이미지|그림|영상|작품|아티스트|뮤직)',
    '(음악|노래|커버|플레이리스트|플리|작곡|곡|이미지|그림|영상|사진).{0,6}ai\\b',
    'ai\\s*(로|를|으로|와|의)\\s*(만|제작|생성|작곡|작업|작성|편집|보정|활용|사용|이용|도움|힘)',
    'ai\\s*(사용|활용|이용|제작|생성|작곡|작업|작성|편집|보정|도움|기반|도구|툴|프로그램|서비스|앱)', 'ai\\s*(가|이)\\s*(만|부르|작곡|썼|생성)',
    'ai\\s*같', 'ai\\s*맞', '(생성|제작|작곡|작업|편집|도움)[^.\\n]{0,8}ai\\b'
  ].join('|'), 'i');

  // "AI 안 썼음" 선언 — 있으면 AI 의심에서 제외
  const NEG = new RegExp([
    '\\b(no|not|non|without|zero|never|anti)[\\s\\-_]*(ai|suno|udio)\\b',
    'ai[\\s\\-_]*free', 'free\\s+of\\s+ai', '100%\\s*human',
    '(not|isn.t|wasn.t)\\s+(made|generated|created|composed)\\s+(by|with|using)\\s+ai',
    '(sick|tired|fed\\s+up|done|over|escape|away)\\s+(of|with|from)\\s+(the\\s+)?(ai|suno|udio)\\b', 'anti[\\s\\-]*ai',
    'ai[^.\\n]{0,12}(싫|지겹|지겨|질린|지긋|말고|대신)', '(싫|지겨|지겹|질린|지긋)[^.\\n]{0,12}ai\\b',
    '(banned?|forbidden|prohibited|against|reject(ed)?|stop|bye)[^.\\n]{0,25}\\bai\\b',
    '\\bai\\b[^.\\n]{0,40}(banned?|forbidden|prohibited|not\\s+allowed|isn.t\\s+allowed|never|rejected|not\\s+welcome)',
    'ai[^.\\n]{0,20}(금지|불가|반대|거부|사절|배제|제외|퇴출|없는|없이|안\\s*나옵|안\\s*씁|안\\s*써)',
    '(금지|반대|거부|사절|배제|제외|퇴출)[^.\\n]{0,15}ai\\b',
    '#\\s*no[\\s\\-_]*ai\\w*', '#\\s*(human[\\s\\-_]*made|ai[\\s\\-_]*free|noai)\\w*',
    '노[\\s\\-_]*ai','ai\\s*(없|미사용|안\\s*썼|안\\s*씀|사용\\s*안|사용하지|아님|아닙니다|아니에요)',
    'ai[^.\\n]{0,6}(사용|활용|이용|제작|생성|작곡)\\s*(하지|안|않|없|X\\b)'
  ].join('|'), 'i');
  // "직접 작곡" 같은 약한 선언: 같은 글에 AI 사용 표현이 없을 때만 "AI 아님"으로 인정
  // (예: "직접 작곡 + 편곡 + AI를 이용해서 제작"은 AI 사용으로 본다)
  const NEG_HARD = NEG;
  const NEG_SOFT = new RegExp([
    'human[\\s\\-]*(made|created|composed|played|sung|written)', '사람이\\s*(직접\\s*)?(만든|작곡|연주|부른|녹음)',
    '직접\\s*(만든|작곡|연주|녹음|부른)'
  ].join('|'), 'i');
  const NEG_ALL = { test: (t) => NEG_HARD.test(t) || (NEG_SOFT.test(t) && !STRONG.test(t)) };

  // 텍스트에서 AI 언급 문장 조각을 뽑는다
  const STRONG_G = new RegExp(STRONG.source, 'gi');
  function snippets(text, max = 4) {
    const out = []; if (!text) return out;
    STRONG_G.lastIndex = 0;
    let m;
    while ((m = STRONG_G.exec(text)) && out.length < max) {
      const s = Math.max(0, m.index - 25), e = Math.min(text.length, m.index + m[0].length + 35);
      const ctx = text.slice(s, e).replace(/\s+/g, ' ').trim();
      if (NEG_ALL.test(ctx)) continue; // "no AI" 같은 부정 문장은 제외
      out.push(ctx);
      if (m[0].length === 0) STRONG_G.lastIndex++;
    }
    return out;
  }
  const WEAK = /(^|[^a-z0-9])ai([^a-z0-9]|$)/i;
  // 유튜브 자체가 붙이는 "AI 요약" 문구 — 업로더의 AI 사용과 무관하므로 검사 전에 제거
  const YT_AI = /AI\s*생성\s*동영상\s*요약|AI는\s*실수를\s*할\s*수\s*있으니[^\n]*|AI[\s\-]*generated\s+video\s+summary|AI\s+can\s+make\s+mistakes[^\n]*|Ask\s+Gemini|Gemini\s*에게\s*물어보기/gi;
  const scrub = (t) => (t || '').replace(YT_AI, ' ');
  // 직접 "AI"라고 쓰지 않아도 AI 음악 도구(Suno/Udio 유료 플랜)에서 흔한 표현
  const IMPLICIT = /paid\s+(commercial\s+)?licen[cs]e|(music|songs?|tracks?)[^.\n]{0,40}commercial\s+licen[cs]e|commercial\s+licen[cs]e[^.\n]{0,40}(music|songs?|tracks?)|유료\s*(구독|플랜|라이선스|라이센스)/i;
  // 음악 영상인지 판단: 음악 단서가 전혀 없으면 AI 판정 대상에서 제외 (예: "AI 개발자" 강연)
  const MUSIC = /playlist|플레이리스트|플리|\bmusic\b|음악|노래|\bsongs?\b|\bmix\b|lo-?fi|로파이|\bbgm\b|\bost\b|\bjazz\b|재즈|\bbeats?\b|chill|\balbum\b|앨범|instrumental|연주곡|track\s*list|트랙\s*리스트|작곡|\bvocals?\b|보컬|\bremix\b|\bpop\b|발라드|hip[\s\-]?hop|힙합|\bedm\b|클래식|classical|\bpiano\b|피아노|k-?pop|city\s*pop|\bsoundtrack\b|\bsinger\b|가수|\bradio\b|\bconcert\b|콘서트|\bvinyl\b|\bgenre\b/i;
  // AI 음악을 가리키는 표현(그 자체로 음악 맥락)
  const MUSIC_AI = /suno|\budio\b|mureka|riffusion|soundraw|\baiva\b|\bboomy\b|beatoven|mubert|\bloudly\b|soundful|stable[\s\-]*audio|musicgen|musiclm|\blyria\b|musicfx|musicfy|wondera|text[\s\-]*to[\s\-]*music|ai[\s\-_]*(music|songs?|cover|vocals?|voice|singer|artist|lyrics|beat|음악|노래|커버|플리|작곡|가수|보컬|음원)|(음악|노래|작곡|플리).{0,6}ai\b/i;
  // 음악이 아니라 AI "주제"를 다루는 영상 (AI 시대, AI 개발자, AI 뉴스, 강의 등)
  const TOPIC = /ai\s*(시대|개발자|엔지니어|강의|강좌|뉴스|코딩|트렌드|에이전트|활용법|사용법|입문|스타트업|투자|전망|규제|윤리|교육|인재|서비스|기획|혁명|거품)|(인공지능|생성형)\s*(시대|개발|강의|뉴스|활용|교육)|\bai\s+(era|age|developers?|engineers?|news|tutorials?|agents?|coding|startups?|trends?|course|ethics|regulation|bubble|revolution)\b|machine\s+learning|\bllms?\b|prompt\s+engineering|chat\s*gpt\s*(tutorial|사용법|활용)|바이브\s*코딩|vibe\s*coding/i;
  const PLAYLIST_WORD = /playlist|플레이리스트|플리|\bmix\b|\bbgm\b/i;
  // 공식 영상: VEVO 채널, 유튜브 자동 생성 "아티스트 - Topic" 채널, 제목의 "Official Video / 공식 MV" 표기
  const OFFICIAL_CHANNEL = /vevo\s*$|\s-\sTopic\s*$/i;
  const OFFICIAL_TITLE = /\bofficial\s*(music\s*)?(video|mv|m\/v|audio|lyric\s*video|visualizer|clip|performance\s*video)\b|[\(\[]\s*official\s*[\)\]]|공식\s*(뮤직\s*비디오|mv|m\/v|영상)/i;
  // 유튜브가 업로더 신고를 바탕으로 붙이는 라벨 (한국어 "AI로 제작", 영어 "Made with AI" 등)
  const SYNTH_LABEL = /altered or synthetic|synthetic content|변경되었거나 합성된|합성 콘텐츠|AI로 생성|AI로 제작|Made with AI|AI[\s\-]*generated content/i;

  // ---- 공개 AI 아티스트 목록 (Soul Over AI, CC BY 4.0 — ai-artists.js) ----------
  const AIDB = { yt: new Map(), sp: new Map(), ap: new Map() };
  for (const [name, yt, sp, ap] of ((self.AIPF_DATA || {}).rows || [])) {
    if (yt) AIDB.yt.set(yt, name);
    if (sp) AIDB.sp.set(sp, name);
    if (ap) AIDB.ap.set(ap, name);
  }
  // 유튜브 채널 ID, 또는 설명란의 Spotify/Apple Music 아티스트 링크로 목록과 대조
  function listMatch(channelId, text) {
    if (channelId && AIDB.yt.has(channelId)) return AIDB.yt.get(channelId);
    for (const m of (text || '').matchAll(/open\.spotify\.com\/(?:intl-[a-z]+\/)?artist\/([A-Za-z0-9]{22})/g)) if (AIDB.sp.has(m[1])) return AIDB.sp.get(m[1]);
    for (const m of (text || '').matchAll(/music\.apple\.com\/[a-z]{2}\/artist\/(?:[^\/\s]+\/)?(\d+)/g)) if (AIDB.ap.has(m[1])) return AIDB.ap.get(m[1]);
    return null;
  }

  function evaluate(title, channel, channelKey, description, vid) {
    const reasons = [];
    let score = 0;
    if (settings.allowed.includes(channelKey)) return { score: 0, reasons, blocked: false, allowed: true };
    if (settings.blocked.includes(channelKey)) {
      return { score: 99, reasons: [L.rBlocked], blocked: true };
    }
    // 공개 목록에 있는 아티스트는 "No AI" 문구보다 우선한다 (사용자의 "AI 아님" 표시는 위에서 이미 우선 적용됨)
    const idFromKey = ((channelKey || '').match(/^\/channel\/(UC[\w-]{22})$/) || [])[1];
    const known = vid && chanCache.get(vid);
    const hit = listMatch((known && known.id) || idFromKey, (vid && descCache.get(vid)) || description);
    if (hit) return { score: 5, reasons: [L.rList(hit)], blocked: false, listed: true };
    // 공식 영상(VEVO, Official Video 등)은 제외. 단, 유튜브가 직접 붙인 AI 라벨이 있으면 예외
    if ((OFFICIAL_CHANNEL.test(channel || '') || OFFICIAL_TITLE.test(title || '')) && !SYNTH_LABEL.test(description || '')) {
      return { score: 0, reasons: [L.rOfficial], blocked: false, allowed: true };
    }
    if (NEG_ALL.test(title) || NEG_ALL.test(channel) || (description && NEG_ALL.test(description))) {
      return { score: 0, reasons: [L.rHuman], blocked: false, allowed: true };
    }
    // 음악과 무관한 영상(AI 시대/AI 개발자 등)은 판정하지 않는다
    const all = `${title} ${channel} ${description || ''}`;
    const musical = MUSIC.test(all) || MUSIC_AI.test(all) || OFFICIAL_TITLE.test(title);
    const offTopic = TOPIC.test(title) && !MUSIC_AI.test(title) && !PLAYLIST_WORD.test(title);
    if (!musical || offTopic) return { score: 0, reasons: [L.rNotMusic], blocked: false, allowed: true };
    const cs = chanStats(channelKey);
    if (cs.ai >= 2) { score += 3; reasons.push(L.rChanMany(cs.ai)); }
    else if (cs.ai === 1) { score += 1; reasons.push(L.rChanOne); }
    if (STRONG.test(title)) { score += 3; reasons.push(L.rTitleStrong); }
    else if (WEAK.test(title)) { score += 1; reasons.push(L.rTitleWeak); }
    if (STRONG.test(channel)) { score += 3; reasons.push(L.rChanNameStrong); }
    else if (WEAK.test(channel)) { score += 1; reasons.push(L.rChanNameWeak); }
    if (description) {
      if (STRONG.test(description)) { score += 3; reasons.push(L.rDescStrong); }
      if (SYNTH_LABEL.test(description)) { score += 3; reasons.push(L.rSynth); }
      if (IMPLICIT.test(description)) { score += 2; reasons.push(L.rLicense); }
    }
    return { score, reasons, blocked: false };
  }

  function isFlagged(r) {
    if (r.allowed) return false;
    return r.score >= (settings.sensitivity === 'high' ? 1 : 2);
  }

  // ---- 설정 ---------------------------------------------------------------
  function save(patch) { return chrome.storage.local.set(patch); }
  function toggleChannel(key, flagged) {
    const blocked = new Set(settings.blocked);
    const allowed = new Set(settings.allowed);
    if (flagged) { blocked.delete(key); allowed.add(key); }
    else { allowed.delete(key); blocked.add(key); }
    save({ blocked: [...blocked], allowed: [...allowed] });
  }

  // ---- 카드(목록) 처리 ------------------------------------------------
  const CARD_SEL = [
    'ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-compact-video-renderer',
    'ytd-grid-video-renderer', 'ytd-playlist-renderer', 'ytd-compact-playlist-renderer',
    'yt-lockup-view-model'
  ].join(',');

  function readCard(card) {
    const titleEl = card.querySelector('#video-title, .yt-lockup-metadata-view-model-wiz__title, h3');
    const title = (titleEl?.getAttribute('title') || titleEl?.textContent || '').trim();
    const link = card.querySelector('a[href^="/@"], a[href^="/channel/"]');
    let channel = (card.querySelector('ytd-channel-name a, #channel-name a, ytd-channel-name #text') ||
      card.querySelector('.yt-content-metadata-view-model-wiz__metadata-text'))?.textContent?.trim() || '';
    const key = link ? decodeURIComponent(new URL(link.href).pathname.split('/').slice(0, 2).join('/')) : channel;
    let vid = '';
    const va = card.querySelector('a[href*="/watch?v="]');
    if (va) { try { vid = new URL(va.href).searchParams.get('v') || ''; } catch (e) {} }
    return { title, channel, key, vid };
  }

  // ---- 채널 단위 기록: 영상별로 "AI 표기 있었나" 판정을 쌓아 채널을 평가 ----------
  const verdicts = {}; // vid -> [channelKey, aiMentioned(0/1), humanDeclared(0/1)]
  let saveTimer = null;
  function recordVerdict(vid, key, text) {
    if (!vid || !key || !text) return;
    const neg = NEG_ALL.test(text);
    const ai = !neg && (snippets(text, 1).length > 0 || SYNTH_LABEL.test(text));
    const prev = verdicts[vid];
    if (prev && prev[0] === key && prev[1] === +ai && prev[2] === +neg) return;
    verdicts[vid] = [key, +ai, +neg];
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const ids = Object.keys(verdicts);
      if (ids.length > 4000) ids.slice(0, ids.length - 4000).forEach(i => delete verdicts[i]);
      save({ verdicts });
    }, 1500);
  }
  function chanStats(key) {
    let ai = 0, neg = 0;
    for (const v of Object.values(verdicts)) if (v[0] === key) { ai += v[1]; neg += v[2]; }
    return { ai, neg };
  }

  // ---- 설명란 가져오기 (목록에서도 설명란을 보기 위해) ---------------------
  const descCache = new Map();
  const chanCache = new Map(); // vid -> { key, name }  (새 사이드바 카드는 채널 정보가 비어 있어 영상 페이지에서 복구)
  let descSaveTimer = null;
  function persistDescs() {
    clearTimeout(descSaveTimer);
    descSaveTimer = setTimeout(() => {
      const entries = [...descCache.entries()].slice(-1200); // 최근 1200개만
      const descs = {};
      for (const [v, d] of entries) {
        const c = chanCache.get(v) || {};
        descs[v] = [d.slice(0, 2000), c.key || '', c.name || '', c.id || ''];
      }
      save({ descs });
    }, 2500);
  }
  const queued = new Set();
  const queue = [];
  let running = 0;
  function queueFetch(vid, key) {
    if (descCache.has(vid) || queued.has(vid)) return;
    queued.add(vid); queue.push([vid, key]); pump();
  }
  function pump() {
    while (running < 2 && queue.length) {
      const [vid, ckey] = queue.shift(); running++;
      fetch(`/watch?v=${encodeURIComponent(vid)}`, { credentials: 'same-origin' })
        .then(r => r.text())
        .then(html => {
          let d = '';
          const m = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
          if (m) { try { d = JSON.parse('"' + m[1] + '"'); } catch (e) { d = m[1]; } }
          // 유튜브의 "AI로 제작 / Made with AI" 라벨 (라벨이 붙은 영상에만 bodyHeader가 존재)
          const lm = html.match(/"bodyHeader":\{"content":"([^"]*)"/);
          if (lm && /AI|synthetic|합성|altered|변경/i.test(lm[1])) d += ' ' + lm[1];
          // 채널 정보 복구 (예: "ownerProfileUrl":"http://www.youtube.com/@handle")
          const om = html.match(/"ownerProfileUrl":"https?:\/\/www\.youtube\.com\/(@[^"]+)"/);
          const am = html.match(/"author":"([^"]*)"/);
          const rkey = ckey || (om ? '/' + decodeURIComponent(om[1]) : '');
          const im = html.match(/"externalChannelId":"(UC[\w-]{22})"/);
          chanCache.set(vid, { key: rkey, name: am ? am[1] : '', id: im ? im[1] : '' });
          descCache.set(vid, d);
          recordVerdict(vid, rkey, d);
          persistDescs();
        })
        .catch(() => descCache.set(vid, ''))
        .finally(() => { running--; scheduleScan(); pump(); });
    }
  }

  function clearCard(card) {
    card.classList.remove('aid-hidden', 'aid-dim');
    card.querySelectorAll(':scope > .aid-badge, :scope > .aid-btn').forEach(e => e.remove());
  }

  function processCard(card) {
    if (card.tagName === 'YT-LOCKUP-VIEW-MODEL' && card.closest('ytd-rich-item-renderer')) return;
    const read = readCard(card);
    const { title, vid } = read;
    if (!title) return; // 아직 렌더링 전
    if (settings.enabled && settings.scanLists && vid) queueFetch(vid, read.key);
    card.dataset.aidV = String(version);
    card.dataset.aidKey = `${title}|${read.key}|${vid && descCache.has(vid)}`;
    clearCard(card);
    card.classList.add('aid-card');
    if (!settings.enabled) return;

    // 카드에 채널 정보가 없으면 영상 페이지에서 가져온 값으로 보충
    const ci = (vid && chanCache.get(vid)) || {};
    const key = read.key || ci.key || '';
    const channel = read.channel || ci.name || '';
    const desc = (vid && descCache.get(vid)) || '';
    const r = evaluate(title, channel, key, desc, vid);
    const flagged = isFlagged(r);

    if (flagged) {
      if (settings.mode === 'hide') { card.classList.add('aid-hidden'); return; }
      if (settings.mode === 'dim') card.classList.add('aid-dim');
      const badge = document.createElement('span');
      badge.className = 'aid-badge' + (r.blocked ? ' aid-blocked' : '');
      badge.textContent = r.blocked ? L.blocked : L.suspect;
      // 배지에 마우스를 올리면 판정 이유와 근거가 된 문장을 보여준다
      const ex = [...snippets(title, 1), ...snippets(desc, 2)].map(s => `"${s}"`);
      badge.title = [...r.reasons, ...ex].join('\n');
      card.appendChild(badge);
    }
    if (key) {
      const btn = document.createElement('button');
      btn.className = 'aid-btn';
      btn.textContent = flagged ? L.notAi : L.markAi;
      btn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation(); toggleChannel(key, flagged);
      }, true);
      card.appendChild(btn);
    }
  }

  // ---- 시청 화면 ------------------------------------------------------
  function processWatch() {
    const old = document.getElementById('aid-banner');
    if (location.pathname !== '/watch' || !settings.enabled) { old?.remove(); return; }
    const meta = document.querySelector('ytd-watch-metadata');
    if (!meta) return;
    const title = meta.querySelector('h1')?.textContent?.trim() || '';
    const link = meta.querySelector('ytd-video-owner-renderer a[href^="/@"], ytd-video-owner-renderer a[href^="/channel/"]');
    const channel = meta.querySelector('ytd-channel-name a')?.textContent?.trim() || '';
    const key = link ? decodeURIComponent(new URL(link.href).pathname.split('/').slice(0, 2).join('/')) : channel;
    const desc = scrub(meta.querySelector('#description-inner, ytd-text-inline-expander')?.textContent || '');
    const wvid = new URLSearchParams(location.search).get('v');
    recordVerdict(wvid, key, desc);
    if (wvid) queueFetch(wvid, key); // 채널 ID와 설명란 전체 링크를 얻기 위해 (영상당 1회, 캐시됨)
    const r = evaluate(title, channel, key, desc, wvid);
    const descSn = snippets(desc, 3);
    // 댓글(고정 댓글 포함) 훑기 — 댓글은 스크롤하면 계속 로드되므로 매번 다시 본다
    const comSn = [];
    document.querySelectorAll('ytd-comment-thread-renderer #content-text, ytd-comment-view-model #content-text').forEach(el => {
      if (comSn.length >= 5) return;
      const s = snippets(scrub(el.textContent), 1)[0];
      if (s) comSn.push(s);
    });
    if (comSn.length && !r.allowed) { r.score += 2; r.reasons.push(L.rComments(comSn.length)); }
    if (descSn.length) r.reasons.push(L.rDescMention);
    const flagged = isFlagged(r);
    const sig = `${key}|${title}|${flagged}|${r.reasons.join(',')}|${comSn.join('~')}`;
    if (old && old.dataset.sig === sig) return;
    old?.remove();
    if (!flagged) return;

    const banner = document.createElement('div');
    banner.id = 'aid-banner';
    banner.dataset.sig = sig;
    banner.textContent = `${L.banner} — ${r.reasons.join(' · ')}`;
    const ev = [...descSn.map(s => `${L.evDesc}: "${s}"`), ...comSn.map(s => `${L.evComment}: "${s}"`)];
    if (ev.length) {
      const ul = document.createElement('ul');
      ul.style.cssText = 'margin:6px 0 0 18px;padding:0;font-weight:400;font-size:12px';
      ev.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      banner.appendChild(ul);
    }
    const btn = document.createElement('button');
    btn.textContent = L.notAi;
    btn.onclick = () => toggleChannel(key, true);
    banner.appendChild(btn);
    meta.prepend(banner);
  }

  // ---- 스캔 -----------------------------------------------------------
  let timer = null;
  function scan() {
    document.querySelectorAll(CARD_SEL).forEach(card => {
      const { title, key, vid } = readCard(card);
      if (card.dataset.aidV === String(version) && card.dataset.aidKey === `${title}|${key}|${vid && descCache.has(vid)}`) return;
      processCard(card);
    });
    processWatch();
  }
  function scheduleScan() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; scan(); }, 300);
  }

  async function init() {
    const stored = await chrome.storage.local.get([...Object.keys(DEFAULTS), 'verdicts', 'descs']);
    Object.assign(verdicts, stored.verdicts || {});
    for (const [v, [d, k, n, id]] of Object.entries(stored.descs || {})) { descCache.set(v, d); chanCache.set(v, { key: k, name: n, id: id || '' }); recordVerdict(v, k, d); } // 규칙이 바뀌었을 수 있으니 판정 기록을 다시 계산
    delete stored.verdicts; delete stored.descs;
    settings = { ...DEFAULTS, ...stored };
    scan();
    new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('yt-navigate-finish', scheduleScan);
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      const keys = Object.keys(changes).filter(k => k !== 'verdicts' && k !== 'descs');
      if (!keys.length) return; // 내가 저장한 기록(캐시) — 재스캔 불필요
      for (const k of keys) settings[k] = changes[k].newValue ?? DEFAULTS[k];
      version++;
      document.getElementById('aid-banner')?.remove();
      scan();
    });
  }
  init();
})();
