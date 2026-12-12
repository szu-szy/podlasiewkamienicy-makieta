export function initTabs() {
  const photos = document.querySelectorAll('[data-menu-stage] img');
  document.querySelectorAll('[data-tabs]').forEach((wrapper) => {
    wrapper.querySelectorAll('.dish-list').forEach((list) => [...list.children].forEach((dish, i) => dish.style.setProperty('--i', i)));
    const tabs = [...wrapper.querySelectorAll('[role="tab"]')];
    const select = (tab, focus = true) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        panel.hidden = !selected;
        if (selected) {
          photos.forEach((photo) => photo.classList.toggle('is-active', photo.dataset.for.split(' ').includes(panel.id)));
          panel.classList.remove('is-entering');
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
      });
      if (focus) tab.focus();
      const list = tab.parentElement;
      list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (event) => {
        const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (event.key in moves) {
          event.preventDefault();
          select(tabs[(index + moves[event.key] + tabs.length) % tabs.length]);
        } else if (event.key === 'Home') {
          event.preventDefault();
          select(tabs[0]);
        } else if (event.key === 'End') {
          event.preventDefault();
          select(tabs[tabs.length - 1]);
        }
      });
    });
  });
}
