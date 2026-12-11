// About headline: the name after "I'm" is typed, held, erased, and the
// next one typed in its place, round and round.
(() => {
  const el = document.querySelector('.typed');
  if (!el) return;

  const names = el.dataset.names.split('|');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = names[names.length - 1];
    return;
  }

  const TYPE_MS = 95;      // per letter while typing
  const ERASE_MS = 45;     // per letter while erasing
  const HOLD_MS = 2200;    // a finished name stays this long
  const GAP_MS = 450;      // empty pause before the next name

  let i = 0;
  let shown = 0;
  let erasing = false;

  function tick() {
    const name = names[i];
    if (!erasing) {
      shown += 1;
      el.textContent = name.slice(0, shown);
      if (shown === name.length) {
        erasing = true;
        return setTimeout(tick, HOLD_MS);
      }
      return setTimeout(tick, TYPE_MS);
    }
    shown -= 1;
    el.textContent = name.slice(0, shown);
    if (shown === 0) {
      erasing = false;
      i = (i + 1) % names.length;
      return setTimeout(tick, GAP_MS);
    }
    return setTimeout(tick, ERASE_MS);
  }

  el.textContent = '';
  setTimeout(tick, GAP_MS);
})();
