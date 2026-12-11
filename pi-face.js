// Points every .pi-face toward the mouse.
// The script only works out the direction and stores it on the SVG as
// --look-x / --look-y (each -1..1); style.css turns that into movement.
(() => {
  const faces = [...document.querySelectorAll('.pi-face')];
  const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!faces.length || !hasMouse || still) return;

  const RANGE = 400; // px from the centre where the look reaches its limit

  function setLook(svg, x, y) {
    svg.style.setProperty('--look-x', x.toFixed(3));
    svg.style.setProperty('--look-y', y.toFixed(3));
  }

  document.addEventListener('mousemove', (e) => {
    for (const svg of faces) {
      const box = svg.getBoundingClientRect();
      const dx = e.clientX - (box.left + box.width / 2);
      const dy = e.clientY - (box.top + box.height / 2);
      const scale = Math.max(Math.hypot(dx, dy), RANGE);
      setLook(svg, dx / scale, dy / scale);
    }
  });

  // The pointer left the window: look straight ahead again.
  document.addEventListener('mouseout', (e) => {
    if (e.relatedTarget) return;
    for (const svg of faces) setLook(svg, 0, 0);
  });
})();
