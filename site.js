'use strict';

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
    const v = String(rel.tag_name || '').replace(/^v/, '');
    if (/^\d+\.\d+\.\d+$/.test(v)) document.getElementById('version').textContent = `Версия ${v}`;
  } catch { /* the releases page stays */ }
})();

// The video, once its YouTube id is in data-youtube.
(() => {
  const s = document.getElementById('video');
  const id = s && s.dataset.youtube;
  if (!id || !/^[\w-]{6,20}$/.test(id)) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
  f.title = 'Jelly за пару минут';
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
  const states = [
    { mood: 'work', who: 'shop', what: 'правит payment.ts', val: '2:14', ms: 3200 },
    { mood: 'ask', who: 'Нужен ответ', what: 'npm test -- cart', val: '', ms: 3200 },
    { mood: 'work', who: 'shop', what: 'запускает тесты', val: '3:02', ms: 2600 },
    { mood: 'done', who: 'shop', what: 'готово за 3 мин 40 с', val: '', ms: 3200 },
    { mood: 'idle', small: true, ms: 2400 },
    { mood: 'music', who: 'Ночной город', what: 'Лучи', val: '1:15', ms: 3400 },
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
