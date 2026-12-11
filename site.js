'use strict';

const EN = document.documentElement.lang === 'en';

// The download buttons point at the newest installer, and the version is shown under them.
// Without the GitHub API (no script, rate limit) the buttons keep the releases page.
(async () => {
  try {
    const r = await fetch('https://api.github.com/repos/SAFA-254/jelly-releases/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) return;
    const rel = await r.json();
    const exe = (rel.assets || []).find((a) => /\.exe$/i.test(a.name) && /^Jelly-Setup\.exe$/i.test(a.name))
      || (rel.assets || []).find((a) => /\.exe$/i.test(a.name));
    if (exe) for (const id of ['download', 'download2']) document.getElementById(id).href = exe.browser_download_url;
    // GitHub gives each file's SHA-256: shown so the download can be checked against a fake copy.
    const sha = exe && /^sha256:([0-9a-f]{64})$/.exec(exe.digest || '');
    if (sha) { document.getElementById('sha-value').textContent = sha[1]; document.getElementById('sha').hidden = false; }
    const v = String(rel.tag_name || '').replace(/^v/, '');
    if (/^\d+\.\d+\.\d+$/.test(v)) document.getElementById('version').textContent = EN ? `Version ${v}` : `Версия ${v}`;
  } catch { /* the releases page stays */ }
})();

// The video, once its YouTube id is in data-youtube.
(() => {
  const s = document.getElementById('video');
  const id = s && s.dataset.youtube;
  if (!id || !/^[\w-]{6,20}$/.test(id)) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  f.title = EN ? 'Jelly in two minutes' : 'Jelly за пару минут';
  f.loading = 'lazy';
  f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  s.querySelector('.frame').append(f);
  s.hidden = false;
})();

// The island in the hero goes through what Jelly shows in a day.
(() => {
  const n = document.getElementById('notch');
  if (!n) return;
  const who = document.getElementById('n-who');
  const what = document.getElementById('n-what');
  const val = document.getElementById('n-val');
  const states = EN ? [
    { mood: 'music', who: 'Night City', what: 'Rays', val: '1:15', ms: 3400 },
    { mood: 'work', who: 'Anna', what: 'what time are we meeting?', val: '', ms: 3200 },
    { mood: 'work', who: 'Team call', what: 'in 10 min', val: '3:00 PM', ms: 3000 },
    { mood: 'work', who: 'Focus', what: 'until 4:25 PM', val: '24:12', ms: 2800 },
    { mood: 'done', who: 'Download', what: 'done', val: '', ms: 2600 },
    { mood: 'idle', small: true, ms: 2400 },
  ] : [
    { mood: 'music', who: 'Ночной город', what: 'Лучи', val: '1:15', ms: 3400 },
    { mood: 'work', who: 'Аня', what: 'во сколько встречаемся?', val: '', ms: 3200 },
    { mood: 'work', who: 'Созвон', what: 'через 10 мин', val: '15:00', ms: 3000 },
    { mood: 'work', who: 'Фокус', what: 'до 16:25', val: '24:12', ms: 2800 },
    { mood: 'done', who: 'Загрузка', what: 'готово', val: '', ms: 2600 },
    { mood: 'idle', small: true, ms: 2400 },
  ];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0;
  const show = () => {
    const s = states[i];
    n.classList.add('fade');
    setTimeout(() => {
      n.dataset.mood = s.mood;
      n.classList.toggle('small', !!s.small);
      if (!s.small) { who.textContent = s.who; what.textContent = s.what; val.textContent = s.val; }
      n.classList.remove('fade');
    }, 200);
    i = (i + 1) % states.length;
    setTimeout(show, s.ms);
  };
  setTimeout(show, 2400);
})();
