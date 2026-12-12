import { clamp, onFrame, reducedMotion, smooth, span } from './ruch.js';

const all = (selector) => [...document.querySelectorAll(selector)];

/** Dzieli tekst na słowa, zachowując twarde spacje (nierozdzielne pary zostają razem). */
const wordsOf = (element) => element.textContent.trim().split(/[ \n]+/);

function splitTitle(title) {
  title.replaceChildren(...wordsOf(title).flatMap((word, i) => {
    const outer = document.createElement('span');
    const inner = document.createElement('i');
    outer.className = 'w';
    inner.textContent = word;
    inner.style.setProperty('--i', i);
    outer.append(inner);
    return i ? [' ', outer] : [outer];
  }));
}

/** Tytuły, zdjęcia i bloki wchodzą, gdy pojawią się w kadrze. */
export function initReveal() {
  const targets = all('[data-reveal]');
  if (!reducedMotion) {
    const titles = all('.section-title, .hero__title, .page-title');
    titles.forEach(splitTitle);
    const clips = all('.breakfast__img, .story__photo, .deli__photo--main, .deli__thumbs img, .menu__pic, .events-hall__inset, .booking__photo, .map__link, [data-clip]');
    clips.forEach((el) => el.classList.add('fx-clip'));
    all('.breakfast__img--2, .story__photo--2, .deli__thumbs img:last-child, .menu__pic:last-child').forEach((el) => el.style.setProperty('--d', '0.18s'));
    targets.push(...titles.filter((title) => !title.matches('.hero__title, .page-title')), ...clips);
  }
  targets.push(...all('.menu__card, [data-rows]'));
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    observer.unobserve(entry.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  targets.forEach((target) => observer.observe(target));
  revealHeroTitle();
}

function revealHeroTitle() {
  const title = document.querySelector('.hero__title, .page-title');
  if (!title) return;
  const show = () => {
    if (document.documentElement.classList.contains('hero-waits')) return;
    title.classList.add('is-in');
    watcher.disconnect();
  };
  const watcher = new MutationObserver(show);
  watcher.observe(document.documentElement, { attributeFilter: ['class'] });
  setTimeout(show, title.matches('.page-title') ? 420 : 0);
}

/** Głębia: zdjęcie porusza się wolniej niż jego ramka, a kolaże rozjeżdżają się w swoim tempie. */
export function initDepth() {
  if (reducedMotion) return;
  const framed = all('.hero__photo img, .deli__photo--main img, .story__photo img, .events-hall__inset img, .booking__photo img, .win > img, .win > video')
    .map((el) => ({ el, box: el.parentElement, zoom: 1.16, travel: 0.07 }));
  const hall = document.querySelector('.events-hall__media img');
  const floating = [['.hero__photo--a', -0.07], ['.hero__photo--b', 0.05], ['.story__photo--2', -0.1], ['.menu__pic:last-child', -0.05]]
    .map(([selector, speed]) => ({ el: document.querySelector(selector), speed }))
    .filter(({ el }) => el);
  all('[data-depth]').forEach((el) => floating.push({ el, speed: Number(el.dataset.depth) }));
  [...framed.map((item) => item.el), hall].forEach((el) => el?.classList.add('fx-move'));
  const wide = window.matchMedia('(min-width: 721px)');

  onFrame(() => {
    const vh = window.innerHeight;
    const place = (box) => clamp((box.top + box.height / 2) / vh - 0.5, -0.9, 0.9);
    framed.forEach(({ el, box, zoom, travel }) => {
      const rect = box.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      el.style.transform = `translate3d(0, ${-place(rect) * travel * rect.height}px, 0) scale(${zoom})`;
    });
    const rect = hall?.parentElement.getBoundingClientRect();
    if (rect && rect.bottom > 0 && rect.top < vh) {
      const t = span(vh - rect.top, 0, vh + rect.height * 0.6);
      hall.style.transform = `scale(${1.35 - smooth(t) * 0.35})`;
    }
    floating.forEach(({ el, speed }) => {
      if (!wide.matches) { el.style.translate = ''; return; }
      const parent = el.parentElement.getBoundingClientRect();
      if (parent.bottom < -100 || parent.top > vh + 100) return;
      const base = el.matches('.hero__photo') ? clamp(window.scrollY / vh, 0, 1) : place(parent);
      el.style.translate = `0 ${base * speed * vh}px`;
    });
    return false;
  });
}

/** Zdanie w historii rozjaśnia się słowo po słowie razem ze scrollem. */
export function initWords() {
  const lead = document.querySelector('.story__lead');
  if (!lead || reducedMotion) return;
  const words = wordsOf(lead).map((word) => Object.assign(document.createElement('span'), { textContent: word }));
  lead.classList.add('fx-words');
  lead.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));
  onFrame(() => {
    const top = lead.getBoundingClientRect().top / window.innerHeight;
    const lit = span(0.86 - top, 0, 0.38) * words.length;
    words.forEach((word, i) => word.classList.toggle('is-lit', i < lit));
    return false;
  });
}

// Skąd przylatuje każdy kadr galerii: [x, y] w częściach ekranu, obrót w stopniach
const SCATTER = [[-0.16, 0.3, -5], [0.05, 0.42, 4], [0.2, 0.24, 6], [-0.24, 0.36, 5], [-0.08, 0.5, -4], [0.24, 0.4, -6], [-0.2, 0.46, 6], [0.14, 0.52, -3]];

/** Galeria: rozsypane zdjęcia układają się w siatkę podczas scrolla. */
export function initGalleryAssembly() {
  const grid = document.querySelector('.gallery__grid');
  if (!grid || reducedMotion) return;
  const items = [...grid.children];
  let shown = 0;
  onFrame(() => {
    const vh = window.innerHeight;
    const top = grid.getBoundingClientRect().top;
    const reach = window.innerWidth > 720 ? 1 : 0.45;
    const target = span(vh * 1.02 - top, 0, vh * 0.8);
    const gap = target - shown;
    if (Math.abs(gap) < 0.001 && shown === target) return false;
    shown = Math.abs(gap) < 0.001 ? target : shown + gap * 0.14;
    items.forEach((item, i) => {
      const [x, y, turn] = SCATTER[i % SCATTER.length];
      const rest = 1 - smooth(span(shown, (i % 4) * 0.06, 0.76 + (i % 4) * 0.08));
      item.style.transform = rest ? `translate3d(${x * rest * window.innerWidth * reach}px, ${y * rest * vh * reach}px, 0) rotate(${turn * rest}deg) scale(${1 - rest * 0.18})` : '';
    });
    return true;
  });
}
