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
  video: 'Jelly in two minutes',
} : {
  version: (v, mb) => `версия ${v}${mb ? ` · ${mb} МБ` : ''}`,
  started: 'Загрузка началась. Если браузер или Windows предупредят,',
  what: 'вот что нажать',
  mobile: 'Jelly — программа для компьютера с Windows. Отправьте себе ссылку и откройте её на компьютере.',
  share: 'Отправить ссылку', copy: 'Скопировать ссылку', copied: 'Ссылка скопирована',
  android: 'А пока можно поставить на этот телефон KDE Connect: Jelly будет показывать его сообщения на компьютере.',
  shareTitle: 'Jelly — Dynamic Island для Windows',
  video: 'Jelly за пару минут',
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

// The video, once its YouTube id is in data-youtube.
(() => {
  const s = document.getElementById('video');
  const id = s && s.dataset.youtube;
  if (!id || !/^[\w-]{6,20}$/.test(id)) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  f.title = T.video;
  f.loading = 'lazy';
  f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  s.querySelector('.frame').append(f);
  s.hidden = false;
})();

// The island in the hero goes once through what Jelly shows in a day, then rests on the music.
(() => {
  const n = document.getElementById('notch');
  if (!n) return;
  const who = document.getElementById('n-who');
  const what = document.getElementById('n-what');
  const val = document.getElementById('n-val');
  const states = EN ? [
    { mood: 'work', who: 'Anna', what: 'what time are we meeting?', val: '', ms: 3200 },
    { mood: 'work', who: 'Team call', what: 'in 10 min', val: '3:00 PM', ms: 3000 },
    { mood: 'work', who: 'Focus', what: 'until 4:25 PM', val: '24:12', ms: 2800 },
    { mood: 'done', who: 'Downloads', what: 'report.pdf', val: '', ms: 2600 },
    { mood: 'idle', small: true, ms: 2400 },
    { mood: 'music', who: 'Night City', what: 'Rays', val: '1:15', ms: 0 },
  ] : [
    { mood: 'work', who: 'Аня', what: 'во сколько встречаемся?', val: '', ms: 3200 },
    { mood: 'work', who: 'Созвон', what: 'через 10 мин', val: '15:00', ms: 3000 },
    { mood: 'work', who: 'Фокус', what: 'до 16:25', val: '24:12', ms: 2800 },
    { mood: 'done', who: 'Загрузки', what: 'отчёт.pdf', val: '', ms: 2600 },
    { mood: 'idle', small: true, ms: 2400 },
    { mood: 'music', who: 'Ночной город', what: 'Лучи', val: '1:15', ms: 0 },
  ];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0;
  const show = () => {
    if (document.hidden) { document.addEventListener('visibilitychange', show, { once: true }); return; }
    const s = states[i];
    n.classList.add('fade');
    setTimeout(() => {
      n.dataset.mood = s.mood;
      n.classList.toggle('small', !!s.small);
      if (!s.small) { who.textContent = s.who; what.textContent = s.what; val.textContent = s.val; }
      n.classList.remove('fade');
    }, 200);
    i += 1;
    if (i < states.length) setTimeout(show, s.ms);
  };
  setTimeout(show, 3000);
})();
