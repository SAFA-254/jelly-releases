'use strict';

const EN = document.documentElement.lang === 'en';
const T = EN ? {
  version: (v, mb) => `version ${v}${mb ? ` · ${mb} MB` : ''}`,
  started: 'Downloading… If your browser or Windows warns you,',
  what: 'here’s what to click',
  mobile: 'Jelly is an app for Windows PCs. Send yourself the link and open it on your computer.',
  share: 'Send the link', copy: 'Copy link', copied: 'Link copied',
  android: 'Meanwhile, you can install KDE Connect on this phone: Jelly shows its messages on your PC.',
  shareTitle: 'Jelly — a Dynamic Island for Windows',
} : {
  version: (v, mb) => `версия ${v}${mb ? ` · ${mb} МБ` : ''}`,
  started: 'Загрузка началась. Если браузер или Windows предупредят,',
  what: 'вот что нажать',
  mobile: 'Jelly — программа для компьютера с Windows. Отправьте себе ссылку и откройте её на компьютере.',
  share: 'Отправить ссылку', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована',
  android: 'А пока можно поставить на этот телефон KDE Connect: Jelly будет показывать его сообщения на компьютере.',
  shareTitle: 'Jelly — Dynamic Island для Windows',
};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// The download buttons point at the newest installer, with its version and size under them.
// Without the GitHub API (no script, rate limit) the buttons keep the releases page.
(async () => {
  try {
    const r = await fetch('https://api.github.com/repos/SAFA-254/jelly-releases/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    const rel = await r.json();
    const exe = (rel.assets || []).find((a) => /\.exe$/i.test(a.name));
    if (exe) for (const a of document.querySelectorAll('[data-download]')) a.href = exe.browser_download_url;
    // GitHub gives each file's SHA-256: shown so the download can be checked against a fake copy.
    const sha = exe && /^sha256:([0-9a-f]{64})$/.exec(exe.digest || '');
    if (sha) { document.getElementById('sha-value').textContent = sha[1]; document.getElementById('sha').hidden = false; }
    const v = String(rel.tag_name || '').replace(/^v/, '');
    const mb = exe && exe.size > 0 ? Math.round(exe.size / 1048576) : 0;
    if (/^\d+\.\d+\.\d+$/.test(v)) document.getElementById('version').textContent = T.version(v, mb);
  } catch { /* the releases page stays */ }
})();

// A phone or tablet can't run Jelly: instead of downloading a Windows installer there, offer to
// send the link to a computer. Windows touch laptops and tablets still get the download.
(() => {
  const ua = navigator.userAgent || '';
  const mobile = !/Windows/i.test(ua) && (/Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1));
  if (!mobile) return;
  const url = location.origin + location.pathname;
  for (const btn of document.querySelectorAll('[data-download]')) {
    const box = el('div', 'mobile-cta');
    box.append(el('p', '', T.mobile));
    const row = el('div', 'mobile-row');
    if (navigator.share) {
      const s = el('button', 'btn', T.share); s.type = 'button';
      s.addEventListener('click', () => navigator.share({ title: T.shareTitle, url }).catch(() => {}));
      row.append(s);
    }
    const c = el('button', navigator.share ? 'btn ghost' : 'btn', T.copy); c.type = 'button';
    c.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(url); c.textContent = T.copied; } catch { prompt(T.copy, url); }
    });
    row.append(c);
    box.append(row);
    if (/Android/i.test(ua)) {
      const a = el('a', 'note-link', T.android);
      a.href = 'https://play.google.com/store/apps/details?id=org.kde.kdeconnect_tp';
      a.rel = 'noopener';
      box.append(a);
    }
    btn.replaceWith(box);
  }
})();

// After a click on "Download", what to press when the browser or Windows warns, right there.
(() => {
  for (const btn of document.querySelectorAll('[data-download]')) {
    btn.addEventListener('click', () => {
      const cta = btn.closest('[data-cta]');
      if (!cta || cta.querySelector('.dl-hint')) return;
      const p = el('p', 'dl-hint', `${T.started} `);
      const a = el('a', '', `${T.what} ↓`);
      a.href = '#warnings';
      p.append(a);
      p.setAttribute('role', 'status');
      cta.append(p);
    });
  }
})();

