import { onFrame, reducedMotion } from './ruch.js';

const FOCUSABLE = 'a[href], button:not([disabled])';

export function initHeader() {
  const header = document.querySelector('[data-header]');
  onFrame(() => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    return false;
  });
}

export function initDrawer() {
  const drawer = document.querySelector('[data-drawer]');
  const openBtn = document.querySelector('[data-drawer-open]');
  if (!drawer || !openBtn) return;
  const panel = drawer.querySelector('[data-drawer-panel]');
  const outside = ['main', '.site-header', '.site-footer', '[data-mobile-bar]', '.skip-link'].map((s) => document.querySelector(s));
  let timer = 0;

  const open = () => {
    clearTimeout(timer);
    drawer.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    void drawer.offsetWidth;
    drawer.classList.add('is-open');
    panel.querySelector('.drawer__close').focus();
    outside.forEach((el) => el?.setAttribute('inert', ''));
  };
  const close = (restoreFocus = true) => {
    if (!drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    outside.forEach((el) => el?.removeAttribute('inert'));
    timer = setTimeout(() => { drawer.hidden = true; }, reducedMotion ? 0 : 620);
    if (restoreFocus) openBtn.focus();
  };

  openBtn.addEventListener('click', open);
  drawer.querySelectorAll('[data-drawer-close]').forEach((el) => el.addEventListener('click', () => close()));
  drawer.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', () => close(false)));
  drawer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
    if (event.key !== 'Tab') return;
    const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    const edge = event.shiftKey ? items[0] : items.at(-1);
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? items.at(-1) : items[0]).focus();
  });
  window.matchMedia('(min-width: 1241px)').addEventListener('change', (mq) => { if (mq.matches) close(false); });
}

export function initMobileBar() {
  const bar = document.querySelector('[data-mobile-bar]');
  const state = { top: true, rezerwacja: false };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => { state[entry.target.id] = entry.isIntersecting; });
    bar.classList.toggle('is-visible', !state.top && !state.rezerwacja);
  });
  ['top', 'rezerwacja'].map((id) => document.getElementById(id)).filter(Boolean).forEach((el) => observer.observe(el));
}
