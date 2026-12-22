(() => {
  const trigger = document.querySelector('.mobile-note');
  const menu = document.getElementById('primary-nav');
  const support = document.querySelector('.nav-support');
  if (!trigger || !menu) return;
  function closeMenu() {
    menu.classList.remove('menu-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (support) support.open = false;
  }
  trigger.addEventListener('click', () => {
    const open = menu.classList.toggle('menu-open');
    trigger.setAttribute('aria-expanded', String(open));
    if (!open && support) support.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (support?.open) { support.open = false; support.querySelector('summary').focus(); }
      else if (menu.classList.contains('menu-open')) { closeMenu(); trigger.focus(); }
    }
  });
  document.addEventListener('click', event => {
    if (support?.open && !support.contains(event.target)) support.open = false;
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  window.matchMedia('(min-width: 1051px)').addEventListener('change', closeMenu);
})();
