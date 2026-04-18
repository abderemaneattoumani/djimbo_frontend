/* ═══════════════════════════════════════════════════════════════
   DJIMBO – main.js
   Modules : nav sticky, scroll reveal, mobile menu,
             carousel citations, form validation, cookies
   ═══════════════════════════════════════════════════════════════ 
*/

'use strict';

// ── NAV STICKY ────────────────────────────────────────────────────
const navbar = document.getElementById('navbar');

function updateNav() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// ── MOBILE MENU ───────────────────────────────────────────────────
const menuToggle = document.getElementById('menu-toggle');
const navMobile  = document.getElementById('nav-links-mobile');

menuToggle.addEventListener('click', () => {
  const isOpen = navMobile.classList.toggle('open');
  menuToggle.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  navMobile.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
});

// Close mobile menu when a link is clicked
navMobile.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMobile.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    navMobile.setAttribute('aria-hidden', 'true');
  });
});

// ── SCROLL REVEAL ─────────────────────────────────────────────────
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// ── CITATIONS CAROUSEL ────────────────────────────────────────────
const quoteItems = document.querySelectorAll('.quote-item');
const quoteDots  = document.querySelectorAll('.quote-dot');
let currentQuote = 0;
let quoteTimer   = null;

function showQuote(index) {
  quoteItems[currentQuote].classList.remove('active');
  quoteItems[currentQuote].setAttribute('aria-hidden', 'true');
  quoteDots[currentQuote].classList.remove('active');
  quoteDots[currentQuote].setAttribute('aria-selected', 'false');

  currentQuote = index;

  quoteItems[currentQuote].classList.add('active');
  quoteItems[currentQuote].removeAttribute('aria-hidden');
  quoteDots[currentQuote].classList.add('active');
  quoteDots[currentQuote].setAttribute('aria-selected', 'true');
}

function nextQuote() {
  showQuote((currentQuote + 1) % quoteItems.length);
}

function startQuoteTimer() {
  quoteTimer = setInterval(nextQuote, 5000);
}

function resetQuoteTimer() {
  clearInterval(quoteTimer);
  startQuoteTimer();
}

quoteDots.forEach((dot, i) => {
  dot.addEventListener('click', () => {
    showQuote(i);
    resetQuoteTimer();
  });
  dot.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      showQuote(i);
      resetQuoteTimer();
    }
  });
});

// Pause on hover
const quotesSection = document.querySelector('.section-quotes');
quotesSection.addEventListener('mouseenter', () => clearInterval(quoteTimer));
quotesSection.addEventListener('mouseleave', startQuoteTimer);

startQuoteTimer();

// ── FORM VALIDATION ───────────────────────────────────────────────
const contactForm = document.getElementById('contact-form');

function sanitize(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}

function setError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (!input || !error) return;
  error.textContent = message;
  input.classList.toggle('error', !!message);
}

function clearErrors() {
  ['name', 'email', 'message', 'consent'].forEach(field => {
    const input = document.getElementById('contact-' + field);
    const error = document.getElementById(field + '-error');
    if (input) input.classList.remove('error');
    if (error) error.textContent = '';
  });
}

function validateForm() {
  clearErrors();
  let valid = true;

  const name    = document.getElementById('contact-name');
  const email   = document.getElementById('contact-email');
  const message = document.getElementById('contact-message');
  const consent = document.getElementById('contact-consent');

  if (!name.value.trim() || name.value.trim().length < 2) {
    setError('contact-name', 'name-error', 'Veuillez saisir votre nom complet.');
    valid = false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
    setError('contact-email', 'email-error', 'Veuillez saisir une adresse email valide.');
    valid = false;
  }

  if (!message.value.trim() || message.value.trim().length < 10) {
    setError('contact-message', 'message-error', 'Votre message doit contenir au moins 10 caractères.');
    valid = false;
  }

  if (!consent.checked) {
    const consentError = document.getElementById('consent-error');
    if (consentError) consentError.textContent = 'Vous devez accepter la politique de confidentialité.';
    valid = false;
  }

  return valid;
}

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Focus first error
      const firstError = contactForm.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }

    // Safe sanitization (prevent XSS before any DOM insertion)
    const formData = {
      name:    sanitize(document.getElementById('contact-name').value.trim()),
      email:   sanitize(document.getElementById('contact-email').value.trim()),
      subject: sanitize(document.getElementById('contact-subject').value),
      message: sanitize(document.getElementById('contact-message').value.trim()),
    };

    // Simulated submission (à remplacer par fetch() vers votre backend)
    const submitBtn = contactForm.querySelector('.btn-submit');
    const original  = submitBtn.textContent;
    submitBtn.textContent = 'Envoi en cours…';
    submitBtn.disabled = true;

    setTimeout(() => {
      // Affichage message succès
      const successMsg = document.getElementById('form-success');
      if (successMsg) {
        successMsg.hidden = false;
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      contactForm.reset();
      submitBtn.textContent = original;
      submitBtn.disabled = false;

      // Masquer après 6s
      setTimeout(() => {
        if (successMsg) successMsg.hidden = true;
      }, 6000);
    }, 1200);
  });

  // Live validation on blur
  ['contact-name', 'contact-email', 'contact-message'].forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('blur', validateForm);
    }
  });
}

// ── COOKIES ───────────────────────────────────────────────────────
const cookieBanner  = document.getElementById('cookie-banner');
const cookieAccept  = document.getElementById('cookie-accept');
const cookieRefuse  = document.getElementById('cookie-refuse');

const COOKIE_KEY = 'djimbo_cookie_consent';

function hideBanner() {
  cookieBanner.classList.add('hidden');
}

function loadConsent() {
  try {
    return localStorage.getItem(COOKIE_KEY);
  } catch {
    return null;
  }
}

function saveConsent(value) {
  try {
    localStorage.setItem(COOKIE_KEY, value);
  } catch {
    // silent fail (e.g. private browsing)
  }
}

// If already decided, hide banner immediately
if (loadConsent()) {
  hideBanner();
} else {
  // Show after short delay
  setTimeout(() => {
    cookieBanner.removeAttribute('hidden');
  }, 1200);
}

if (cookieAccept) {
  cookieAccept.addEventListener('click', () => {
    saveConsent('accepted');
    hideBanner();
  });
}

if (cookieRefuse) {
  cookieRefuse.addEventListener('click', () => {
    saveConsent('refused');
    hideBanner();
  });
}

// ── SMOOTH NAV ACTIVE LINK ────────────────────────────────────────
const sections   = document.querySelectorAll('section[id], div[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      const activeAnchor = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (activeAnchor) activeAnchor.classList.add('active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));