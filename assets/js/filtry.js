// Galeria: filtr układa zdjęcia na nowo, kolumny przesuwają się w różnym tempie
import { onFrame, reducedMotion, schedule, span } from './ruch.js';

// Co druga kolumna dostaje mniej zdjęć, więc jedzie wolniej i dogania resztę na końcu
const HEAD_START = [0, 0.95, 0.3, 1.15];

export function initWall() {
  const wall = document.querySelector('[data-wall]');
  if (!wall) return;
  const photos = [...wall.children];
  const buttons = [...document.querySelectorAll('[data-filters] button')];
  const status = document.querySelector('[data-filter-status]');
  let kind = '';
  let columns = [];

  const ratio = (photo) => { const img = photo.querySelector('img'); return img.getAttribute('height') / img.getAttribute('width'); };
  const layout = () => {
    const count = window.innerWidth > 1080 ? 4 : window.innerWidth > 720 ? 3 : 2;
    const chosen = photos.filter((photo) => !kind || photo.dataset.kind === kind);
    columns = Array.from({ length: Math.min(count, Math.max(2, chosen.length)) }, () => Object.assign(document.createElement('li'), { className: 'wall__col' }));
    const heights = columns.map((_, i) => (chosen.length > 8 ? HEAD_START[i] : 0));
    const lists = columns.map((column) => column.appendChild(document.createElement('ul')));
    chosen.forEach((photo) => {
      const i = heights.indexOf(Math.min(...heights));
      heights[i] += ratio(photo);
      lists[i].append(photo);
    });
    wall.replaceChildren(...columns);
    schedule();
    status.textContent = `Zdjęcia: ${chosen.length}`;
  };
  photos.forEach((photo, i) => { photo.style.viewTransitionName = `foto-${i}`; });
  layout();

  let width = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== width) { width = window.innerWidth; layout(); } });
  buttons.forEach((button) => button.addEventListener('click', () => {
    kind = button.dataset.filter;
    buttons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    if (document.startViewTransition && !reducedMotion) document.startViewTransition(layout);
    else layout();
  }));
  if (reducedMotion) return;
  onFrame(() => {
    const rect = wall.getBoundingClientRect();
    const t = span(window.innerHeight * 0.5 - rect.top, 0, rect.height - window.innerHeight * 0.35);
    columns.forEach((column) => { column.style.translate = `0 ${(t * (wall.clientHeight - column.offsetHeight)).toFixed(1)}px`; });
    return false;
  });
}
