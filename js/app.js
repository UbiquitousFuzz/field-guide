/* app.js
   Entry point — boots the app, loads brand data, applies
   theming, handles routing, and wires up interactivity.

   Load order (defined in app.html):
     register-sw.js → nav.js → renderer.js → app.js  */

const DATA_DIR = 'data/';

let appData    = null;   // full brand JSON
let activePage = null;   // currently displayed page id

// ── Boot ──────────────────────────────────────────────────

async function init() {
  const tech = localStorage.getItem('selectedTech');

  // If no technology was selected, send back to the selector
  if (!tech) {
    window.location.href = 'index.html';
    return;
  }

  const file = DATA_DIR + tech + '.json';

  try {
    const res = await fetch(file);
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${file}`);
    appData = await res.json();
  } catch (err) {
    console.error('[App] Failed to load brand data:', err);
    showError('Could not load content. Please check your connection and try again.');
    return;
  }

  applyBrandTheme(appData.brand);
  buildNav(appData.nav);

  // Navigate to page from URL hash, or default to first tab
  const hash = window.location.hash.replace('#', '');
  const firstPage = appData.nav[0].id;
  navigateTo(hash && appData.pages[hash] ? hash : firstPage, false);

  // Non-blocking update check
  checkForUpdates();
}

// ── Brand Theming ─────────────────────────────────────────

function applyBrandTheme(brand) {
  // Header text
  document.getElementById('brand-name').textContent = brand.name;
  document.getElementById('tech-badge').textContent =
    brand.technology === 'fiber' ? 'Fiber' : 'Fixed Wireless';
  document.title = brand.name + ' — Sales Hub';

  // Override CSS variables with brand colors from JSON
  const root = document.documentElement;
  if (brand.primaryColor)   root.style.setProperty('--primary',       brand.primaryColor);
  if (brand.primaryDark)    root.style.setProperty('--primary-dark',  brand.primaryDark);
  if (brand.primaryLight)   root.style.setProperty('--primary-light', brand.primaryLight);
  if (brand.accentColor)    root.style.setProperty('--accent',        brand.accentColor);
  if (brand.textOnPrimary)  root.style.setProperty('--on-primary',    brand.textOnPrimary);

  // Keep the browser chrome / PWA status bar in sync
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme && brand.primaryColor) {
    metaTheme.setAttribute('content', brand.primaryColor);
  }
}

// ── Page Navigation ───────────────────────────────────────

function navigateTo(pageId, pushState = true) {
  if (!appData || !appData.pages[pageId]) return;

  activePage = pageId;

  if (pushState) window.location.hash = pageId;

  updateNavActive(pageId);
  scrollNavToActive(pageId);

  // Render the page
  const content = document.getElementById('page-content');
  content.innerHTML = renderPage(pageId, appData.pages[pageId]);

  // Scroll content area back to top on page change
  window.scrollTo({ top: 0, behavior: 'instant' });

  // Wire up interactive elements created by the renderer
  wireInteractivity();
}

// ── Interactive Element Wiring ────────────────────────────
// Called after every page render because the DOM is rebuilt each time.

function wireInteractivity() {
  // Accordion (FAQ)
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isOpen));
      trigger.nextElementSibling?.classList.toggle('visible', !isOpen);
    });
  });

  // Feature pills with expandable detail
  document.querySelectorAll('.pill[data-detail]').forEach(pill => {
    pill.addEventListener('click', () => {
      const detailEl = document.getElementById(pill.dataset.detail);
      if (!detailEl) return;

      const isOpen = detailEl.classList.contains('visible');

      // Close all open pill details first
      document.querySelectorAll('.pill-detail.visible').forEach(d => d.classList.remove('visible'));
      document.querySelectorAll('.pill.active').forEach(p => p.classList.remove('active'));

      // Toggle the clicked one
      if (!isOpen) {
        detailEl.classList.add('visible');
        pill.classList.add('active');
      }
    });
  });
}

// ── Update Detection ──────────────────────────────────────

function checkForUpdates() {
  if (!navigator.onLine) return;

  // Add a timestamp to bypass any HTTP cache on version.json
  fetch('version.json?t=' + Date.now())
    .then(r => r.json())
    .then(remote => {
      const stored = localStorage.getItem('appVersion');
      if (stored && stored !== remote.version) {
        showUpdateBanner();
        window._newVersion = remote.version;
      } else {
        localStorage.setItem('appVersion', remote.version);
      }
    })
    .catch(() => { /* offline or network error — silently skip */ });
}

function showUpdateBanner() {
  document.getElementById('update-banner').classList.remove('hidden');
}

// Called by the "Update Now" button in the update banner
window.applyUpdate = function () {
  if (window._newVersion) {
    localStorage.setItem('appVersion', window._newVersion);
  }
  // Clear all Service Worker caches then reload
  if ('caches' in window) {
    caches.keys()
      .then(keys => Promise.all(keys.map(k => caches.delete(k))))
      .then(() => window.location.reload(true));
  } else {
    window.location.reload(true);
  }
};

// ── Error State ───────────────────────────────────────────

function showError(message) {
  document.getElementById('page-content').innerHTML = `
    <div class="loading-state">
      <p style="color:var(--text-secondary)">${message}</p>
      <button onclick="window.location.reload()"
              style="margin-top:var(--sp-md);padding:0.5rem 1.25rem;background:var(--primary);color:var(--on-primary);border-radius:var(--radius);font-weight:600">
        Try Again
      </button>
    </div>`;
}

// ── Browser Back / Forward support ───────────────────────

window.addEventListener('hashchange', () => {
  const hash = window.location.hash.replace('#', '');
  if (hash && hash !== activePage && appData?.pages[hash]) {
    navigateTo(hash, false);
  }
});

// ── Start ─────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', init);
