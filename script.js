/* ═══════════════════════════════════════════════════════
   STACKLY HOSPITAL & MEDICAL — COMPLETE JS
   Bug Report 1 + 2 — ALL 48 BUGS FIXED
═══════════════════════════════════════════════════════ */
'use strict';

/* ── PAGE CONFIG ── */
const PAGES_WITH_NAV  = ['home','services','doctors','about','contact'];
const PAGES_NO_NAV    = ['login','signup','dashboard-patient','dashboard-research','404'];
const DASHBOARD_PAGES = ['dashboard-patient','dashboard-research'];

let currentPage  = 'home';
let previousPage = 'home'; // Track for proper goBack behaviour

/* ══════════════════════════════════════════════
   NAVIGATE — History API + proper goBack tracking
══════════════════════════════════════════════ */
function navigateTo(page, pushState = true) {
  if (!document.getElementById('page-' + page)) { show404(); return; }

  previousPage = currentPage; // save before changing

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active','page-enter'));

  const next = document.getElementById('page-' + page);
  next.classList.add('active');
  void next.offsetWidth;
  next.classList.add('page-enter');

  currentPage = page;

  const showNav = !DASHBOARD_PAGES.includes(page) && page !== 'login' && page !== 'signup';
  document.getElementById('navbar').style.display = showNav ? '' : 'none';
  document.getElementById('footer').style.display = showNav ? '' : 'none';

  updateNavActive(page);
  if (pushState) history.pushState({ page, prev: previousPage }, '', '#' + page);

  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => triggerReveal(next), 100);

  if (page === 'dashboard-patient')  setDashboardDate('pdDate');
  if (page === 'dashboard-research') setDashboardDate('rdDate');
  if (page === 'home') setTimeout(animateCounters, 400);
}

/* ── BROWSER BACK / FORWARD — R1 BUG-011, R2 BUG-001..006,009,016,017,018 ── */
window.addEventListener('popstate', e => {
  const page = (e.state && e.state.page) ? e.state.page : (getPageFromHash() || 'home');
  if (e.state && e.state.prev) previousPage = e.state.prev;
  navigateTo(page, false);
});

function getPageFromHash() {
  const hash = location.hash.replace('#','');
  return document.getElementById('page-' + hash) ? hash : null;
}

/* ══════════════════════════════════════════════
   GO BACK — Fixed: goes to actual previous page
   R1 BUG-011, R2 BUG-001..009,014,015,016,017,018
══════════════════════════════════════════════ */
function goBack() {
  // If we're on 404, return to exactly where we came from
  if (currentPage === '404') {
    if (window._lastPageBeforeNotFound && window._lastPageBeforeNotFound !== '404') {
      navigateTo(window._lastPageBeforeNotFound);
      return;
    }
  }
  // For all other pages, use browser history
  if (history.length > 2) {
    history.back();
  } else if (previousPage && previousPage !== currentPage) {
    navigateTo(previousPage);
  } else {
    navigateTo('home');
  }
}

/* ══════════════════════════════════════════════
   SPLASH
══════════════════════════════════════════════ */
function triggerSplash() {
  const splash = document.getElementById('splash');
  splash.classList.remove('hidden','exit');
  setTimeout(() => {
    splash.classList.add('exit');
    setTimeout(() => { splash.classList.add('hidden'); splash.classList.remove('exit'); navigateTo('home'); }, 600);
  }, 2400);
}
document.getElementById('navLogo').addEventListener('click', triggerSplash);
document.getElementById('footerLogo').addEventListener('click', triggerSplash);
document.addEventListener('click', e => {
  if (e.target.closest('#loginLogoClick, #signupLogoClick')) triggerSplash();
});

/* ══════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════ */
document.querySelectorAll('.nav-link, .nav-btn-login, .nav-btn-signup').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const page = link.getAttribute('data-page');
    if (page) { navigateTo(page); closeHamburger(); }
  });
});

function updateNavActive(page) {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const a = document.querySelector(`.nav-link[data-page="${page}"]`);
  if (a) a.classList.add('active');
}

