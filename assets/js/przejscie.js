// Przejście między podstronami: ciemna zasłona z sową zamyka jedną stronę i otwiera następną
import { reducedMotion } from './ruch.js';

const CLOSE_MS = 520;
const root = document.documentElement;

/** Wejście z innej podstrony makiety (nie odświeżenie). */
export const cameFromInside = () => {
  const [entry] = performance.getEntriesByType('navigation');
  return entry?.type !== 'reload' && document.referrer.startsWith(window.location.origin);
};

export function initTransition() {
  const veil = document.querySelector('[data-veil]');
  if (window.location.hash) requestAnimationFrame(() => document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' }));
  if (!veil || reducedMotion) return;
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
    const here = window.location.pathname.replace(/index\.html$/, '');
    if (url.pathname.replace(/index\.html$/, '') === here && (url.hash || url.search === window.location.search)) {
      if (!url.hash) { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      return;
    }
    event.preventDefault();
    veil.classList.remove('is-opening');
    veil.classList.add('is-closing');
    setTimeout(() => { window.location.href = url.href; }, CLOSE_MS);
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    veil.classList.remove('is-closing');
    root.classList.remove('is-loading');
    document.body.style.overflow = '';
  });
}
