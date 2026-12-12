import { cameFromInside } from './przejscie.js';
import { reducedMotion } from './ruch.js';

const SHOW_MS = 2150;
const IRIS_MS = 950;
const HOLD_MS = 1250;
const CLOSE_MS = 1950;
const root = document.documentElement;

/** Czas od startu animacji sowy, nie od otwarcia karty (strona bywa odsłaniana dopiero po haśle). */
const elapsed = (loader) => Math.max(0, ...loader.getAnimations({ subtree: true }).map((item) => Number(item.currentTime) || 0));

/** Zasłona z kamienicą zwija się dokładnie do ramki głównego zdjęcia w hero. */
function closeCurtain(curtain) {
  const box = document.querySelector('.hero__photo--main').getBoundingClientRect();
  const visible = box.bottom > 0 && box.top < window.innerHeight;
  const edges = visible
    ? { ct: box.top, cr: curtain.clientWidth - box.right, cb: Math.max(0, curtain.clientHeight - box.bottom), cl: box.left }
    : { ct: 0, cr: 0, cb: curtain.clientHeight, cl: 0 };
  Object.entries(edges).forEach(([name, value]) => curtain.style.setProperty(`--${name}`, `${Math.max(0, value)}px`));
  curtain.classList.add('is-closing');
  setTimeout(() => root.classList.remove('hero-waits'), 450);
  setTimeout(() => { root.classList.remove('is-loading'); curtain.remove(); }, CLOSE_MS);
}

/** Sowa otwiera oczy, przez jej źrenicę widać kamienicę, kamienica zwija się do zdjęcia w hero. */
export function initLoader() {
  const loader = document.querySelector('[data-loader]');
  const curtain = document.querySelector('[data-curtain]');
  if (!loader) return;
  const inside = cameFromInside();
  if (inside) document.querySelector('[data-veil]').classList.add('is-opening');
  if (reducedMotion || inside || window.scrollY > 40 || window.location.hash) {
    loader.remove();
    curtain.remove();
    return;
  }
  root.classList.add('is-loading', 'hero-waits');
  setTimeout(() => {
    const eye = loader.querySelector('[data-pupil]').getBoundingClientRect();
    loader.style.setProperty('--ix', `${eye.left + eye.width / 2}px`);
    loader.style.setProperty('--iy', `${eye.top + eye.height / 2}px`);
    loader.classList.add('is-leaving');
    curtain.classList.add('is-open');
    setTimeout(() => loader.remove(), IRIS_MS);
    setTimeout(() => closeCurtain(curtain), HOLD_MS);
  }, Math.max(0, SHOW_MS - elapsed(loader)));
}
