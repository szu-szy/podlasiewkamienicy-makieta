import { clamp, reducedMotion } from './ruch.js';

const REACH = 8;

/** Sowy wodzą wzrokiem za kursorem (na dotyku: za palcem) i co jakiś czas mrugają. */
export function initOwls() {
  if (reducedMotion) return;
  const owls = [...document.querySelectorAll('.brand__owl, .site-footer__owl, .map__owl')];
  const visible = new Set();
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }));
  owls.forEach((owl) => observer.observe(owl));

  let frame = 0;
  window.addEventListener('pointermove', ({ clientX, clientY }) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      visible.forEach((owl) => {
        const box = owl.getBoundingClientRect();
        const dx = clientX - (box.left + box.width / 2);
        const dy = clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        const reach = REACH * clamp(distance / 160);
        owl.querySelectorAll('[data-pupil]').forEach((pupil) => {
          pupil.style.transform = `translate(${(dx / distance) * reach}px, ${(dy / distance) * reach}px)`;
        });
      });
    });
  }, { passive: true });

  setInterval(() => visible.forEach((owl) => {
    owl.classList.add('is-blink');
    setTimeout(() => owl.classList.remove('is-blink'), 300);
  }), 4200);
}
