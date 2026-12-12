// Sceny podstron: JS podaje tylko postęp (--p od 0 do 1), całym ruchem steruje CSS
import { clamp, onFrame, reducedMotion, span } from './ruch.js';

const all = (selector) => [...document.querySelectorAll(selector)];

/** pin: postęp przypiętej sceny, pass: przejazd przez ekran, leave: odjeżdżanie pierwszego ekranu. */
const PROGRESS = {
  pin: (scene, rect) => {
    const stage = scene.querySelector('[data-stage]');
    const top = Number.parseFloat(getComputedStyle(stage).top) || 0;
    return clamp((top - rect.top) / Math.max(1, rect.height - stage.offsetHeight));
  },
  pass: (scene, rect) => span(window.innerHeight - rect.top, 0, window.innerHeight + rect.height),
  leave: (scene, rect) => clamp(window.scrollY / Math.max(1, rect.height)),
};

export function initScenes() {
  if (reducedMotion) return;
  all('[data-scene]').forEach((scene) => {
    const read = PROGRESS[scene.dataset.scene];
    const steps = [...scene.querySelectorAll('[data-step]')];
    const photos = steps.length ? [...scene.querySelectorAll('.goods__photos img')] : [];
    let shown = null;
    onFrame(() => {
      const rect = scene.getBoundingClientRect();
      if (shown !== null && (rect.bottom < -200 || rect.top > window.innerHeight + 200)) return false;
      const target = read(scene, rect);
      const gap = shown === null ? 0 : target - shown;
      shown = Math.abs(gap) < 0.0006 ? target : shown + gap * 0.16;
      scene.style.setProperty('--p', shown.toFixed(4));
      if (steps.length) {
        const active = Math.min(steps.length - 1, Math.floor(shown * steps.length));
        steps.forEach((step, i) => step.classList.toggle('is-active', i === active));
        photos.forEach((photo, i) => { photo.classList.toggle('is-active', i <= active); });
      }
      return shown !== target;
    });
  });
}

/** Taśma jedzie w bok dokładnie o tyle, o ile jest dłuższa od ekranu; wysokość sceny z tego wynika. */
export function initRail() {
  const track = document.querySelector('[data-track]');
  if (!track || reducedMotion) return;
  const scene = track.closest('[data-scene]');
  const measure = () => {
    const extra = Math.max(0, track.scrollWidth - window.innerWidth);
    scene.style.setProperty('--shift', `${-extra}px`);
    scene.style.height = `${scene.querySelector('[data-stage]').offsetHeight + extra}px`;
  };
  new ResizeObserver(measure).observe(track);
  window.addEventListener('resize', measure);
  measure();
}

/** Filmy grają tylko w kadrze, każdy ma przycisk zatrzymania. */
export function initFilms() {
  const films = all('[data-film]');
  if (!films.length) return;
  const observer = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting && !target.dataset.stopped) target.play().catch(() => {});
    else target.pause();
  }), { threshold: 0.15 });
  films.forEach((film) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'film-toggle';
    const paint = () => {
      const playing = !film.dataset.stopped;
      button.classList.toggle('is-playing', playing);
      button.setAttribute('aria-label', playing ? 'Zatrzymaj film' : 'Odtwórz film');
    };
    if (reducedMotion) film.dataset.stopped = '1';
    button.addEventListener('click', () => {
      if (film.dataset.stopped) { delete film.dataset.stopped; film.play().catch(() => {}); } else { film.dataset.stopped = '1'; film.pause(); }
      paint();
    });
    paint();
    film.after(button);
    observer.observe(film);
  });
}

/** Światło lampy: idzie za kursorem, na dotyku samo przesuwa się po sali. */
export function initLamp() {
  const scene = document.querySelector('[data-lamp]');
  if (!scene || reducedMotion) return;
  const light = { x: 0.62, y: 0.4 };
  const aim = { ...light };
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let visible = true;
  let used = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) requestAnimationFrame(tick); }).observe(scene);
  if (fine) {
    scene.addEventListener('pointermove', (event) => {
      const rect = scene.getBoundingClientRect();
      used = true;
      aim.x = (event.clientX - rect.left) / rect.width;
      aim.y = (event.clientY - rect.top) / rect.height;
    });
  }
  function tick(now) {
    if (!visible) return;
    if (!used) {
      aim.x = 0.6 + Math.sin(now / 2600) * 0.26;
      aim.y = 0.38 + Math.cos(now / 3400) * 0.1;
    }
    light.x += (aim.x - light.x) * 0.07;
    light.y += (aim.y - light.y) * 0.07;
    scene.style.setProperty('--lx', `${(light.x * 100).toFixed(2)}%`);
    scene.style.setProperty('--ly', `${(light.y * 100).toFixed(2)}%`);
    requestAnimationFrame(tick);
  }
}
