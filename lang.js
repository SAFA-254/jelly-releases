'use strict';

// A visitor whose browser reads the other language sees a one-line offer of the other page; no
// automatic redirect (search engines would lose the Russian page, and a choice must stick even
// with storage blocked). A language picked or the offer closed is remembered.
(() => {
  const KEY = 'jelly-lang';
  const page = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const save = (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) save(a.dataset.lang);
  });
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  if (saved) return;
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  const reader = /^(ru|be|kk|ky|tg)(-|$)/i.test(String(langs[0] || '')) ? 'ru' : 'en';
  const bar = document.getElementById('lang-bar');
  if (!bar || reader === page) return;
  bar.hidden = false;
  bar.querySelector('.lang-x').addEventListener('click', () => { bar.hidden = true; save(page); });
})();
