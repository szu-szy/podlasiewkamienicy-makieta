export function initLightbox() {
  const dialog = document.querySelector('[data-lightbox]');
  const buttons = [...document.querySelectorAll('[data-gallery] .gallery__btn')];
  if (!dialog || !buttons.length || typeof dialog.showModal !== 'function') return;
  const img = dialog.querySelector('[data-lightbox-img]');
  const caption = dialog.querySelector('[data-lightbox-caption]');
  let current = 0;
  let opener = null;

  const show = (index) => {
    current = (index + buttons.length) % buttons.length;
    const btn = buttons[current];
    const thumb = btn.querySelector('img');
    img.src = btn.dataset.full;
    img.width = Number(thumb.getAttribute('width'));
    img.height = Number(thumb.getAttribute('height'));
    img.alt = thumb.alt;
    caption.textContent = `${thumb.alt} (${current + 1} z ${buttons.length})`;
  };

  buttons.forEach((btn, index) => btn.addEventListener('click', () => {
    opener = btn;
    show(index);
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }));

  dialog.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => show(current + 1));
  dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.classList.contains('lightbox__inner')) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    opener?.focus();
  });
}
