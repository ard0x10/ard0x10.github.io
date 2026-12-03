// Draws the needle grid behind the page. Needles follow a slow current, point
// at the cursor when it gets close, and a click on empty space sends a ring
// out from that spot.
(() => {
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const GAP = 28;          // distance between needles, CSS px
  const LEN = 7;           // half length of a needle
  const REACH = 220;       // how far the pointer pulls
  const RING_SPEED = 420;  // px per second
  const RING_WIDTH = 46;
  const RING_LIFE = 2.4;   // seconds
  const STEPS = 5;         // brightness steps, one stroke each

  const GREY = [120, 128, 138];
  const WARM = [240, 163, 94];

  let w = 0, h = 0, cols = 0, rows = 0;
  let angle = new Float32Array(0);
  let glow = new Float32Array(0);
  const pointer = { x: 0, y: 0, inside: false };
  const rings = [];
  const paths = Array.from({ length: STEPS }, () => []);
  let running = false;

  // Angle a needle settles to when nothing else is pulling on it (three slow sine waves summed).
  function current(x, y, t) {
    return Math.sin(x * 0.0042 + t * 0.15) * 1.3
         + Math.cos(y * 0.0051 - t * 0.11) * 1.1
         + Math.sin((x + y) * 0.0023 + t * 0.07) * 0.8;
  }

  function turn(from, to, k) {
    return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
  }

  // k = 0 is the quiet grey, k = 1 the accent colour.
  function shade(k, a) {
    const c = GREY.map((g, i) => Math.round(g + (WARM[i] - g) * k));
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / GAP) + 1;
    rows = Math.ceil(h / GAP) + 1;
    angle = new Float32Array(cols * rows);
    glow = new Float32Array(cols * rows);
    for (let n = 0; n < angle.length; n++) angle[n] = current((n % cols) * GAP, Math.floor(n / cols) * GAP, 0);
  }

  function frame(ms) {
    const t = ms / 1000;
    for (let r = rings.length - 1; r >= 0; r--) if (t - rings[r].t0 > RING_LIFE) rings.splice(r, 1);
    for (const p of paths) p.length = 0;

    for (let j = 0; j < rows; j++) {
      const y = j * GAP;
      for (let i = 0; i < cols; i++) {
        const x = i * GAP, n = j * cols + i;
        let target = current(x, y, t), lift = 0;

        if (pointer.inside) {
          const dx = pointer.x - x, dy = pointer.y - y, d = Math.hypot(dx, dy);
          if (d < REACH) {
            const k = (1 - d / REACH) ** 2;
            target = turn(target, Math.atan2(dy, dx), k);
            lift = k;
          }
        }

        for (const ring of rings) {
          const age = t - ring.t0;
          const off = Math.abs(Math.hypot(x - ring.x, y - ring.y) - age * RING_SPEED);
          if (off < RING_WIDTH) {
            const k = (1 - off / RING_WIDTH) * (1 - age / RING_LIFE);
            target = turn(target, Math.atan2(y - ring.y, x - ring.x) + Math.PI / 2, k);
            lift = Math.max(lift, k);
          }
        }

        angle[n] = turn(angle[n], target, 0.12);
        glow[n] += (lift - glow[n]) * 0.1;
        paths[Math.min(STEPS - 1, Math.floor(glow[n] * STEPS))].push(x, y, angle[n]);
      }
    }

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineWidth = 1.3;
    for (let s = 0; s < STEPS; s++) {
      const p = paths[s];
      if (!p.length) continue;
      const k = s / (STEPS - 1);
      ctx.strokeStyle = shade(k, 0.16 + 0.5 * k);
      ctx.beginPath();
      for (let q = 0; q < p.length; q += 3) {
        const cx = Math.cos(p[q + 2]) * LEN, sy = Math.sin(p[q + 2]) * LEN;
        ctx.moveTo(p[q] - cx, p[q + 1] - sy);
        ctx.lineTo(p[q] + cx, p[q + 1] + sy);
      }
      ctx.stroke();
    }

    running = !still && !document.hidden;
    if (running) requestAnimationFrame(frame);
  }

  function start() {
    if (still) { frame(0); return; }
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => { resize(); if (still) frame(0); });
  window.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; });
  document.documentElement.addEventListener("pointerleave", () => { pointer.inside = false; });

  // A click on open ground starts a ring; clicks on cards and links do not.
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, .card, button")) return;
    rings.push({ x: e.clientX, y: e.clientY, t0: performance.now() / 1000 });
  });

  document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });

  resize();
  start();
})();