/* ── Hamburger + Close — R1 BUG-027 ── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
const closeBtn  = document.getElementById('navCloseBtn');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.style.display = isOpen ? 'none' : '';
  if (closeBtn) { closeBtn.style.display = isOpen ? 'flex' : 'none'; closeBtn.classList.toggle('visible', isOpen); }
});
if (closeBtn) closeBtn.addEventListener('click', closeHamburger);

function closeHamburger() {
  navLinks.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.style.display = '';
  if (closeBtn) { closeBtn.style.display = 'none'; closeBtn.classList.remove('visible'); }
}
document.addEventListener('click', e => { if (!e.target.closest('.nav-container')) closeHamburger(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeHamburger(); });
window.addEventListener('scroll', () => { document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40); }, { passive: true });

/* ══════════════════════════════════════════════
   VALIDATION HELPERS
══════════════════════════════════════════════ */
const EMAIL_RE = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PHONE_RE = /^[6-9][0-9]{9}$/;
const NAME_RE  = /^[A-Za-z\s]{2,50}$/;
const PASS_RE  = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

function setError(id, msg) { const el = document.getElementById(id); if (el) { el.textContent = msg; el.style.display = msg ? 'block' : 'none'; } }
function clearError(id)     { setError(id, ''); }
function markInput(el, ok)  { if (!el) return; el.classList.toggle('input-error', !ok); el.classList.toggle('input-ok', ok); }
function getVal(id)         { const el = document.getElementById(id); return el ? el.value.trim() : ''; }

