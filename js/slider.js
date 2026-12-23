document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;


  // 1. Плавный переход и подсветка контейнера по клику на слайдер и мобильное меню
  const menuBtn = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-close-btn');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-backdrop');

  function setMobileMenu(open) {
    if (!drawer || !backdrop || !menuBtn) return;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    menuBtn.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-locked', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    backdrop.setAttribute('aria-hidden', String(!open));
  }

  const anchorLinks = document.querySelectorAll('.slider-list-animation a[href^="#"], .mobile-nav-item[href^="#"], .mobile-drawer-footer a[href^="#"]');
  const downloadBoxes = document.querySelectorAll('.download-box');

  anchorLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      const target = id && id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;

      e.preventDefault();
      if (drawer?.classList.contains('is-open')) setMobileMenu(false);

      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      downloadBoxes.forEach((box) => box.classList.remove('is-highlighted'));
      target.classList.add('is-highlighted');

      window.setTimeout(() => target.classList.remove('is-highlighted'), 1800);
    });
  });

  // 2. Переключение темы День / Ночь
  const themeBtn = document.getElementById('theme-btn');
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  }

  function updateThemeIcon() {
    if (!themeBtn) return;
    themeBtn.textContent = root.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
  }
  updateThemeIcon();

  themeBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon();
  });


  // 3. Закрытие верхней LIVE-панели
  const liveBar = document.getElementById('live-bar');
  const liveCloseBtn = document.getElementById('live-bar-close-btn');
  liveCloseBtn?.addEventListener('click', () => {
    if (liveBar) liveBar.hidden = true;
  });

  // 4. Mobile & Tablet Navigation Drawer
  menuBtn?.addEventListener('click', () => setMobileMenu(!drawer?.classList.contains('is-open')));
  closeBtn?.addEventListener('click', () => setMobileMenu(false));
  backdrop?.addEventListener('click', () => setMobileMenu(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) setMobileMenu(false);
  });

  // 5. Эффект волны (Ripple) при нажатии на кнопки
  document.querySelectorAll('.ripple-target').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const circle = document.createElement('span');
      const diameter = Math.max(rect.width, rect.height);
      const radius = diameter / 2;

      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');

      const existing = btn.querySelector('.ripple');
      if (existing) existing.remove();
      btn.appendChild(circle);
    });
  });

  // 6. Плавное появление блоков при прокрутке
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => entry.target.classList.add('is-visible'), index * 60);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 7. Раздельные hover-анимации: бейдж и заголовок внутри .download-box
  document.querySelectorAll('.download-box').forEach((box) => {
    const badge = box.querySelector('.pill-badge');
    const title = box.querySelector('.card-title');

    badge?.addEventListener('mouseenter', () => box.classList.add('badge-hover'));
    badge?.addEventListener('mouseleave', () => box.classList.remove('badge-hover'));
    title?.addEventListener('mouseenter', () => box.classList.add('title-hover'));
    title?.addEventListener('mouseleave', () => box.classList.remove('title-hover'));
  });
});
