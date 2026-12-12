// Karta dań: zaznaczanie bieżącego działu w menu bocznym (komputer) i na liście wyboru (telefon, tablet)
import { onFrame, reducedMotion } from './ruch.js';

export function initChapters() {
  const nav = document.querySelector('[data-chapter-nav]');
  if (!nav) return;
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const links = [...nav.querySelectorAll('a')];
  const select = nav.querySelector('[data-chapter-select]');
  let current = '';
  onFrame(() => {
    const line = window.innerHeight * 0.38;
    const active = chapters.findLast((chapter) => chapter.getBoundingClientRect().top <= line) ?? chapters[0];
    if (active.id === current) return false;
    current = active.id;
    links.forEach((link) => (link.hash === `#${current}` ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current')));
    if (document.activeElement !== select) select.value = current;
    return false;
  });
  select.addEventListener('change', () => {
    document.getElementById(select.value).scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    select.blur();
  });
}
