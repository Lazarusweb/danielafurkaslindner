/* ================================================================
   LANGUAGE / i18n
   ================================================================ */
const i18n = {
  current: localStorage.getItem('lang') || 'de',

  apply(lang) {
    this.current = lang;
    document.documentElement.lang = lang === 'de' ? 'de-DE' : 'en-GB';
    localStorage.setItem('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const val = translations[lang][key] ?? translations['de'][key];
      if (val !== undefined) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      const val = translations[lang][key] ?? translations['de'][key];
      if (val !== undefined) el.placeholder = val;
    });

    document.querySelectorAll('[data-i18n-option]').forEach(el => {
      const key = el.dataset.i18nOption;
      const val = translations[lang][key] ?? translations['de'][key];
      if (val !== undefined) el.textContent = val;
    });

    // Lang toggle label shows the OTHER language
    document.querySelectorAll('.js-lang-toggle').forEach(btn => {
      btn.textContent = translations[lang]['nav.lang'];
      btn.setAttribute('aria-label', lang === 'de' ? 'Switch to English' : 'Zu Deutsch wechseln');
    });

    // Update active state on desktop pills
    document.querySelectorAll('[data-lang]').forEach(el => {
      el.classList.toggle('is-active', el.dataset.lang === lang);
    });

    // Re-run number counter with correct labels
    renderStats(lang);
  },

  toggle() {
    this.apply(this.current === 'de' ? 'en' : 'de');
  }
};

/* ================================================================
   NAVIGATION — scroll behaviour + hide-on-scroll-down
   ================================================================ */
function initNav() {
  const nav = document.getElementById('site-nav');
  let lastY = window.scrollY;

  const update = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 60);
    nav.classList.toggle('is-hidden', y > lastY && y > 200);
    lastY = y;
  };

  window.addEventListener('scroll', update, { passive: true });
  update(); // set correct state on first paint
}

/* ================================================================
   MOBILE MENU
   ================================================================ */
function initMobileMenu() {
  const btn = document.getElementById('menu-toggle');
  const overlay = document.getElementById('mobile-menu');
  if (!btn || !overlay) return;

  const open = () => {
    overlay.classList.add('is-open');
    btn.classList.add('is-active');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    overlay.classList.remove('is-open');
    btn.classList.remove('is-active');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  btn.addEventListener('click', () =>
    overlay.classList.contains('is-open') ? close() : open()
  );

  overlay.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('click', close);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });
}

/* ================================================================
   SMOOTH SCROLL (respects reduced-motion)
   ================================================================ */
function initSmoothScroll() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('site-nav');

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = (nav?.offsetHeight ?? 80) + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
    });
  });
}

/* ================================================================
   SCROLL REVEAL (IntersectionObserver)
   ================================================================ */
function initScrollReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ================================================================
   PARALLAX — hero background only
   ================================================================ */
function initParallax() {
  const bg = document.querySelector('.hero__bg');
  if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    requestAnimationFrame(() => {
      bg.style.transform = `translateY(${window.scrollY * 0.32}px)`;
      ticking = false;
    });
    ticking = true;
  }, { passive: true });
}

/* ================================================================
   ANIMATED NUMBER COUNTER (stats strip)
   ================================================================ */
function renderStats(lang) {
  // Already handled by i18n for labels; numbers are static text
}

function initStatsCounter() {
  const strip = document.querySelector('.stats-strip');
  if (!strip) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.stat__number[data-target]').forEach(el => {
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        let start = 0;
        const dur = 1200;
        const step = 16;
        const inc = target / (dur / step);
        const timer = setInterval(() => {
          start = Math.min(start + inc, target);
          el.textContent = Math.floor(start) + suffix;
          if (start >= target) clearInterval(timer);
        }, step);
      });
      io.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  io.observe(strip);
}

/* ================================================================
   CONTACT FORM
   ================================================================ */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successBox = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const lang = i18n.current;
    const t = translations[lang];
    let valid = true;

    // Clear previous errors
    form.querySelectorAll('.form-error').forEach(el => (el.textContent = ''));

    const nameEl    = form.querySelector('#field-name');
    const emailEl   = form.querySelector('#field-email');
    const messageEl = form.querySelector('#field-message');
    const tourEl    = form.querySelector('#field-tour');

    if (!nameEl.value.trim()) {
      form.querySelector('#error-name').textContent = t['form.error.name'];
      valid = false;
    }
    if (!emailEl.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
      form.querySelector('#error-email').textContent = t['form.error.email'];
      valid = false;
    }
    if (!messageEl.value.trim()) {
      form.querySelector('#error-message').textContent = t['form.error.message'];
      valid = false;
    }

    if (!valid) return;

    const tour = tourEl?.value || '';
    const subject = encodeURIComponent(`Anfrage: ${tour || 'Stadtführung'} – ${nameEl.value.trim()}`);
    const body = encodeURIComponent(
      `Name: ${nameEl.value.trim()}\nE-Mail: ${emailEl.value.trim()}\nTour: ${tour || '–'}\n\nNachricht:\n${messageEl.value.trim()}`
    );

    window.location.href = `mailto:danielafurcas@hotmail.de?subject=${subject}&body=${body}`;

    // Show success feedback
    if (successBox) {
      successBox.hidden = false;
      successBox.querySelector('.success-title').textContent = t['form.success.title'];
      successBox.querySelector('.success-text').textContent = t['form.success.text'];
    }
    form.reset();
  });
}

/* ================================================================
   INIT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Apply stored language on load
  i18n.apply(i18n.current);

  initNav();
  initMobileMenu();
  initSmoothScroll();
  initScrollReveal();
  initParallax();
  initStatsCounter();
  initContactForm();

  // Language toggle buttons
  document.querySelectorAll('.js-lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => i18n.toggle());
  });
});
