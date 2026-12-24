/* ============================================
   CodeBridge Academy — JavaScript (Optimized)
   ============================================ */

/* ============================================
   VALIDATION HELPERS
   ============================================ */
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  // Strip common separators: spaces, hyphens, dots, parentheses, slashes
  const cleaned = phone.replace(/[\s\-\(\)\.\/]/g, '');
  // Rwandan local format: 0788123456 (10 digits starting with 07)
  if (/^07[0-9]{8}$/.test(cleaned)) return true;
  // Rwandan international: +250788123456 (starts with +2507, 12 chars)
  if (/^\+2507[0-9]{8}$/.test(cleaned)) return true;
  // Allow other international numbers with valid country code
  if (/^\+[1-9][0-9]{6,14}$/.test(cleaned)) return true;
  return false;
}

function validateTextOnly(val) {
  // Only letters (Unicode), spaces, hyphens, apostrophes, periods
  // No numbers or special characters like @, #, $, %, etc.
  return /^[\p{L}\s'.\-]+$/u.test(val.trim());
}

function showFieldError(field) {
  const group = field.closest('.form-group');
  if (!group) return;
  group.classList.add('error');
  // Add error message if not already present
  if (!group.querySelector('.field-error')) {
    const msg = document.createElement('span');
    msg.className = 'field-error';
    msg.textContent = field.dataset.errorMsg || 'This field is required';
    // Custom message for specific types
    if (field.type === 'email' && field.value.trim()) {
      msg.textContent = 'Please enter a valid email address';
    } else if (field.type === 'tel' && field.value.trim()) {
      msg.textContent = 'Please enter a valid phone number';
    }
    group.appendChild(msg);
  }
}

function clearFieldError(field) {
  const group = field.closest('.form-group');
  if (!group) return;
  group.classList.remove('error');
  const msg = group.querySelector('.field-error');
  if (msg) msg.remove();
}

function clearGroupError(group) {
  if (!group) return;
  group.classList.remove('error');
  const msg = group.querySelector('.field-error');
  if (msg) msg.remove();
}

function showSubmitError(form, message) {
  if (!form) return;
  let errorEl = form.querySelector('.form-submit-error');
  if (!errorEl) {
    errorEl = document.createElement('div');
    errorEl.className = 'form-submit-error';
    const nav = form.querySelector('.form-navigation');
    if (nav) form.insertBefore(errorEl, nav);
    else form.appendChild(errorEl);
  }
  errorEl.textContent = message || 'An unexpected error occurred. Please try again.';
  errorEl.style.display = 'block';
}

function clearSubmitError(form) {
  if (!form) return;
  const errorEl = form.querySelector('.form-submit-error');
  if (errorEl) {
    errorEl.style.display = 'none';
    errorEl.textContent = '';
  }
}

/* ============================================
   BUTTON LOADING STATE
   ============================================ */
function setButtonLoading(btn, loading) {
  if (!btn) return;
  // Store original innerHTML on first load
  if (!btn._originalHTML) {
    btn._originalHTML = btn.innerHTML;
  }
  if (loading) {
    btn.disabled = true;
    if (!btn.querySelector('.btn-spinner')) {
      btn.classList.add('btn-loading');
      const spinner = document.createElement('span');
      spinner.className = 'btn-spinner';
      const textSpan = document.createElement('span');
      textSpan.className = 'btn-text';
      textSpan.textContent = btn.textContent.trim();
      btn.innerHTML = '';
      btn.appendChild(spinner);
      btn.appendChild(textSpan);
    }
  } else {
    btn.disabled = false;
    btn.classList.remove('btn-loading');
    if (btn._originalHTML) {
      btn.innerHTML = btn._originalHTML;
    }
  }
}

/* ============================================
   PHONE HELPERS (with country code)
   ============================================ */
function getFullPhone(field) {
  // If a country code select exists in the same group, prepend it
  const group = field.closest('.phone-input-group');
  if (group) {
    const codeSelect = group.querySelector('.phone-code-select');
    if (codeSelect && codeSelect.value) {
      const digitsOnly = field.value.replace(/[^0-9]/g, '');
      // If number starts with 0 (local format like 07...), use as-is
      if (digitsOnly.startsWith('0')) return digitsOnly;
      // Otherwise prepend the country code
      return codeSelect.value + digitsOnly;
    }
  }
  return field.value.trim();
}

/* ============================================
   PHONE FORMATTING
   ============================================ */
function formatPhoneInput(input) {
  const start = input.selectionStart || 0;
  const oldVal = input.value;

  // Count raw digits before cursor in old value
  let digitCount = 0;
  for (let i = 0; i < start; i++) {
    if (/[0-9]/.test(oldVal[i])) digitCount++;
  }
  const hadPlus = oldVal.substring(0, start).includes('+');

  // Strip all non-digit, non-plus
  let cleaned = oldVal.replace(/[^0-9+]/g, '');

  // Determine format and apply
  let formatted = '';
  const isRwandanIntl = cleaned.startsWith('+250') && cleaned.length <= 13;
  const isRwandanLocal = cleaned.startsWith('07') && cleaned.length <= 10;

  if (isRwandanIntl) {
    const d = cleaned.slice(1); // remove + for grouping
    formatted = '+' + d.slice(0, 3);
    if (d.length > 3) formatted += ' ' + d.slice(3, 6);
    if (d.length > 6) formatted += ' ' + d.slice(6, 9);
    if (d.length > 9) formatted += ' ' + d.slice(9, 12);
  } else if (isRwandanLocal) {
    formatted = cleaned.slice(0, 4);
    if (cleaned.length > 4) formatted += ' ' + cleaned.slice(4, 7);
    if (cleaned.length > 7) formatted += ' ' + cleaned.slice(7, 10);
  } else {
    // Generic: group every 3 digits
    for (let i = 0; i < cleaned.length; i += 3) {
      if (i > 0 && !(i === 1 && cleaned[0] === '+')) formatted += ' ';
      formatted += cleaned.slice(i, i + 3);
    }
  }

  if (formatted !== oldVal) {
    input.value = formatted;
    let pos;
    if (start >= oldVal.length) {
      // User was typing at the end — place cursor at the end of formatted value
      pos = formatted.length;
    } else {
      // Mid-field edit — use digit-count approach to maintain position
      pos = 0;
      let found = 0;
      while (pos < formatted.length && found < digitCount) {
        if (/[0-9]/.test(formatted[pos])) found++;
        pos++;
      }
      // If cursor was after the + and digitCount is 0, keep at position 1
      if (digitCount === 0 && hadPlus && formatted.startsWith('+')) {
        pos = 1;
      }
    }
    input.setSelectionRange(pos, pos);
  }
}  /* ============================================
     SUPABASE CLIENT INITIALIZATION
     ============================================ */
  const SUPABASE_URL = 'https://siruvivfrinoyudbotko.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpcnV2aXZmcmlub3l1ZGJvdGtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzNjA1MDMsImV4cCI6MjA5NzkzNjUwM30.hxLb3o1YkfSRbrPqHST20ANWkVVbalrE6xplmy8mstU';
  const SUPABASE_EDGE_FN = 'https://siruvivfrinoyudbotko.supabase.co/functions/v1/submit-form';

  document.addEventListener('DOMContentLoaded', () => {

  /* ============================================
     LAZY FORMS — inject modal markup from forms.partial.html
     (registration, survey, quote modals: ~57KB of HTML kept
     out of the critical document payload)
     ============================================ */
  let formsInjected = null;
  function fetchFormsWithRetry(attempts) {
    return fetch('forms.partial.min.html').then(r => {
      if (!r.ok) throw new Error('forms.partial.min.html ' + r.status);
      return r.text();
    }).catch(err => {
      // The service worker can transiently fail a fetch while it is
      // installing/claiming — retry a few times before giving up
      if (attempts > 1) {
        return new Promise(resolve => setTimeout(resolve, 400))
          .then(() => fetchFormsWithRetry(attempts - 1));
      }
      throw err;
    });
  }
  function ensureFormsInjected() {
    if (!formsInjected) {
      formsInjected = fetchFormsWithRetry(3)
        .then(html => {
          const tpl = document.createElement('template');
          tpl.innerHTML = html;
          // Mark injected .reveal elements as revealed immediately —
          // the scroll-reveal observer only wires up once at page load,
          // so late-injected elements would otherwise stay at opacity 0
          tpl.content.querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));
          document.body.appendChild(tpl.content);
        })
        .catch(err => {
          console.error('Failed to load forms:', err);
          formsInjected = null;
          throw err;
        });
    }
    return formsInjected;
  }

  /* ============================================
     SERVICE WORKER REGISTRATION
     ============================================ */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then(reg => {
        console.log('SW registered:', reg);
      }).catch(err => {
        console.log('SW failed:', err);
      });
    });
  }

  /* ============================================
     COUNTDOWN TIMER
     ============================================ */
  function startCountdown() {
    // Registration extended to: December 15, 2026
    const deadline = new Date('2026-12-15T09:00:00').getTime();

    function updateTimer() {
      const now = new Date().getTime();
      const distance = deadline - now;

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);
      const dEl = document.getElementById('countdown-days');
      const hEl = document.getElementById('countdown-hours');
      const mEl = document.getElementById('countdown-minutes');
      const sEl = document.getElementById('countdown-seconds');

      function updateDigit(el, value) {
        if (!el) return;
        const padded = String(value).padStart(2, '0');
        if (el.textContent !== padded) {
          el.textContent = padded;
        }
      }

      updateDigit(dEl, days);
      updateDigit(hEl, hours);
      updateDigit(mEl, minutes);
      updateDigit(sEl, seconds);

      if (distance < 0) {
        const bar = document.getElementById('announcementBar');
        if (bar) {
          bar.classList.add('expired');
          const cd = document.getElementById('announcementCountdown');
          if (cd) cd.innerHTML = '<span style="color:#F87171;font-weight:700;">Registration Closed</span>';
          // A closed promotion next to a "Register Now" button looks stale:
          // hide the banner once the deadline has passed.
          bar.style.display = 'none';
          const navbar = document.getElementById('navbar');
          if (navbar) navbar.style.top = '0';
        }
        clearInterval(timerInterval);
      }
    }

    const timerInterval = setInterval(updateTimer, 1000);
    updateTimer();
  }

  startCountdown();

  /* ============================================
     ANNOUNCEMENT BAR DISMISSAL
     ============================================ */
  const announcementClose = document.getElementById('announcementClose');
  const announcementBar = document.getElementById('announcementBar');
  if (announcementClose && announcementBar) {
    // Dismissal persists across visits (per browser, via localStorage)
    const ANNOUNCE_KEY = 'cba-announcement-dismissed';
    const dismissAnnouncement = (persist, instant) => {
      announcementBar.classList.add('closed');
      // Adjust navbar top if needed
      const navbar = document.getElementById('navbar');
      if (navbar) {
        navbar.style.top = '0';
      }
      if (instant) {
        announcementBar.style.display = 'none';
      } else {
        setTimeout(() => {
          announcementBar.style.display = 'none';
        }, 400);
      }
      if (persist) {
        try { localStorage.setItem(ANNOUNCE_KEY, '1'); } catch (e) { /* storage unavailable */ }
      }
    };
    let announcementDismissed = false;
    try { announcementDismissed = localStorage.getItem(ANNOUNCE_KEY) === '1'; } catch (e) { /* storage unavailable */ }
    if (announcementDismissed) {
      dismissAnnouncement(false, true);
    } else {
      announcementClose.addEventListener('click', () => dismissAnnouncement(true, false));
    }
  }

  /* ============================================
     CSS MEDIA-SWAP (CSP-safe progressive loading)
     Stylesheets ship with media="print" so they don't block first
     paint; this flips them to media="all" once the document is
     parsed. Replaces the old inline onload= handlers so the site
     can ship a strict Content-Security-Policy without them.
     ============================================ */
  document.querySelectorAll('link[rel="stylesheet"][media="print"]').forEach(link => {
    link.media = 'all';
  });

  /* ============================================
     RUNTIME DUPLICATION (keeps the HTML payload light)
     1. Testimonial ticker: the marquee CSS animation loops by
        translating the track -50%, which needs the four review
        cards to exist twice — clone them at runtime.
     2. Map basemap tiles: five decorative Carto tiles are
        generated here so the HTML only ships the first one.
     ============================================ */
  // Build the looping copy just before the marquee is visible. Observe the
  // stationary wrapper because the animated track itself moves offscreen.
  const marqueeObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const track = target.firstElementChild;
      if (isIntersecting && !track.dataset.loopReady) {
        const copy = document.createDocumentFragment();
        for (const item of track.children) {
          const clone = item.cloneNode(true);
          clone.inert = true;
          copy.appendChild(clone);
        }
        track.appendChild(copy);
        track.dataset.loopReady = 'true';
      }
      track.style.animationPlayState = isIntersecting ? '' : 'paused';
    }
  }, { rootMargin: '300px 0px' });
  document.querySelectorAll('.dreelio-ticker-track, [data-sdev-marquee] .sdev-services-track, [data-tech-track]').forEach(track => {
    track.style.animationPlayState = 'paused';
    marqueeObserver.observe(track.parentElement);
  });
  const tilesGrid = document.getElementById('mapTilesGrid');
  if (tilesGrid && tilesGrid.children.length === 1) {
    const proto = tilesGrid.querySelector('img');
    if (proto) {
      let tilesHtml = '';
      [19121, 19122].forEach(x => {
        tilesHtml += `<img src="https://cartodb-basemaps-a.global.ssl.fastly.net/light_all/15/${x}/16837.png" alt="" width="256" height="256" loading="lazy">`;
      });
      [19120, 19121, 19122].forEach(x => {
        tilesHtml += `<img src="https://cartodb-basemaps-a.global.ssl.fastly.net/light_all/15/${x}/16838.png" alt="" width="256" height="256" loading="lazy">`;
      });
      proto.insertAdjacentHTML('afterend', tilesHtml);
    }
  }
  const editorGutter = document.querySelector('.editor-gutter');
  if (editorGutter && !editorGutter.children.length) {
    editorGutter.innerHTML = Array.from({ length: 15 }, (_, i) => `<span>${i + 1}</span>`).join('');
  }

  /* ============================================
     MOBILE SLIDE-IN MENU — injected at runtime so the hidden
     menu markup stays out of the HTML payload. The burger button
     only works with JS, so there is no no-JS regression.
     Runs BEFORE the menu bindings below resolve their elements.
     ============================================ */
  const navOverlayEl = document.getElementById('navOverlay');
  if (navOverlayEl && !document.getElementById('navMobileMenu')) {
    const MOBILE_LINKS = [
      ['about', 'fa-user', 'About'],
      ['programs', 'fa-graduation-cap', 'Programs'],
      ['software-dev', 'fa-laptop-code', 'Our Services'],
      ['projects', 'fa-diagram-project', 'Projects'],
      ['why-us', 'fa-circle-check', 'Why Us'],
      ['internships', 'fa-briefcase', 'Internships'],
      ['why-qualexas', 'fa-magnifying-glass-chart', 'Qualexas'],
      ['tech-stack', 'fa-layer-group', 'Tech Stack'],
      ['contact', 'fa-envelope', 'Contact']
    ];
    // Detail pages live outside the one-page anchors, so they need their own
    // entries in the drawer; without these, phone users cannot reach them.
    const MOBILE_PAGE_LINKS = [
      ['software-development.html', 'fa-laptop-code', 'Software Development'],
      ['training.html', 'fa-graduation-cap', 'Training Programs'],
      ['internships.html', 'fa-briefcase', 'Internship Program'],
      ['projects.html', 'fa-diagram-project', 'Project Portfolio']
    ];
    navOverlayEl.insertAdjacentHTML('afterend', `
      <div class="nav-mobile-menu" id="navMobileMenu">
        <div class="nav-mobile-header">
          <img src="assets/images/Horizontal_logo.webp" alt="CodeBridge Academy" width="150" height="34">
          <button type="button" class="nav-mobile-close" id="navMobileClose" aria-label="Close menu">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="nav-mobile-links">
          ${MOBILE_LINKS.map(([id, icon, label]) => `<a href="#${id}" class="nav-mobile-link" data-section="${id}"><i class="fa-solid ${icon}"></i> ${label}</a>`).join('\n          ')}
          <div class="nav-mobile-group-label">Pages</div>
          ${MOBILE_PAGE_LINKS.map(([href, icon, label]) => `<a href="${href}" class="nav-mobile-link"><i class="fa-solid ${icon}"></i> ${label}</a>`).join('\n          ')}
        </div>
        <div class="nav-mobile-footer">
          <a href="#" class="btn btn-primary btn-lg btn-register nav-mobile-cta">Register Now</a>
        </div>
      </div>`);
  }

  /* ============================================
     THEME TOGGLE
     ============================================ */
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;

  const savedTheme = localStorage.getItem('codebridge-theme') || 'light';
  html.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('codebridge-theme', newTheme);
    updateThemeIcon(newTheme);
  });

  function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    if (icon) {
      icon.className = theme === 'light' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
    }
  }

  /* ============================================
     MOBILE MENU
     ============================================ */
  const navBurger = document.getElementById('navBurger');
  const navOverlay = document.getElementById('navOverlay');
  const navMobileMenu = document.getElementById('navMobileMenu');
  const navMobileClose = document.getElementById('navMobileClose');
  const navMobileLinks = document.querySelectorAll('.nav-mobile-link');

  function openMobileMenu() {
    navBurger.classList.add('active');
    navBurger.setAttribute('aria-expanded', 'true');
    navOverlay.classList.add('active');
    navMobileMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    navBurger.classList.remove('active');
    navBurger.setAttribute('aria-expanded', 'false');
    navOverlay.classList.remove('active');
    navMobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (navBurger) {
    navBurger.addEventListener('click', () => {
      const isOpen = navMobileMenu.classList.contains('active');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeMobileMenu);
  }

  if (navMobileClose) {
    navMobileClose.addEventListener('click', closeMobileMenu);
  }

  navMobileLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      closeMobileMenu();
      if (targetSection) {
        setTimeout(() => {
          targetSection.scrollIntoView({ behavior: 'smooth' });
        }, 350);
      }
    });
  });

  /* ============================================
     TUBELIGHT NAVBAR — Active Tab + Scroll Spy
     ============================================ */
  const tubelightNav = document.getElementById('tubelightNav');
  const tubelightItems = document.querySelectorAll('.dreelio-pill-link');
  const tubelightIndicator = document.getElementById('tubelightIndicator');
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');
  const sections = document.querySelectorAll('section[id], div[id="about"]');

  // Move indicator to active tab
  function moveIndicator(item) {
    if (!item || !tubelightIndicator) return;
    const navRect = tubelightNav.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    tubelightIndicator.style.left = (itemRect.left - navRect.left) + 'px';
    tubelightIndicator.style.width = itemRect.width + 'px';
  }

  // Set active tab
  function setActiveTab(sectionId) {
    let targetItem = null;
    tubelightItems.forEach(item => {
      const isActive = item.dataset.section === sectionId;
      item.classList.toggle('active', isActive);
      if (isActive) targetItem = item;
    });
    if (targetItem) moveIndicator(targetItem);
    // Also highlight active mobile link
    navMobileLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.section === sectionId);
    });
  }

  // Click handlers for nav items
  tubelightItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('href');
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }
      setActiveTab(item.dataset.section);
    });
  });

  // Scroll spy + navbar background
  let ticking = false;

  function updateScrollState() {
    const scrollY = window.scrollY;

    // Navbar background
    navbar.classList.toggle('scrolled', scrollY > 50);

    // Back to top
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 500);

    // Active section detection
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      if (scrollY >= sectionTop - 150) {
        current = section.getAttribute('id');
      }
    });

    if (current) setActiveTab(current);

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollState);
      ticking = true;
    }
  }, { passive: true });

  // Position indicator on load and resize
  window.addEventListener('load', () => {
    const activeItem = document.querySelector('.dreelio-pill-link.active');
    if (activeItem) moveIndicator(activeItem);
  });

  window.addEventListener('resize', () => {
    const activeItem = document.querySelector('.dreelio-pill-link.active');
    if (activeItem) moveIndicator(activeItem);
  });

  // Initial indicator position
  setTimeout(() => {
    const activeItem = document.querySelector('.dreelio-pill-link.active');
    if (activeItem) moveIndicator(activeItem);
  }, 100);

  /* ============================================
     BACK TO TOP CLICK HANDLER
     ============================================ */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============================================
     INTERSECTION OBSERVER (Scroll Reveal)
     Matches Sample's Reveal component: margin '-60px', once: true
     ============================================ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  // Small delay to ensure initial state is set before observing
  setTimeout(() => {
    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children');
    // Reduced motion: reveal everything immediately (CSS also disables
    // the transforms/animations, so nothing shifts or hides).
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealEls.forEach(el => el.classList.add('revealed'));
      return;
    }
    revealEls.forEach(el => {
      revealObserver.observe(el);
    });
  }, 100);

  // About section — Lenis smooth scroll handles background transitions
  // Each .about-panel is sticky and stacks on scroll

  /* ============================================
     ANIMATED COUNTERS
     ============================================ */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counters = entry.target.querySelectorAll('.stat-number');
        counters.forEach(counter => {
          const targetText = counter.textContent.trim();
          const suffix = targetText.includes('+') ? '+' : '';
          const target = parseInt(targetText.replace(/\+/g, '').replace(/%/g, ''));
          const isPercent = targetText.includes('%');
          const duration = 2000;
          const startTime = performance.now();
          
          const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            
            if (isPercent) {
              counter.textContent = current + '%';
            } else {
              counter.textContent = current + suffix;
            }
            
            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              counter.textContent = targetText;
            }
          };
          requestAnimationFrame(updateCounter);
        });
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    counterObserver.observe(heroStats);
  }

  // Projects counter
  const projectCounterRow = document.querySelector('.project-counter-row');
  if (projectCounterRow) {
    counterObserver.observe(projectCounterRow);
  }

  /* ============================================
     SURVEY MODAL — all modal wiring lives in initSurveyModal();
     markup is lazy-injected on demand (see ensureFormsInjected)
     ============================================ */
  let surveyInitialized = false;
  let openSurveyRef = null;

  function initSurveyModal() {
  const surveyModal = document.getElementById('surveyModal');
  const surveyFloatBtn = document.getElementById('surveyFloatBtn');
  const openSurveyBtn = document.getElementById('openSurveyBtn');
  const surveyCloseBtn = document.getElementById('surveyCloseBtn');
  const surveyCloseSuccessBtn = document.getElementById('surveyCloseSuccessBtn');
  const surveyForm = document.getElementById('surveyForm');
  const surveySteps = document.querySelectorAll('.survey-step');
  const surveyIndicators = document.querySelectorAll('.survey-step-indicator');
  const surveyProgressBar = document.getElementById('surveyProgressBar');
  const surveyPrevBtn = document.getElementById('surveyPrevBtn');
  const surveyNextBtn = document.getElementById('surveyNextBtn');
  const surveySubmitBtn = document.getElementById('surveySubmitBtn');
  const surveySuccess = document.getElementById('surveySuccess');
  const surveyModalContent = document.getElementById('surveyModalContent');

  let surveyCurrentStep = 1;
  const surveyTotalSteps = surveySteps.length;

  function openSurvey() {
    surveyModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    surveyCurrentStep = 1;
    surveySuccess.style.display = 'none';
    surveyForm.style.display = 'block';
    surveyModal.querySelector('.modal-header').style.display = 'block';
    surveyModal.querySelector('.survey-progress-container').style.display = 'block';
    surveyModal.querySelector('.form-navigation').style.display = 'flex';
    updateSurveyStep(1);
  }

  function closeSurvey() {
    surveyModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateSurveyStep(step) {
    surveyCurrentStep = step;
    surveySteps.forEach(s => s.classList.toggle('active', parseInt(s.dataset.step) === surveyCurrentStep));
    surveyIndicators.forEach((indicator, index) => {
      indicator.classList.toggle('active', index + 1 === surveyCurrentStep);
      indicator.classList.toggle('completed', index + 1 < surveyCurrentStep);
    });
    const progressPct = surveyTotalSteps > 1 ? ((surveyCurrentStep - 1) / (surveyTotalSteps - 1)) * 100 : 0;
    surveyProgressBar.style.width = `${progressPct}%`;
    surveyPrevBtn.style.display = surveyCurrentStep === 1 ? 'none' : 'flex';
    surveyNextBtn.style.display = surveyCurrentStep === surveyTotalSteps ? 'none' : 'flex';
    surveySubmitBtn.style.display = surveyCurrentStep === surveyTotalSteps ? 'flex' : 'none';
  }

  function validateSurveyStep(step) {
    const currentSurveyStep = surveySteps[step - 1];
    const fields = currentSurveyStep.querySelectorAll('input[required], select[required], textarea[required]');
    let valid = true;
    let firstErrorField = null;

    fields.forEach(f => {
      const isRadio = f.type === 'radio';
      const isCheckbox = f.type === 'checkbox';
      const isEmail = f.type === 'email';
      const isTel = f.type === 'tel';
      let isFilled = false;

      if (isRadio) {
        isFilled = currentSurveyStep.querySelector(`input[name="${f.name}"]:checked`);
        if (!isFilled) {
          f.closest('.form-group').classList.add('error');
          if (!firstErrorField) firstErrorField = f.closest('.form-group');
        } else {
          clearGroupError(f.closest('.form-group'));
        }
        if (!isFilled) valid = false;
      } else if (isCheckbox) {
        isFilled = currentSurveyStep.querySelectorAll(`input[name="${f.name}"]:checked`).length > 0;
        if (!isFilled) {
          f.closest('.form-group').classList.add('error');
          if (!firstErrorField) firstErrorField = f.closest('.form-group');
        } else {
          clearGroupError(f.closest('.form-group'));
        }
        if (!isFilled) valid = false;
      } else {
        const val = f.value.trim();
        if (val) {
          if (isEmail && !validateEmail(val)) {
            f.dataset.errorMsg = 'Please enter a valid email address';
            showFieldError(f);
            if (!firstErrorField) firstErrorField = f;
            valid = false;
            return;
          }
        if (isTel && !validatePhone(getFullPhone(f))) {
          f.dataset.errorMsg = 'Please enter a valid phone number';
          showFieldError(f);
          if (!firstErrorField) firstErrorField = f;
          valid = false;
          return;
        }
        if (f.dataset.textonly !== undefined && !validateTextOnly(val)) {
          f.dataset.errorMsg = 'Please enter letters and spaces only (no numbers or special characters)';
          showFieldError(f);
          if (!firstErrorField) firstErrorField = f;
          valid = false;
          return;
        }
          isFilled = true;
        }
        if (isFilled) {
          clearFieldError(f);
        } else {
          f.dataset.errorMsg = '';
          showFieldError(f);
          if (!firstErrorField) firstErrorField = f;
          valid = false;
        }
      }
    });

    // Scroll to first error
    if (!valid && firstErrorField) {
      const scrollTarget = firstErrorField.closest('.form-group') || firstErrorField;
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return valid;
  }

  // Attach real-time validation to all survey fields (with deduplication)
  surveySteps.forEach(s => {
    const fields = s.querySelectorAll('input[required], select[required], textarea[required]');
    fields.forEach(f => {
      if (f._validationAttached) return;
      f._validationAttached = true;
      const eventType = f.type === 'radio' || f.type === 'checkbox' || f.tagName === 'SELECT' ? 'change' : 'blur';
      f.addEventListener(eventType, () => {
        if (f.closest('.survey-step.active')) {
          if (f.type === 'email' && f.value.trim() && !validateEmail(f.value.trim())) {
            f.dataset.errorMsg = 'Please enter a valid email address';
            showFieldError(f);
          } else if (f.type === 'tel' && f.value.trim() && !validatePhone(getFullPhone(f))) {
            f.dataset.errorMsg = 'Please enter a valid phone number';
            showFieldError(f);
          } else if (f.dataset.textonly !== undefined && f.value.trim() && !validateTextOnly(f.value.trim())) {
            f.dataset.errorMsg = 'Please enter letters and spaces only (no numbers or special characters)';
            showFieldError(f);
          } else if (f.value.trim() || f.type === 'radio' || f.type === 'checkbox') {
            clearFieldError(f);
          }
        }
      });
      if (f.type === 'text' || f.type === 'email' || f.type === 'tel' || f.tagName === 'TEXTAREA') {
        f.addEventListener('input', () => {
          clearFieldError(f);
        });
      }
    });
  });

  const openSurveyMobile = (e) => {
    e.preventDefault();
    openSurvey();
  };

  if (surveyCloseBtn) {
    surveyCloseBtn.addEventListener('click', closeSurvey);
  }
  if (surveyCloseSuccessBtn) {
    surveyCloseSuccessBtn.addEventListener('click', closeSurvey);
  }

  // Survey success "Learn More" link
  const surveySuccessLearn = document.getElementById('surveySuccessLearn');
  if (surveySuccessLearn) {
    surveySuccessLearn.addEventListener('click', (e) => {
      e.preventDefault();
      closeSurvey();
      document.getElementById('why-qualexas').scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (surveyNextBtn) {
    surveyNextBtn.addEventListener('click', () => {
      if (validateSurveyStep(surveyCurrentStep)) {
        updateSurveyStep(surveyCurrentStep + 1);
      }
    });
  }

  if (surveyPrevBtn) {
    surveyPrevBtn.addEventListener('click', () => updateSurveyStep(surveyCurrentStep - 1));
  }

  if (surveyForm) {
    surveyForm.addEventListener('submit', async e => {
      e.preventDefault();
      clearSubmitError(surveyForm);
      if (!validateSurveyStep(surveyCurrentStep)) return;
      setButtonLoading(surveySubmitBtn, true);

      const formData = new FormData(surveyForm);
      const data = {
        full_name: formData.get('surveyFullName'),
        email: formData.get('surveyEmail'),
        phone_code: formData.get('surveyPhoneCode'),
        phone: formData.get('surveyPhone') || null,
        institution: formData.get('surveyInstitution'),
        district: formData.get('surveyDistrict'),
        institution_type: formData.get('surveyInstType'),
        occupation: formData.get('surveyOccupation'),
        s2q1: formData.get('s2q1'),
        s2q2: formData.getAll('s2q2'),
        s2q3: formData.get('s2q3'),
        s2q4: formData.get('s2q4'),
        s3q1: formData.get('s3q1'),
        s3q2: formData.get('s3q2'),
        s3q3: formData.getAll('s3q3'),
        s4q1: formData.get('s4q1'),
        s4q2: formData.getAll('s4q2'),
        s4q3: formData.get('s4q3'),
        s5q1: formData.getAll('s5q1'),
        s5q2: formData.get('s5q2'),
        s6q1: formData.get('s6q1'),
        s6q2: formData.getAll('s6q2'),
        s7q1: formData.get('s7q1') || null
      };

      try {
        const response = await fetch(SUPABASE_EDGE_FN, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
          },
          body: JSON.stringify({
            form_type: 'survey',
            data: data
          })
        });

        if (!response.ok) {
          let errText = await response.text();
          try {
            const errJson = JSON.parse(errText);
            errText = errJson.error?.message || errJson.message || errText;
          } catch (_err) {}
          console.error('Submit error:', errText);
          showSubmitError(surveyForm, `Submission failed: ${errText}`);
          return;
        }

        surveyForm.style.display = 'none';
        surveyModal.querySelector('.modal-header').style.display = 'none';
        surveyModal.querySelector('.survey-progress-container').style.display = 'none';
        surveyModal.querySelector('.form-navigation').style.display = 'none';
        surveySuccess.style.display = 'block';
        surveyForm.reset();
      } catch (err) {
        console.error('Network error:', err);
        showSubmitError(surveyForm, 'Network error while submitting. Please try again.');
      } finally {
        setButtonLoading(surveySubmitBtn, false);
      }
    });
  }

  openSurveyRef = openSurvey;
  }

  // Survey triggers — the floating button and the "Take the Survey" CTA
  // both lazy-inject the forms markup, then open the survey
  ['surveyFloatBtn', 'openSurveyBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const openSurveyLazy = (e) => {
      e.preventDefault();
      ensureFormsInjected().then(() => {
        if (!surveyInitialized) {
          surveyInitialized = true;
          initSurveyModal();
        }
        if (openSurveyRef) openSurveyRef();
      }).catch(() => {});
    };
    el.addEventListener('click', openSurveyLazy);
    el.addEventListener('touchend', openSurveyLazy);
  });

  // Warm the forms cache in the background so modals open instantly.
  // If the page was loaded with #project-quote (deep link), open the
  // quote modal once the markup is available — preserves the behaviour
  // the deep-link handler had when the markup was inline.
  setTimeout(() => {
    ensureFormsInjected().then(() => {
      if (window.location.hash === '#project-quote') {
        if (!quoteInitialized) {
          quoteInitialized = true;
          initQuoteModal();
        }
        if (openQuoteRef) openQuoteRef();
      }
    }).catch(() => {});
  }, 2500);

  let regInitialized = false;
  let openRegistrationRef = null;

  /* ============================================
     REGISTRATION MODAL — all modal wiring lives in
     initRegistrationModal(); ".btn-register" clicks are
     delegated at the document level below
     ============================================ */
  function initRegistrationModal() {
  const registrationModal = document.getElementById('registrationModal');
  const closeModal = document.getElementById('closeModal');
  const regForm = document.getElementById('registrationForm');
  const regButtons = document.querySelectorAll('.btn-register');
  const steps = document.querySelectorAll('.form-step');
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const progressBar = document.getElementById('progressBar');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');

  let currentStep = 1;

  function updateStep(step) {
    currentStep = step;
    steps.forEach(s => s.classList.toggle('active', parseInt(s.dataset.step) === currentStep));
    stepIndicators.forEach((indicator, index) => {
      indicator.classList.toggle('active', index + 1 === currentStep);
      indicator.classList.toggle('completed', index + 1 < currentStep);
    });
    progressBar.style.width = `${((currentStep - 1) / (steps.length - 1)) * 80}%`;
    prevBtn.style.display = currentStep === 1 ? 'none' : 'flex';
    nextBtn.style.display = currentStep === steps.length ? 'none' : 'flex';
    submitBtn.style.display = currentStep === steps.length ? 'flex' : 'none';
    // Update price display when entering Step 4 (duration step)
    if (currentStep === 4 && typeof updatePriceDisplay === 'function') {
      updatePriceDisplay();
    }
  }

  const registrationSuccessEl = document.getElementById('registrationSuccess');

  function openRegistration() {
    // Reset modal visibility states for fresh open
    regForm.style.display = 'block';
    regForm.querySelector('.form-navigation').style.display = 'flex';
    document.querySelector('#registrationModal .modal-header').style.display = 'block';
    document.querySelector('#registrationModal .progress-container').style.display = 'block';
    if (registrationSuccessEl) registrationSuccessEl.style.display = 'none';
    registrationModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    updateStep(1);
    // Reset dynamic tech checkboxes when modal opens
    if (typeof updateTechCheckboxes === 'function') {
      updateTechCheckboxes(null);
    }
  }
  openRegistrationRef = openRegistration;

  closeModal.addEventListener('click', () => {
    registrationModal.classList.remove('active');
    document.body.style.overflow = '';
  });

  nextBtn.addEventListener('click', () => {
    if (validateStep(currentStep)) updateStep(currentStep + 1);
  });

  prevBtn.addEventListener('click', () => updateStep(currentStep - 1));

  function validateStep(step) {
    const stepEl = steps[step - 1];
    const fields = stepEl.querySelectorAll('input[required], select[required], textarea[required]');
    let valid = true;
    let firstErrorField = null;

    fields.forEach(f => {
      const isRadio = f.type === 'radio';
      const isCheckbox = f.type === 'checkbox';
      const isEmail = f.type === 'email';
      const isTel = f.type === 'tel';
      const isSelect = f.tagName === 'SELECT';
      let isFilled = false;

      if (isRadio) {
        isFilled = stepEl.querySelector(`input[name="${f.name}"]:checked`);
        if (!isFilled) {
          f.closest('.form-group').classList.add('error');
          if (!firstErrorField) firstErrorField = f.closest('.form-group');
          valid = false;
        } else {
          clearGroupError(f.closest('.form-group'));
        }
        return;
      }

      if (isCheckbox) {
        // For dynamically populated tech checkboxes, check if any checkbox with this name is checked
        isFilled = stepEl.querySelectorAll(`input[name="${f.name}"]:checked`).length > 0;
        if (!isFilled) {
          // Only show error if there are checkboxes present (i.e., a program was selected)
          const totalCheckboxes = stepEl.querySelectorAll(`input[name="${f.name}"]`).length;
          if (totalCheckboxes > 0) {
            f.closest('.form-group').classList.add('error');
            if (!firstErrorField) firstErrorField = f.closest('.form-group');
            valid = false;
          }
          // If no checkboxes present (no program selected yet), skip validation
        } else {
          clearGroupError(f.closest('.form-group'));
        }
        return;
      }

      // Text/email/tel/select/textarea fields
      const val = f.value.trim();
      if (val) {
        if (isEmail && !validateEmail(val)) {
          f.dataset.errorMsg = 'Please enter a valid email address';
          showFieldError(f);
          valid = false;
          if (!firstErrorField) firstErrorField = f;
          return;
        }
        if (isTel && !validatePhone(getFullPhone(f))) {
          f.dataset.errorMsg = 'Please enter a valid phone number';
          showFieldError(f);
          valid = false;
          if (!firstErrorField) firstErrorField = f;
          return;
        }
        if (f.dataset.textonly !== undefined && !validateTextOnly(val)) {
          f.dataset.errorMsg = 'Please enter letters and spaces only (no numbers or special characters)';
          showFieldError(f);
          valid = false;
          if (!firstErrorField) firstErrorField = f;
          return;
        }
        isFilled = isSelect ? !!f.value : true;
      }

      if (isFilled) {
        clearFieldError(f);
      } else {
        f.dataset.errorMsg = '';
        showFieldError(f);
        if (!firstErrorField) firstErrorField = f;
        valid = false;
      }
    });

    // Scroll to first error
    if (!valid && firstErrorField) {
      const scrollTarget = firstErrorField.closest('.form-group') || firstErrorField;
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return valid;
  }

  /* ============================================
     DYNAMIC PRICE DISPLAY (based on Duration)
     ============================================ */
  const durationSelect = document.getElementById('duration');
  const priceDisplay = document.getElementById('priceDisplay');
  const priceDisplayPackage = document.getElementById('priceDisplayPackage');
  const priceDisplayAmount = document.getElementById('priceDisplayAmount');

  const PRICE_MAP = {
    '4 Weeks':  { name: 'Starter',     amount: '60,000 RWF' },
    '8 Weeks':  { name: 'Professional', amount: '110,000 RWF' },
    '12 Weeks': { name: 'Advanced',    amount: '150,000 RWF' }
  };

  function updatePriceDisplay() {
    if (!durationSelect || !priceDisplay) return;
    const val = durationSelect.value;
    if (val && PRICE_MAP[val]) {
      priceDisplay.style.display = 'flex';
      if (priceDisplayPackage) priceDisplayPackage.textContent = PRICE_MAP[val].name;
      if (priceDisplayAmount) priceDisplayAmount.textContent = PRICE_MAP[val].amount;
    } else {
      priceDisplay.style.display = 'none';
    }
  }

  if (durationSelect) {
    durationSelect.addEventListener('change', updatePriceDisplay);
  }

  /* ============================================
     DYNAMIC TECH CHECKBOXES (based on selected Program)
     ============================================ */
  const programRadios = document.querySelectorAll('input[name="program"]');
  const techCheckboxes = document.getElementById('techCheckboxes');
  const techContainer = document.getElementById('techContainer');
  const techRequiredMark = document.getElementById('techRequiredMark');
  const techPrompt = document.getElementById('techPrompt');

  const TECH_MAP = {
    'Software Development': [
      'HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Tailwind CSS',
      'React.js', 'Next.js', 'Node.js', 'Express.js',
      'PHP', 'Laravel', 'Python', 'Django', 'Flask',
      'MYSQL', 'PostgreSQL', 'MongoDB', 'Firebase',
      'Git/GitHub', 'TypeScript', 'REST APIs', 'GraphQL',
      'Docker', 'CI/CD (GitHub Actions)', 'AWS/Cloud Basics',
      'Figma', 'Flutter', 'Dart',
      '---', 'None of these'
    ],
    'Networking': [
      'Cisco IOS', 'Routing & Switching', 'TCP/IP Protocols',
      'Subnetting & CIDR', 'DNS/DHCP', 'VLAN & Trunking',
      'STP & EtherChannel', 'OSPF', 'BGP', 'MPLS',
      'Firewalls (ASA, pfSense)', 'VPN (IPsec, SSL)',
      'Network Security', 'Wireshark', 'Network Monitoring (Nagios, Zabbix)',
      'SDN (Cisco ACI, SD-WAN)', 'Network Automation (Python/Ansible)',
      'Cisco Packet Tracer', 'Linux Networking',
      'Cable & Fiber Optics', 'Structured Cabling',
      '---', 'None of these'
    ],
    'CSA': [
      'Kali Linux', 'Linux Security (Ubuntu/CentOS)',
      'Network Security', 'Firewalls & IDS/IPS',
      'Wireshark', 'Nmap', 'Metasploit', 'Burp Suite',
      'OWASP Top 10', 'Web Application Security',
      'Penetration Testing', 'Vulnerability Management',
      'Incident Response & Forensics', 'Digital Forensics (Autopsy)',
      'SIEM (Splunk, ELK)', 'Cryptography',
      'Python for Security', 'Malware Analysis',
      'Risk Management & Compliance', 'Cloud Security (AWS/Azure)',
      '---', 'None of these'
    ],
    'Electronics': [
      'Arduino', 'ESP32/ESP8266', 'Raspberry Pi',
      'Embedded C/C++', 'Microcontrollers (AVR, PIC, STM32)',
      'Circuit Design (Proteus, KiCad)', 'PCB Design (Altium, Eagle)',
      'Analog & Digital Circuits', 'Sensors & Actuators',
      'I2C / SPI / UART Protocols', 'Signal Processing',
      'IoT Protocols (MQTT, HTTP, CoAP)', 'Soldering & Prototyping',
      'Power Electronics', 'PLC Programming',
      'VHDL / Verilog (FPGA)', 'Control Systems',
      'Battery & Power Management', 'Multimeter & Oscilloscope',
      '---', 'None of these'
    ]
  };

  function updateTechCheckboxes(program) {
    if (!techCheckboxes || !techContainer) return;
    // Clear existing checkboxes (keep the prompt)
    const labels = techCheckboxes.querySelectorAll('.checkbox-label');
    labels.forEach(l => l.remove());

    if (!program || !TECH_MAP[program]) {
      // No program selected — show prompt
      if (techPrompt) techPrompt.style.display = 'block';
      // Remove required from all tech checkboxes since none exist
      if (techContainer) techContainer.querySelectorAll('input[name="tech"]').forEach(inp => inp.required = false);
      return;
    }

    // Hide prompt
    if (techPrompt) techPrompt.style.display = 'none';

    // Populate checkboxes for the selected program
    const techs = TECH_MAP[program];
    const firstRealTech = techs.find(t => t !== '---' && t !== 'None of these');
    techs.forEach(tech => {
      // Handle visual separator
      if (tech === '---') {
        const sep = document.createElement('div');
        sep.className = 'tech-separator';
        sep.style.cssText = 'grid-column:1/-1;border-top:1px dashed var(--color-border);margin:0.25rem 0 0;width:100%;';
        techCheckboxes.insertBefore(sep, techPrompt);
        return;
      }

      const label = document.createElement('label');
      label.className = 'checkbox-label';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'tech';
      input.value = tech;

      // Handle 'None of these' option
      if (tech === 'None of these') {
        label.style.cssText = 'font-style:italic;color:var(--color-text-secondary);';
        input.addEventListener('change', function() {
          if (this.checked) {
            // Uncheck all other checkboxes
            techCheckboxes.querySelectorAll('input[name="tech"]').forEach(inp => {
              if (inp !== this) inp.checked = false;
            });
            // Clear any error
            if (techContainer) clearGroupError(techContainer);
          }
        });
      } else {
        // For regular techs, keep 'None of these' unchecked
        input.addEventListener('change', function() {
          if (this.checked) {
            const noneCheckbox = techCheckboxes.querySelector('input[value="None of these"]');
            if (noneCheckbox) noneCheckbox.checked = false;
          }
        });
      }

      // Make first real tech checkbox required (so at least one must be checked)
      if (tech === firstRealTech) input.required = true;

      label.appendChild(input);
      label.appendChild(document.createTextNode(' ' + tech));
      // Insert before the prompt
      if (techPrompt) {
        techCheckboxes.insertBefore(label, techPrompt);
      } else {
        techCheckboxes.appendChild(label);
      }
    });

    // Re-attach validation listeners to new checkboxes
    techCheckboxes.querySelectorAll('input[name="tech"]').forEach(f => {
      if (f._validationAttached) return;
      f._validationAttached = true;
      f.addEventListener('change', () => {
        if (f.closest('.form-step.active')) {
          const stepEl = steps[currentStep - 1];
          const checkedAny = stepEl.querySelectorAll('input[name="tech"]:checked').length > 0;
          if (checkedAny) {
            clearGroupError(f.closest('.form-group'));
          }
        }
      });
    });
  }

  // Track previous program for safe revert on cancel
  let _prevTechProgram = null;
  let _isTechSwitching = false;

  // Initialize with the currently selected program (if any)
  const initiallyCheckedProg = document.querySelector('input[name="program"]:checked');
  if (initiallyCheckedProg) _prevTechProgram = initiallyCheckedProg.value;

  // Attach event listeners to program radio buttons
  programRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;

      // If this is a revert from cancel, skip the confirmation
      if (_isTechSwitching) {
        _isTechSwitching = false;
        return;
      }

      const techCheckboxesList = techCheckboxes ? techCheckboxes.querySelectorAll('input[name="tech"]:checked') : [];
      // Filter out 'None of these' — that's not a real tech selection
      const hasRealTechSelected = Array.from(techCheckboxesList).some(inp => inp.value !== 'None of these');

      if (hasRealTechSelected) {
        // A program with selected techs is already active — confirm before switching
        const oldProgram = _prevTechProgram;

        // Create custom confirmation dialog
        const confirmBox = document.createElement('div');
        confirmBox.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.55);backdrop-filter:blur(4px);animation:fadeIn 0.2s ease;';

        const confirmInner = document.createElement('div');
        confirmInner.style.cssText = 'background:var(--bg-card);border:1px solid var(--color-border);border-radius:var(--radius-xl);padding:2rem;max-width:420px;width:90%;box-shadow:var(--shadow-xl);text-align:center;animation:fadeInUp 0.25s ease;';

        confirmInner.innerHTML = `
          <div style="font-size:2.5rem;margin-bottom:0.75rem;">🔄</div>
          <h4 style="font-family:var(--font-heading);font-size:1.1rem;font-weight:800;color:var(--color-text);margin-bottom:0.5rem;">Switch Program?</h4>
          <p style="font-size:0.88rem;color:var(--color-text-secondary);line-height:1.6;margin-bottom:1.5rem;">
            You have already selected technologies for <strong>${oldProgram || 'the current program'}</strong>.
            Switching to <strong>${radio.value}</strong> will clear your current selections.
          </p>
          <div style="display:flex;gap:0.75rem;justify-content:center;">
            <button type="button" class="btn btn-secondary" id="switchCancelBtn" style="flex:1;justify-content:center;">Cancel</button>
            <button type="button" class="btn btn-primary" id="switchConfirmBtn" style="flex:1;justify-content:center;">Switch</button>
          </div>
        `;

        confirmBox.appendChild(confirmInner);
        document.body.appendChild(confirmBox);

        const cancelBtn = confirmBox.querySelector('#switchCancelBtn');
        const confirmBtn = confirmBox.querySelector('#switchConfirmBtn');

        const cleanup = () => {
          document.removeEventListener('keydown', escHandler);
          if (confirmBox.parentNode) document.body.removeChild(confirmBox);
        };

        cancelBtn.addEventListener('click', () => {
          // Revert to the old program without triggering another confirmation
          _isTechSwitching = true;
          const oldRadio = Array.from(programRadios).find(r => r.value === oldProgram);
          if (oldRadio) oldRadio.checked = true;
          _prevTechProgram = oldProgram; // restore tracker
          cleanup();
        });

        confirmBtn.addEventListener('click', () => {
          updateTechCheckboxes(radio.value);
          _prevTechProgram = radio.value; // update tracker on successful switch
          if (techContainer) clearGroupError(techContainer);
          cleanup();
        });

        // Click outside to cancel
        confirmBox.addEventListener('click', (e) => {
          if (e.target === confirmBox) {
            cancelBtn.click();
          }
        });

        // Keyboard: Escape to cancel
        const escHandler = (e) => {
          if (e.key === 'Escape') {
            cancelBtn.click();
          }
        };
        document.addEventListener('keydown', escHandler);

        return; // Don't proceed with the switch yet
      }

      // No real techs selected — switch immediately
      updateTechCheckboxes(radio.value);
      _prevTechProgram = radio.value; // update tracker
      if (techContainer) clearGroupError(techContainer);
    });
  });



  // Real-time phone formatting
  const phoneInput = document.getElementById('phone');
  const surveyPhoneInput = document.getElementById('surveyPhone');
  const parentPhoneFormInput = document.getElementById('parentPhone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => formatPhoneInput(phoneInput));
  }
  if (surveyPhoneInput) {
    surveyPhoneInput.addEventListener('input', () => formatPhoneInput(surveyPhoneInput));
  }
  if (parentPhoneFormInput) {
    parentPhoneFormInput.addEventListener('input', () => formatPhoneInput(parentPhoneFormInput));
  }

  /* ============================================
     PARENT INFO CONDITIONAL (Age < 16)
     ============================================ */
  const ageGroupSelect = document.getElementById('ageGroup');
  const parentNameInput = document.getElementById('parentName');
  const parentPhoneInput = document.getElementById('parentPhone');

  function updateParentRequirement() {
    if (!ageGroupSelect || !parentNameInput) return;
    const ageVal = ageGroupSelect.value;
    const isUnder16 = ageVal === '12-15';

    if (isUnder16) {
      parentNameInput.required = true;
      parentNameInput.setAttribute('data-error-msg', 'Parent/Guardian name is required for applicants under 16');
      if (parentPhoneInput) {
        parentPhoneInput.required = true;
        parentPhoneInput.setAttribute('data-error-msg', 'Parent/Guardian phone is required for applicants under 16');
      }
    } else {
      parentNameInput.required = false;
      parentNameInput.removeAttribute('data-error-msg');
      clearFieldError(parentNameInput);
      if (parentPhoneInput) {
        parentPhoneInput.required = false;
        parentPhoneInput.removeAttribute('data-error-msg');
        clearFieldError(parentPhoneInput);
      }
    }

    // Add/remove visual indicator
    const parentSection = document.getElementById('parentInfoSection');
    if (parentSection) {
      parentSection.classList.toggle('required-active', isUnder16);
    }
  }

  if (ageGroupSelect) {
    ageGroupSelect.addEventListener('change', updateParentRequirement);
    // Run on initial load in case there's a pre-selected value
    updateParentRequirement();
  }

  // Real-time validation on registration fields
  document.querySelectorAll('#registrationForm input, #registrationForm select, #registrationForm textarea').forEach(f => {
    const eventType = f.type === 'radio' || f.type === 'checkbox' || f.tagName === 'SELECT' ? 'change' : 'blur';
    f.addEventListener(eventType, () => {
      if (f.closest('.form-step.active')) {
        if (f.type === 'email' && f.value.trim() && !validateEmail(f.value.trim())) {
          f.dataset.errorMsg = 'Please enter a valid email address';
          showFieldError(f);
        } else if (f.type === 'tel' && f.value.trim() && !validatePhone(getFullPhone(f))) {
          f.dataset.errorMsg = 'Please enter a valid phone number';
          showFieldError(f);
        } else if (f.dataset.textonly !== undefined && f.value.trim() && !validateTextOnly(f.value.trim())) {
          f.dataset.errorMsg = 'Please enter letters and spaces only (no numbers or special characters)';
          showFieldError(f);
        } else if (f.value.trim() || f.type === 'radio' || f.type === 'checkbox') {
          clearFieldError(f);
        }
      }
    });
    // Also clear on input for text fields
    if (f.type === 'text' || f.type === 'email' || f.type === 'tel' || f.tagName === 'TEXTAREA') {
      f.addEventListener('input', () => {
        clearFieldError(f);
      });
    }
  });

  regForm.addEventListener('submit', async e => {
    e.preventDefault();
    clearSubmitError(regForm);
    if (!validateStep(currentStep)) return;
    setButtonLoading(submitBtn, true);

    const formData = new FormData(regForm);
    const data = {
      full_name: formData.get('fullName'),
      email: formData.get('email'),
      phone_code: formData.get('phoneCode'),
      phone: formData.get('phone'),
      gender: formData.get('gender'),
      age_group: formData.get('ageGroup'),
      location: formData.get('location'),
      status: formData.get('status'),
      organization: formData.get('organization'),
      level: formData.get('level'),
      education_level: formData.get('educationLevel'),
      experience_level: formData.get('experienceLevel'),
      parent_name: formData.get('parentName') || null,
      parent_phone_code: formData.get('parentPhoneCode') || null,
      parent_phone: formData.get('parentPhone') || null,
      program: formData.get('program'),
      duration: formData.get('duration'),
      schedule: formData.get('schedule'),
      skill_level: formData.get('skillLevel'),
      tech: formData.getAll('tech'),
      has_laptop: formData.get('hasLaptop'),
      has_internet: formData.get('hasInternet'),
      projects: formData.get('projects') || null,
      motivation: formData.get('motivation'),
      career_goals: formData.get('careerGoals'),
      goals: formData.getAll('goals')
    };

    try {
      const response = await fetch(SUPABASE_EDGE_FN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
        },
        body: JSON.stringify({
            form_type: 'registration',
            data: data
          })
      });

      if (!response.ok) {
        let errText = await response.text();
        try {
          const errJson = JSON.parse(errText);
          errText = errJson.error?.message || errJson.message || errText;
        } catch (_err) {}
        console.error('Submit error:', errText);
        showSubmitError(regForm, `Submission failed: ${errText}`);
        return;
      }

      regForm.style.display = 'none';
      document.querySelector('#registrationModal .modal-header').style.display = 'none';
      document.querySelector('#registrationModal .progress-container').style.display = 'none';
      document.querySelector('#registrationModal .form-navigation').style.display = 'none';
      document.getElementById('registrationSuccess').style.display = 'block';
      regForm.reset();
    } catch (err) {
      console.error('Network error:', err);
      showSubmitError(regForm, 'Network error while submitting. Please try again.');
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });

  // Registration success screen interactions
  const regSuccessClose = document.getElementById('regSuccessClose');
  const regSuccessContact = document.getElementById('regSuccessContact');
  if (regSuccessClose) {
    regSuccessClose.addEventListener('click', () => {
      registrationModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }
  if (regSuccessContact) {
    regSuccessContact.addEventListener('click', (e) => {
      e.preventDefault();
      registrationModal.classList.remove('active');
      document.body.style.overflow = '';
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    });
  }
  }

  // ".btn-register" buttons may exist before the modal markup is
  // lazy-injected — delegate at the document level
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-register');
    if (!btn) return;
    e.preventDefault();
    ensureFormsInjected().then(() => {
      if (!regInitialized) {
        regInitialized = true;
        initRegistrationModal();
      }
      if (openRegistrationRef) openRegistrationRef();
    }).catch(err => console.error('[codebridge] register open failed:', err));
  });

  /* ============================================
     PROJECT QUOTE MODAL (Software Development)
     ============================================ */
  let quoteInitialized = false;
  let openQuoteRef = null;

  function initQuoteModal() {
    const quoteModal = document.getElementById('quoteModal');
    const quoteCloseBtn = document.getElementById('quoteCloseBtn');
    const quoteForm = document.getElementById('quoteForm');
    const quoteSubmitBtn = document.getElementById('quoteSubmitBtn');
    const quoteSuccess = document.getElementById('quoteSuccess');
    const quoteCloseSuccessBtn = document.getElementById('quoteCloseSuccessBtn');
    const openQuoteFormBtn = document.getElementById('openQuoteFormBtn');

    function openQuoteModal() {
      if (!quoteModal) return;
      quoteModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (quoteForm) quoteForm.style.display = 'block';
      if (quoteSuccess) quoteSuccess.style.display = 'none';
      const qHeader = quoteModal.querySelector('.modal-header');
      if (qHeader) qHeader.style.display = 'block';
      const qNav = quoteModal.querySelector('.form-navigation');
      if (qNav) qNav.style.display = 'flex';
    }

    function closeQuoteModal() {
      if (!quoteModal) return;
      quoteModal.classList.remove('active');
      document.body.style.overflow = '';
    }

    if (quoteCloseBtn) quoteCloseBtn.addEventListener('click', closeQuoteModal);
    if (quoteCloseSuccessBtn) quoteCloseSuccessBtn.addEventListener('click', closeQuoteModal);
    if (quoteModal) {
      quoteModal.addEventListener('click', (e) => {
        if (e.target === quoteModal) closeQuoteModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && quoteModal && quoteModal.classList.contains('active')) closeQuoteModal();
    });

    // Deep-link support: #project-quote opens the quote modal (direct links
    // and in-page hash changes)
    const handleQuoteHash = () => {
      if (window.location.hash === '#project-quote') openQuoteModal();
    };
    window.addEventListener('hashchange', handleQuoteHash);
    window.addEventListener('load', handleQuoteHash);

    openQuoteRef = openQuoteModal;

  function validateQuoteForm() {
    if (!quoteForm) return false;
    const fields = quoteForm.querySelectorAll('input[required], select[required], textarea[required]');
    let valid = true;
    let firstErrorField = null;
    fields.forEach(f => {
      const val = f.value.trim();
      let isFilled = !!val;
      if (isFilled && f.type === 'email' && !validateEmail(val)) {
        f.dataset.errorMsg = 'Please enter a valid email address';
        showFieldError(f);
        if (!firstErrorField) firstErrorField = f;
        valid = false;
        return;
      }
      if (isFilled && f.type === 'tel' && !validatePhone(val)) {
        f.dataset.errorMsg = 'Please enter a valid phone number';
        showFieldError(f);
        if (!firstErrorField) firstErrorField = f;
        valid = false;
        return;
      }
      if (isFilled && f.dataset.textonly !== undefined && !validateTextOnly(val)) {
        f.dataset.errorMsg = 'Please enter letters and spaces only (no numbers or special characters)';
        showFieldError(f);
        if (!firstErrorField) firstErrorField = f;
        valid = false;
        return;
      }
      if (isFilled) {
        clearFieldError(f);
      } else {
        f.dataset.errorMsg = '';
        showFieldError(f);
        if (!firstErrorField) firstErrorField = f;
        valid = false;
      }
    });
    if (!valid && firstErrorField) {
      const scrollTarget = firstErrorField.closest('.form-group') || firstErrorField;
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return valid;
  }

  // Live validation feedback
  if (quoteForm) {
    quoteForm.querySelectorAll('input, select, textarea').forEach(f => {
      f.addEventListener('blur', () => {
        const val = f.value.trim();
        if (!val) return;
        if (f.type === 'email' && !validateEmail(val)) {
          f.dataset.errorMsg = 'Please enter a valid email address';
          showFieldError(f);
        } else if (f.type === 'tel' && val && !validatePhone(val)) {
          f.dataset.errorMsg = 'Please enter a valid phone number';
          showFieldError(f);
        } else if (f.dataset.textonly !== undefined && !validateTextOnly(val)) {
          f.dataset.errorMsg = 'Please enter letters and spaces only (no numbers or special characters)';
          showFieldError(f);
        } else {
          clearFieldError(f);
        }
      });
      f.addEventListener('input', () => clearFieldError(f));
    });
  }

  if (quoteForm) {
    quoteForm.addEventListener('submit', async e => {
      e.preventDefault();
      clearSubmitError(quoteForm);
      if (!validateQuoteForm()) return;
      setButtonLoading(quoteSubmitBtn, true);

      const formData = new FormData(quoteForm);
      const data = {
        full_name: formData.get('fullName'),
        email: formData.get('email'),
        phone: formData.get('phone') || null,
        organization: formData.get('organization') || null,
        service: formData.get('service'),
        budget: formData.get('budget') || null,
        message: formData.get('message')
      };

      try {
        const response = await fetch(SUPABASE_EDGE_FN, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
          },
          body: JSON.stringify({
            form_type: 'project_quote',
            data: data
          })
        });

        if (!response.ok) {
          let errText = await response.text();
          try {
            const errJson = JSON.parse(errText);
            errText = errJson.error?.message || errJson.message || errText;
          } catch (_err) {}
          console.error('Quote submit error:', errText);
          showSubmitError(quoteForm, `Submission failed: ${errText}`);
          return;
        }

        quoteForm.style.display = 'none';
        quoteModal.querySelector('.modal-header').style.display = 'none';
        quoteModal.querySelector('.form-navigation').style.display = 'none';
        quoteSuccess.style.display = 'block';
        quoteForm.reset();
      } catch (err) {
        console.error('Network error:', err);
        showSubmitError(quoteForm, 'Network error while submitting. Please try again.');
      } finally {
        setButtonLoading(quoteSubmitBtn, false);
      }
    });
  }
  }

  function openQuoteLazy() {
    ensureFormsInjected().then(() => {
      if (!quoteInitialized) {
        quoteInitialized = true;
        initQuoteModal();
      }
      if (openQuoteRef) openQuoteRef();
    }).catch(() => {});
  }

  // All "Start a Project" buttons open the quote modal
  document.querySelectorAll('.js-start-project').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openQuoteLazy();
    });
  });

  // The "Discuss Your Project" button (#openQuoteFormBtn) lives inside the
  // lazy-injected markup — delegate at the document level
  document.addEventListener('click', (e) => {
    if (e.target.closest('#openQuoteFormBtn')) {
      e.preventDefault();
      openQuoteLazy();
    }
  });

  /* ============================================
     SCROLL-REVEAL ANIMATIONS
     ============================================ */
  const revealElements = document.querySelectorAll(
    '.scroll-reveal-text, .scroll-reveal-up, .scroll-fade-up'
  );

  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -10px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* Only the decorative gallery animates on entry. */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealHero = () => {
    /* Reveal floating badges */
    document.querySelectorAll('.gallery-float').forEach(el => {
      el.classList.add('revealed');
    });
    /* Reveal gallery container with 3D tilt */
    const gc = document.getElementById('galleryContainer');
    if (gc) gc.classList.add('revealed');
  };
  if (prefersReducedMotion) {
    revealHero();
  } else {
    setTimeout(revealHero, 400);
  }

  /* Gallery scroll — scale + fade editor on scroll (Dreelio-style) */
  const galleryContainer = document.getElementById('galleryContainer');
  if (galleryContainer) {
    const heroSection = document.getElementById('hero');
    window.addEventListener('scroll', () => {
      const rect = heroSection.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / (rect.height * 0.5), 0), 1);
      const scale = 1 - progress * 0.15;
      const opacity = 1 - progress * 0.7;
      const translateY = -32 - progress * 40;
      const rotateX = 8 - progress * 8;
      galleryContainer.style.transform = `perspective(1000px) translateY(${translateY}px) rotateX(${rotateX}deg) scale(${scale})`;
      galleryContainer.style.opacity = opacity;
    }, { passive: true });
  }

  /* ============================================
     LEGAL PAGES — highlight the section being read
     ============================================ */
  const legalLinks = document.querySelectorAll('.legal-toc a[href^="#"]');
  if (legalLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map([...legalLinks].map(link => [link.hash.slice(1), link]));
    const setActive = (id) => legalLinks.forEach(link => {
      const on = link === byId.get(id);
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
    const legalObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-20% 0px -70% 0px' });
    byId.forEach((link, id) => {
      const section = document.getElementById(id);
      if (section) legalObserver.observe(section);
    });
  }

  /* ============================================
     CORE VALUES — Horizontal scroll (weevolveit style)
     ============================================ */
  const cvWrapper = document.getElementById('core-values');
  const cvRail = document.querySelector('[data-cv-rail]');
  const cvTrack = document.querySelector('[data-cv-track]');
  const cvProgress = document.querySelector('[data-cv-progress]');
  const cvIntro = document.querySelector('[data-cv-intro]');
  const cvBar = document.querySelector('[data-cv-bar]');
  const cvSlides = document.querySelectorAll('.cv-slide');
  const cvDots = document.querySelectorAll('.cv-dot');
  const cvLabels = document.querySelectorAll('.cv-label');

  if (cvWrapper && cvRail && cvTrack) {
    const totalSlides = cvSlides.length;
    const handleCvScroll = () => {
      const slideWidth = window.innerWidth;
      const rect = cvWrapper.getBoundingClientRect();
      const wrapperTop = cvWrapper.offsetTop;
      const wrapperHeight = cvWrapper.offsetHeight;
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;

      // Calculate progress through the section (0 to 1)
      const sectionProgress = Math.min(Math.max((scrollY - wrapperTop) / (wrapperHeight - windowHeight), 0), 1);

      // Show/hide rail and progress
      if (rect.top <= 0 && rect.bottom >= windowHeight) {
        cvRail.classList.add('cv-rail-active');
        cvProgress.classList.add('cv-progress-active');
        if (cvIntro) cvIntro.style.opacity = '0';
      } else {
        cvRail.classList.remove('cv-rail-active');
        cvProgress.classList.remove('cv-progress-active');
        if (cvIntro) cvIntro.style.opacity = '1';
      }

      // Move track horizontally. Each slide holds still for the middle of
      // its scroll segment and eases to the next one, so the reader never
      // rests between two half-visible slides.
      const position = sectionProgress * (totalSlides - 1);
      const index = Math.min(Math.floor(position), totalSlides - 2);
      const t = Math.min(Math.max((position - index - 0.3) / 0.4, 0), 1);
      const eased = t * t * (3 - 2 * t);
      const translateX = -(index + eased) * slideWidth;
      cvTrack.style.transform = `translate3d(${translateX}px, 0, 0)`;

      // Update progress bar
      const activeSlide = Math.round(index + eased);
      const barWidth = 95;
      const barGap = 10;
      if (cvBar) {
        cvBar.setAttribute('x', activeSlide * (barWidth + barGap));
        cvBar.setAttribute('width', barWidth);
      }

      // Update dots
      cvDots.forEach((dot, i) => {
        dot.classList.toggle('cv-dot-active', i === activeSlide);
      });

      // Update labels
      cvLabels.forEach((label, i) => {
        label.classList.toggle('cv-label-active', i === activeSlide);
      });
    };

    observeScrollSection(cvWrapper, handleCvScroll);
  }


  /* ============================================
     PROJECT SCROLL — arrow buttons
     ============================================ */
  const projectContainer = document.querySelector('[data-project-container]');
  const projectLeft = document.querySelector('[data-project-left]');
  const projectRight = document.querySelector('[data-project-right]');
  if (projectContainer && projectLeft && projectRight) {
    const scrollAmount = 400;
    projectLeft.addEventListener('click', () => {
      projectContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    projectRight.addEventListener('click', () => {
      projectContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  }

  /* ============================================
     WHY CHOOSE US — Animated Card Stack
     ============================================ */
  const whyViewport = document.querySelector('.why-stack-viewport');
  const whyCards = document.querySelectorAll('.why-stack-card');
  if (whyViewport && whyCards.length) {
    function updateWhyCards() {
      const rect = whyViewport.getBoundingClientRect();
      const sectionHeight = whyViewport.offsetHeight;
      const winH = window.innerHeight;
      const scrolled = -rect.top;
      const maxScroll = sectionHeight - winH;
      const progress = Math.min(Math.max(scrolled / maxScroll, 0), 1);

      const total = whyCards.length;

      whyCards.forEach((card, i) => {
        const cardEnter = i / (total + 0.5);
        const cardFullyIn = (i + 1) / (total + 0.5);

        let opacity = 0;
        let translateY = 100;
        let rotate = -8 + i * -2;
        const scale = 1 - (total - 1 - i) * 0.04;

        if (progress < cardEnter) {
          opacity = 0;
          translateY = 100;
        } else if (progress >= cardEnter && progress <= cardFullyIn) {
          const t = (progress - cardEnter) / (cardFullyIn - cardEnter);
          const ease = 1 - Math.pow(1 - t, 3);
          opacity = ease;
          translateY = 100 - ease * 100;
          rotate = rotate + (8 - rotate) * ease;
        } else {
          opacity = 1;
          translateY = 0;
          rotate = 0;
        }

        const yOffset = (total - 1 - i) * 14;

        card.style.transform = `translateY(${translateY + yOffset}px) rotate(${rotate}deg) scale(${scale})`;
        card.style.opacity = opacity;
        card.style.zIndex = i + 1;
        card.style.filter = `drop-shadow(0 ${4 + i * 2}px ${12 + i * 3}px rgba(0,0,0,${0.06 + i * 0.01}))`;
      });

    }

    observeScrollSection(whyViewport, updateWhyCards);
  }

  // Only measure a scroll-driven section while it is in or near the viewport.
  function observeScrollSection(section, update) {
    let frame = 0;
    let active = false;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === active) return;
      active = entry.isIntersecting;
      // Also settle the final state when an anchor jump leaves the section.
      schedule();
      if (active) {
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
      } else {
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
      }
    }, { rootMargin: '300px 0px' }).observe(section);
  }

  /* ============================================
     EXPANDED LOCATION MAP CARD INTERACTION
     ============================================ */
  const mapCard = document.getElementById('expandedMapCard');
  if (mapCard) {
    let targetRotateX = 0;
    let targetRotateY = 0;
    let currentRotateX = 0;
    let currentRotateY = 0;
    let animId = null;

    function updateTilt() {
      currentRotateX += (targetRotateX - currentRotateX) * 0.15;
      currentRotateY += (targetRotateY - currentRotateY) * 0.15;

      mapCard.style.transform = `perspective(1000px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg)`;

      if (Math.abs(targetRotateX - currentRotateX) > 0.01 || Math.abs(targetRotateY - currentRotateY) > 0.01) {
        animId = requestAnimationFrame(updateTilt);
      } else {
        animId = null;
      }
    }

    mapCard.addEventListener('mousemove', (e) => {
      const rect = mapCard.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const offsetX = e.clientX - centerX;
      const offsetY = e.clientY - centerY;

      targetRotateX = (-offsetY / (rect.height / 2)) * 8;
      targetRotateY = (offsetX / (rect.width / 2)) * 8;

      if (!animId) {
        animId = requestAnimationFrame(updateTilt);
      }
    });

    mapCard.addEventListener('mouseleave', () => {
      targetRotateX = 0;
      targetRotateY = 0;
      if (!animId) {
        animId = requestAnimationFrame(updateTilt);
      }
    });

    mapCard.addEventListener('click', () => {
      const isExpanded = mapCard.classList.toggle('is-expanded');
      mapCard.setAttribute('aria-expanded', isExpanded);
      const badgeText = mapCard.querySelector('.badge-text');
      const badgeIcon = mapCard.querySelector('.badge-icon');

      if (badgeText) {
        badgeText.textContent = isExpanded ? 'Click to Collapse' : 'Click to Expand';
      }
      if (badgeIcon) {
        badgeIcon.className = isExpanded 
          ? 'fa-solid fa-compress badge-icon' 
          : 'fa-solid fa-up-right-and-down-left-from-center badge-icon';
      }
    });
  }

  /* ============================================
     DEEP-LINKED MODALS — any page can open a form modal via
     query param:  /training?register=1   /software-development?quote=1
     Used by the CTA buttons on the new detail pages.
     ============================================ */
  (function openDeepLinkedModal() {
    const params = new URLSearchParams(window.location.search);
    const wantsRegister = params.get('register') === '1';
    const wantsQuote = params.get('quote') === '1';
    if (!wantsRegister && !wantsQuote) return;
    ensureFormsInjected().then(() => {
      if (wantsRegister) {
        if (!regInitialized) {
          regInitialized = true;
          initRegistrationModal();
        }
        if (openRegistrationRef) openRegistrationRef();
      }
      if (wantsQuote) {
        openQuoteLazy();
      }
    }).catch(err => console.error('[codebridge] deep-link modal failed:', err));
  })();
});