// The video: one big button until it is started, then the browser's own controls.
(() => {
  const film = document.getElementById('film');
  const play = document.getElementById('play');
  if (!film || !play) return;
  film.controls = false;
  play.hidden = false;
  const start = () => { play.hidden = true; film.controls = true; film.play().catch(() => {}); film.focus({ preventScroll: true }); };
  play.addEventListener('click', start);
  // At the end: the picture and the button again.
  film.addEventListener('ended', () => { film.controls = false; film.load(); play.hidden = false; });
})();

// From 20 December to 7 January Jelly wears a knitted hat, by the visitor's own calendar.
(() => {
  const d = new Date();
  const day = (d.getMonth() + 1) * 100 + d.getDate();
  if (day >= 1220 || day <= 107) document.documentElement.dataset.season = 'winter';
})();

// Jelly at the top edge of the window. Each part of the page says what the island shows while it
// is in the middle of the screen (data-isle); hovering (or tapping) opens the real panel when the
// part has one. The hero goes once through a day, then rests on the music.
(() => {
  const isle = document.getElementById('isle');
  const n = document.getElementById('notch');
  if (!isle || !n) return;
  const who = document.getElementById('n-who');
  const what = document.getElementById('n-what');
  const val = document.getElementById('n-val');
  const img = document.getElementById('isle-img');
  const base = img.getAttribute('src').replace(/open-music\.webp$/, '');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = {
    music: { file: 'open-music.webp', w: 474, h: 246 },
    phone: { file: 'open-phone.webp', w: 470, h: 462 },
    ask: { file: 'open-permission.webp', w: 474, h: 240 },
  };
  const S = EN ? {
    music: { mood: 'music', who: 'Night City', what: 'Rays', val: '1:15', open: 'music' },
    phone: { mood: 'idle', who: 'Vadim', what: 'see you at 4 by the library?', val: '', open: 'phone' },
    calendar: { mood: 'work', who: 'Team call', what: 'in 10 min', val: '3:00 PM' },
    focus: { mood: 'work', who: 'Focus', what: 'until 4:25 PM', val: '24:12', tick: true },
    osd: { mood: 'idle', who: 'Volume', what: 'Headphones', val: '64%' },
    clip: { mood: 'idle', who: 'Copied', what: 'meeting link', val: '' },
    mic: { mood: 'idle', who: 'Zoom', what: 'is using the microphone', val: '', mic: true },
    wink: { mood: 'wink', small: true },
    install: { mood: 'done', who: 'Downloads', what: 'Jelly Setup.exe', val: '' },
    agent: { mood: 'ask', who: 'Claude Code', what: 'git push origin main', val: '', open: 'ask' },
    idle: { mood: 'idle', small: true },
    happy: { mood: 'music', small: true },
    sleepy: { mood: 'sleepy', small: true },
  } : {
    music: { mood: 'music', who: 'Ночной город', what: 'Лучи', val: '1:15', open: 'music' },
    phone: { mood: 'idle', who: 'Вадим', what: 'привет, в 4 встречаемся у библиотеки?', val: '', open: 'phone' },
    calendar: { mood: 'work', who: 'Созвон', what: 'через 10 мин', val: '15:00' },
    focus: { mood: 'work', who: 'Фокус', what: 'до 16:25', val: '24:12', tick: true },
    osd: { mood: 'idle', who: 'Громкость', what: 'Наушники', val: '64 %' },
    clip: { mood: 'idle', who: 'Скопировано', what: 'ссылка на созвон', val: '' },
    mic: { mood: 'idle', who: 'Zoom', what: 'слушает микрофон', val: '', mic: true },
    wink: { mood: 'wink', small: true },
    install: { mood: 'done', who: 'Загрузки', what: 'Jelly Setup.exe', val: '' },
    agent: { mood: 'ask', who: 'Claude Code', what: 'git push origin main', val: '', open: 'ask' },
    idle: { mood: 'idle', small: true },
    happy: { mood: 'music', small: true },
    sleepy: { mood: 'sleepy', small: true },
  };
  const DAY = EN ? [
    { mood: 'idle', who: 'Anna', what: 'what time are we meeting?', val: '', ms: 3000 },
    { ...S.calendar, ms: 2800 },
    { ...S.focus, tick: false, ms: 2800 },
    { mood: 'done', who: 'Downloads', what: 'report.pdf', val: '', ms: 2400 },
    { mood: 'idle', small: true, ms: 2000 },
  ] : [
    { mood: 'idle', who: 'Аня', what: 'во сколько встречаемся?', val: '', ms: 3000 },
    { ...S.calendar, ms: 2800 },
    { ...S.focus, tick: false, ms: 2800 },
    { mood: 'done', who: 'Загрузки', what: 'отчёт.pdf', val: '', ms: 2400 },
    { mood: 'idle', small: true, ms: 2000 },
  ];

  let shown = null; // the state on the island now
  let ticker = 0;
  let swap = 0;
  const show = (s) => {
    if (s === shown) return;
    shown = s;
    clearInterval(ticker);
    clearTimeout(swap);
    const apply = () => {
      n.dataset.mood = s.mood;
      n.classList.toggle('small', !!s.small);
      if (s.mic) n.dataset.mic = ''; else delete n.dataset.mic;
      if (!s.small) { who.textContent = s.who; what.textContent = s.what; val.textContent = s.val; }
      n.classList.remove('fade');
      if (s.tick && !still) {
        let left = 24 * 60 + 12;
        ticker = setInterval(() => { left -= 1; val.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; }, 1000);
      }
    };
    if (still) { apply(); return; }
    n.classList.add('fade');
    swap = setTimeout(apply, 180);
  };

  // The panel: the real screenshot of the open island for the state on show.
  const open = () => {
    // In the hero the island shows the player, whatever the day cycle has on it.
    const p = P[current === 'day' || current === null ? 'music' : shown && shown.open];
    if (!p) return;
    const src = base + p.file;
    if (img.getAttribute('src') !== src) { img.src = src; img.width = p.w; img.height = p.h; }
    isle.classList.add('open');
  };
  const close = () => isle.classList.remove('open');
  // A mouse opens it on hover; a finger or a pen taps it open and closed.
  isle.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(); });
  isle.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') close(); });
  isle.addEventListener('click', (e) => {
    const finger = e.pointerType ? e.pointerType !== 'mouse' : !matchMedia('(hover: hover)').matches;
    if (!finger) return;
    if (isle.classList.contains('open')) close(); else open();
  });
  document.addEventListener('pointerdown', (e) => { if (!isle.contains(e.target)) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // The hero: once through a day, then the music. A first look opens the player for a moment.
  let dayDone = false;
  let dayTimer = 0;
  const day = (i = 0) => {
    if (i >= DAY.length || still) { dayDone = true; show(S.music); return; }
    if (document.hidden) { document.addEventListener('visibilitychange', () => day(i), { once: true }); return; }
    show(DAY[i]);
    dayTimer = setTimeout(() => { if (current === 'day') day(i + 1); }, DAY[i].ms);
  };

  // Which part of the page is in the middle of the screen.
  let current = null;
  const parts = [...document.querySelectorAll('[data-isle]')];
  // In a row of cards the one under the mouse wins, else the first in the row.
  let px = -1;
  let py = -1;
  const pick = () => {
    const mid = innerHeight * 0.45;
    let best = null;
    for (const el of parts) {
      const r = el.getBoundingClientRect();
      if (r.top <= py && r.bottom >= py && r.left <= px && r.right >= px && el.tagName === 'LI') { best = el; break; }
      if (!best && r.top <= mid && r.bottom >= mid) best = el;
    }
    const key = best ? best.dataset.isle : null;
    for (const el of parts) el.classList.toggle('on', el === best && el.tagName === 'LI');
    if (key === current) return;
    current = key;
    clearTimeout(dayTimer);
    close();
    if (key === 'day') { if (dayDone) show(S.music); else day(); }
    else if (key && S[key]) show(S[key]);
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; pick(); }); } }, { passive: true });
  addEventListener('resize', pick);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (e.target.closest && (e.target.closest('.grid li') || e.target.closest('.grid'))) pick();
  }, { passive: true });
  show(S.music);
  if (scrollY < 40 && !still) {
    setTimeout(() => {
      if (scrollY >= 40) { pick(); return; }
      open();
      setTimeout(() => { close(); current = null; pick(); }, 3200);
    }, 900);
  } else pick();
})();
