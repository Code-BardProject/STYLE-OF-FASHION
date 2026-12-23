import ru from './ru.js';
import hy from './hy.js';
import en from './en.js';

export const TRANSLATIONS = { ru, hy, en };
export const DEFAULT_LANG = 'ru';

const root = document.documentElement;
let footerDateEl = null;

export function updateFooterDate(lang = root.getAttribute('lang') || DEFAULT_LANG) {
  if (!footerDateEl) return;
  const dict = TRANSLATIONS[lang] || TRANSLATIONS[DEFAULT_LANG];
  footerDateEl.textContent = new Intl.DateTimeFormat(dict.locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export function applyLanguage(lang, animate = true) {
  const code = TRANSLATIONS[lang] ? lang : DEFAULT_LANG;
  const dict = TRANSLATIONS[code];

  root.setAttribute('lang', code);
  localStorage.setItem('lang', code);
  document.title = dict.page_title;

  if (animate) {
    document.body.classList.remove('lang-switching');
    void document.body.offsetWidth;
    document.body.classList.add('lang-switching');
    window.setTimeout(() => document.body.classList.remove('lang-switching'), 380);
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key] !== undefined) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key && dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
  });

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key && dict[key] !== undefined) el.setAttribute('title', dict[key]);
  });

  document.querySelectorAll('.lang-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.getAttribute('data-lang') === code);
  });

  updateFooterDate(code);
}

function typeText(el, text, speed = 40, done) {
  el.textContent = '';
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) {
      setTimeout(tick, speed);
    } else {
      done?.();
    }
  };
  tick();
}

export function initI18n() {
  footerDateEl = document.getElementById('footer-date');

  const savedLang = localStorage.getItem('lang') || root.getAttribute('lang') || DEFAULT_LANG;
  applyLanguage(savedLang, false);

  // Эффект «печатной машинки»: сначала заголовок, затем описание
  const titleEl = document.querySelector('[data-i18n="hero_title"]');
  const descEl = document.querySelector('[data-i18n="hero_desc"]');
  if (titleEl && descEl) {
    const titleText = titleEl.textContent;
    const descText = descEl.textContent;
    descEl.textContent = '';
    typeText(titleEl, titleText, 50, () => typeText(descEl, descText, 22));
  }

  // При скролле: сначала «Выберите вашу платформу», затем подзаголовок
  const headingEl = document.querySelector('.section-heading');
  const secTitleEl = headingEl?.querySelector('[data-i18n="section_title"]');
  const secSubEl = headingEl?.querySelector('[data-i18n="section_subtitle"]');
  if (headingEl && secTitleEl && secSubEl) {
    const secTitleText = secTitleEl.textContent;
    const secSubText = secSubEl.textContent;
    secSubEl.textContent = '';

    const headingObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            headingObserver.disconnect();
            typeText(secTitleEl, secTitleText, 55, () => typeText(secSubEl, secSubText, 18));
          }
        });
      },
      { threshold: 0.4 }
    );
    headingObserver.observe(headingEl);
  }

  document.querySelectorAll('.lang-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      applyLanguage(pill.getAttribute('data-lang') || DEFAULT_LANG, true);
    });
  });

  // Ежеминутная проверка даты (обновление в полночь)
  setInterval(() => updateFooterDate(), 60 * 1000);
}
