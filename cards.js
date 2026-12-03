// Tilts each .card.tilt a few degrees toward the pointer while it is over the
// card, and lets it ease back flat on leave.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!matchMedia("(hover: hover)").matches) return;

  const MAX = 6; // degrees

  for (const card of document.querySelectorAll(".card.tilt")) {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add("active");
      card.style.setProperty("--ry", `${(px * 2 * MAX).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${(-py * 2 * MAX).toFixed(2)}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("active");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  }
})();