/* ══════════════════════════════════════════════
   CONTACT FORM — R1 BUG-001..004
══════════════════════════════════════════════ */
function submitContactForm() {
  let ok = true;

  const name = getVal('cf-name'), nameEl = document.getElementById('cf-name');
  if (!name)                  { setError('cf-name-err','Full name is required.'); markInput(nameEl,false); ok=false; }
  else if (!NAME_RE.test(name)) { setError('cf-name-err','Name must contain alphabets only — no numbers or symbols.'); markInput(nameEl,false); ok=false; }
  else { clearError('cf-name-err'); markInput(nameEl,true); }

  const email = getVal('cf-email'), emailEl = document.getElementById('cf-email');
  if (!email)                   { setError('cf-email-err','Email address is required.'); markInput(emailEl,false); ok=false; }
  else if (!EMAIL_RE.test(email)) { setError('cf-email-err','Please enter a valid email address (e.g. name@domain.com).'); markInput(emailEl,false); ok=false; }
  else { clearError('cf-email-err'); markInput(emailEl,true); }

  const phone = getVal('cf-phone'), phoneEl = document.getElementById('cf-phone');
  if (!phone)                   { setError('cf-phone-err','Phone number is required.'); markInput(phoneEl,false); ok=false; }
  else if (!PHONE_RE.test(phone)) { setError('cf-phone-err','Enter a valid 10-digit Indian mobile number starting with 6–9.'); markInput(phoneEl,false); ok=false; }
  else { clearError('cf-phone-err'); markInput(phoneEl,true); }

  const dept = getVal('cf-dept'), deptEl = document.getElementById('cf-dept');
  if (!dept) { setError('cf-dept-err','Please select a department.'); markInput(deptEl,false); ok=false; }
  else { clearError('cf-dept-err'); markInput(deptEl,true); }

  const msg = getVal('cf-msg'), msgEl = document.getElementById('cf-msg');
  if (!msg || msg.length < 10) { setError('cf-msg-err','Message must be at least 10 characters.'); markInput(msgEl,false); ok=false; }
  else { clearError('cf-msg-err'); markInput(msgEl,true); }

  if (!ok) return;
  showToast('Message sent successfully! We will contact you shortly.', 'success');
  ['cf-name','cf-email','cf-phone','cf-msg'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  const ds=document.getElementById('cf-dept'); if(ds) ds.value='';
  ['cf-name','cf-email','cf-phone','cf-dept','cf-msg'].forEach(id => { const el=document.getElementById(id); if(el){el.classList.remove('input-ok','input-error');} });
}

/* ══════════════════════════════════════════════
   LOGIN — R1 BUG-012,013,014,015
══════════════════════════════════════════════ */
function handleLogin() {
  let ok = true;

  const email = getVal('login-email'), emailEl = document.getElementById('login-email');
  if (!email)                   { setError('login-email-err','Email address is required.'); markInput(emailEl,false); ok=false; }
  else if (!EMAIL_RE.test(email)) { setError('login-email-err','Please enter a valid email address.'); markInput(emailEl,false); ok=false; }
  else { clearError('login-email-err'); markInput(emailEl,true); }

  const pass = getVal('loginPass'), passEl = document.getElementById('loginPass');
  if (!pass)           { setError('login-pass-err','Password is required.'); markInput(passEl,false); ok=false; }
  else if (pass.length < 6) { setError('login-pass-err','Password must be at least 6 characters.'); markInput(passEl,false); ok=false; }
  else { clearError('login-pass-err'); markInput(passEl,true); }

  if (!ok) return;

  const role = (document.querySelector('#page-login .role-btn.active') || {}).getAttribute?.('data-role') || 'user';
  navigateTo(role === 'admin' ? 'dashboard-research' : 'dashboard-patient');
}

/* ── R1 BUG-014 / R2 BUG-012: Remember Me checkbox ── */
function handleRememberMe(checkbox) {
  if (checkbox.checked) {
    showToast('Your account will be remembered on this device.', 'success');
  } else {
    showToast('Account remember preference has been removed.', 'error');
  }
}

/* ══════════════════════════════════════════════
   SIGNUP — R1 BUG-016..022
══════════════════════════════════════════════ */
function handleSignup() {
  let ok = true;

  const fname = getVal('su-fname'), fnEl = document.getElementById('su-fname');
  if (!fname)                     { setError('su-fname-err','First name is required.'); markInput(fnEl,false); ok=false; }
  else if (!/^[A-Za-z]{2,30}$/.test(fname)) { setError('su-fname-err','First name must contain only letters (2–30 characters).'); markInput(fnEl,false); ok=false; }
  else { clearError('su-fname-err'); markInput(fnEl,true); }

  const lname = getVal('su-lname'), lnEl = document.getElementById('su-lname');
  if (!lname)                     { setError('su-lname-err','Last name is required.'); markInput(lnEl,false); ok=false; }
  else if (!/^[A-Za-z]{2,30}$/.test(lname)) { setError('su-lname-err','Last name must contain only letters (2–30 characters).'); markInput(lnEl,false); ok=false; }
  else { clearError('su-lname-err'); markInput(lnEl,true); }

  const email = getVal('su-email'), emEl = document.getElementById('su-email');
  if (!email)                   { setError('su-email-err','Email address is required.'); markInput(emEl,false); ok=false; }
  else if (!EMAIL_RE.test(email)) { setError('su-email-err','Please enter a valid email address.'); markInput(emEl,false); ok=false; }
  else { clearError('su-email-err'); markInput(emEl,true); }

  const phone = getVal('su-phone'), phEl = document.getElementById('su-phone');
  if (!phone)                   { setError('su-phone-err','Phone number is required.'); markInput(phEl,false); ok=false; }
  else if (!PHONE_RE.test(phone)) { setError('su-phone-err','Enter a valid 10-digit Indian mobile number starting with 6–9.'); markInput(phEl,false); ok=false; }
  else { clearError('su-phone-err'); markInput(phEl,true); }

  const pass = getVal('signupPass'), psEl = document.getElementById('signupPass');
  if (!pass)             { setError('su-pass-err','Password is required.'); markInput(psEl,false); ok=false; }
  else if (!PASS_RE.test(pass)) { setError('su-pass-err','Min 8 characters, at least 1 uppercase letter and 1 number required.'); markInput(psEl,false); ok=false; }
  else { clearError('su-pass-err'); markInput(psEl,true); }

  const conf = getVal('su-confirm'), cfEl = document.getElementById('su-confirm');
  if (!conf)          { setError('su-confirm-err','Please confirm your password.'); markInput(cfEl,false); ok=false; }
  else if (conf !== pass) { setError('su-confirm-err','Passwords do not match. Please re-enter.'); markInput(cfEl,false); ok=false; }
  else { clearError('su-confirm-err'); markInput(cfEl,true); }

  const terms = document.getElementById('su-terms');
  if (!terms || !terms.checked) { setError('su-terms-err','You must agree to the Terms & Conditions to continue.'); ok=false; }
  else { clearError('su-terms-err'); }

  if (!ok) return;

  // R1 BUG-017: Redirect to LOGIN after signup, not dashboard
  showToast('Account created successfully! Please sign in.', 'success');
  setTimeout(() => navigateTo('login'), 1600);
}

/* ══════════════════════════════════════════════
   NEWSLETTER EMAIL — R2 BUG-019
══════════════════════════════════════════════ */
function subscribeNewsletter() {
  const input = document.getElementById('newsletter-email');
  const errEl = document.getElementById('newsletter-err');
  if (!input) return;
  const val = input.value.trim();
  if (!val) {
    if (errEl) errEl.textContent = 'Please enter your email address.';
    markInput(input, false);
    return;
  }
  if (!EMAIL_RE.test(val)) {
    if (errEl) errEl.textContent = 'Please enter a valid email address (e.g. name@domain.com).';
    markInput(input, false);
    return;
  }
  if (errEl) errEl.textContent = '';
  markInput(input, true);
  showToast('Thank you for subscribing to Stackly Health Updates!', 'success');
  input.value = '';
  input.classList.remove('input-ok','input-error');
}

/* ══════════════════════════════════════════════
   CALL TOAST — R2 BUG-015: 1800-STACKLY button
══════════════════════════════════════════════ */
function showCallToast() {
  showToast('Call us toll-free: 1800-STACKLY  |  Emergency: +91 427 000 0000', 'success');
}

/* ══════════════════════════════════════════════
   ROLE SELECTOR
══════════════════════════════════════════════ */
function selectRole(btn) {
  btn.closest('.role-selector').querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

/* ══════════════════════════════════════════════
   PASSWORD TOGGLE
══════════════════════════════════════════════ */
function togglePass(id) {
  const input = document.getElementById(id);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  const btn = input.closest('.af-input-wrap').nextElementSibling;
  if (btn && btn.classList.contains('toggle-pass')) {
    btn.querySelector('i').className = input.type === 'text' ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  }
}

/* ══════════════════════════════════════════════
   SHOW 404
══════════════════════════════════════════════ */
function show404() {
  // Always save the page we came FROM before going to 404
  // so Go Back on 404 always returns to that exact page
  window._lastPageBeforeNotFound = currentPage;
  navigateTo('404');
}

/* ══════════════════════════════════════════════
   TOAST — clean, class-based (no inline style warnings) — R1 BUG-024 / R2 BUG-020
══════════════════════════════════════════════ */
function showToast(message, type = 'success') {
  const existing = document.getElementById('stackly-toast');
  if (existing) existing.remove();

  if (!document.getElementById('toast-style')) {
    const s = document.createElement('style');
    s.id = 'toast-style';
    s.textContent =
      '@keyframes toastIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}' +
      '@keyframes toastOut{to{opacity:0;transform:translateY(12px)}}' +
      '.stackly-toast-success,.stackly-toast-error{' +
        'position:fixed;bottom:32px;right:32px;z-index:9999;' +
        'padding:15px 22px;border-radius:12px;' +
        'font-family:"DM Sans",sans-serif;font-size:14px;font-weight:500;' +
        'color:#fff;max-width:380px;line-height:1.5;' +
        'box-shadow:0 12px 40px rgba(0,0,0,0.3);' +
        'display:flex;align-items:center;gap:12px;' +
        'animation:toastIn 0.4s cubic-bezier(0.22,1,0.36,1) both;}' +
      '.stackly-toast-success{background:linear-gradient(135deg,#0d6e5a,#0fa882);}' +
      '.stackly-toast-error{background:linear-gradient(135deg,#9b1d2e,#c72333);}' +
      '.stackly-toast-success i,.stackly-toast-error i{font-size:18px;flex-shrink:0;}' +
      '@media(max-width:500px){.stackly-toast-success,.stackly-toast-error{bottom:16px;right:16px;left:16px;max-width:none;}}';
    document.head.appendChild(s);
  }

  const toast = document.createElement('div');
  toast.id = 'stackly-toast';
  toast.className = 'stackly-toast-' + type;
  toast.innerHTML = '<i class="fa-solid ' + (type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation') + '"></i><span>' + message + '</span>';
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.35s ease forwards';
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

/* ══════════════════════════════════════════════
   LIVE INPUT VALIDATION
   R1 BUG-001: Name rejects digits immediately
   R1 BUG-003/021: Phone digits-only filter
   R2 BUG-008/010/011/013: alignment via CSS
══════════════════════════════════════════════ */
function showInputTooltip(inputEl, message) {
  hideInputTooltip();
  if (!document.getElementById('tooltip-style')) {
    const s = document.createElement('style');
    s.id = 'tooltip-style';
    s.textContent =
      '@keyframes tipIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}' +
      '#input-tooltip{position:fixed;z-index:9999;background:#1a1a2e;color:#fff;' +
        'padding:9px 15px;border-radius:8px;font-family:"DM Sans",sans-serif;' +
        'font-size:13px;font-weight:500;box-shadow:0 8px 24px rgba(0,0,0,0.3);' +
        'border-left:3px solid #e74c3c;max-width:320px;line-height:1.45;' +
        'animation:tipIn 0.25s cubic-bezier(0.22,1,0.36,1) both;pointer-events:none;}';
    document.head.appendChild(s);
  }
  const tip = document.createElement('div');
  tip.id = 'input-tooltip';
  tip.textContent = message;
  document.body.appendChild(tip);

  const rect = inputEl.getBoundingClientRect();
  tip.style.top  = Math.max(8, rect.top - 46) + 'px';
  tip.style.left = Math.min(rect.left, window.innerWidth - 340) + 'px';

  clearTimeout(window._tipTimer);
  window._tipTimer = setTimeout(hideInputTooltip, 2800);
}

function hideInputTooltip() {
  const t = document.getElementById('input-tooltip'); if (t) t.remove();
}

document.addEventListener('input', e => {
  const el = e.target;

  // Phone: digits only — R1 BUG-003, R1 BUG-021
  if (el.type === 'tel') {
    el.value = el.value.replace(/\D/g, '').slice(0, 10);
  }

  // Contact Name live validation — R1 BUG-001
  if (el.id === 'cf-name') {
    const v = el.value;
    const errEl = document.getElementById('cf-name-err');
    if (/\d/.test(v)) {
      setError('cf-name-err','⚠ Name must contain alphabets only — numbers are not allowed.');
      markInput(el, false);
      showInputTooltip(el, 'Name must contain alphabets only. Numbers are not allowed.');
    } else if (/[^A-Za-z\s]/.test(v)) {
      setError('cf-name-err','⚠ Only letters and spaces are allowed in the name field.');
      markInput(el, false);
      showInputTooltip(el, 'Special characters are not allowed in the name field.');
    } else {
      clearError('cf-name-err');
      markInput(el, v.length >= 2);
      hideInputTooltip();
    }
  }

  // Signup First/Last name live — R1 BUG-018, R1 BUG-019
  if (el.id === 'su-fname' || el.id === 'su-lname') {
    const errId = el.id === 'su-fname' ? 'su-fname-err' : 'su-lname-err';
    if (/[^A-Za-z]/.test(el.value)) {
      setError(errId,'⚠ Only letters are allowed — no numbers or symbols.');
      markInput(el, false);
    } else {
      clearError(errId);
      if (el.value.length >= 2) markInput(el, true);
    }
  }

  // Newsletter email live — R2 BUG-019
  if (el.id === 'newsletter-email') {
    const errEl = document.getElementById('newsletter-err');
    if (el.value && !EMAIL_RE.test(el.value)) {
      if (errEl) errEl.textContent = 'Please enter a valid email address.';
      markInput(el, false);
    } else {
      if (errEl) errEl.textContent = '';
      if (EMAIL_RE.test(el.value)) markInput(el, true);
    }
  }
});

/* ══════════════════════════════════════════════
   COUNTER ANIMATION
══════════════════════════════════════════════ */
function animateCounters() {
  document.querySelectorAll('.stat-num[data-count]').forEach(el => {
    const target = parseInt(el.getAttribute('data-count'));
    const step = target / (2000 / 16);
    let cur = 0;
    const t = setInterval(() => {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(t); }
      el.textContent = Math.floor(cur).toLocaleString();
    }, 16);
  });
}

/* ══════════════════════════════════════════════
   SCROLL REVEAL
══════════════════════════════════════════════ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.1 });

function triggerReveal(container) {
  const sel = '.qa-card,.spec-card,.doc-card,.tech-item,.testi-card,.why-point,.smg-card,.df-card,.tl-content,.asc,.ci-item,.dg-card,.dw-card,.auth-stat-card';
  (container || document).querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('reveal-delay-1');
    if (i % 3 === 2) el.classList.add('reveal-delay-2');
    revealObs.observe(el);
  });
}

/* ══════════════════════════════════════════════
   DASHBOARD DATES
══════════════════════════════════════════════ */
function setDashboardDate(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

/* ══════════════════════════════════════════════
   PREVENT UNHANDLED ANCHOR ERRORS — R1 BUG-024 / R2 BUG-020
══════════════════════════════════════════════ */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href="#"]');
  if (a && !a.hasAttribute('data-page') && !a.getAttribute('onclick')) {
    e.preventDefault();
  }
});

/* ══════════════════════════════════════════════
   INIT
══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const startPage = getPageFromHash() || 'home';
  previousPage = startPage;
  history.replaceState({ page: startPage, prev: startPage }, '', '#' + startPage);
  navigateTo(startPage, false);
  if (window.scrollY > 40) document.getElementById('navbar').classList.add('scrolled');
  const active = document.querySelector('.page.active');
  if (active) triggerReveal(active);
  if (startPage === 'home') setTimeout(animateCounters, 600);
});