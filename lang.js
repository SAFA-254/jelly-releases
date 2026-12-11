'use strict';

// The Russian page sends a visitor whose browser is not in Russian (or a close language) to the
// English one, once: a language picked by hand (the RU/EN links) is remembered and wins.
(() => {
  const KEY = 'jelly-lang';
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) try { localStorage.setItem(KEY, a.dataset.lang); } catch { /* private mode */ }
  });
  if (document.documentElement.lang !== 'ru') return;
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  if (saved === 'ru') return;
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  const ru = langs.some((l) => /^(ru|be|kk|ky|tg)(\b|-|$)/i.test(String(l)));
  if (saved === 'en' || !ru) location.replace(`en/${location.hash}`);
})();
