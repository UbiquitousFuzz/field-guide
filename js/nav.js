/* nav.js
   Builds the navigation tab bar from the brand's JSON config
   and keeps track of which tab is active. */

// Inline SVG icons keyed by name.
// To add a new icon: paste SVG markup here and reference it by key in the JSON.
const NAV_ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>`,

  wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 12.55a11 11 0 0 1 14.08 0"/>
    <path d="M1.42 9a16 16 0 0 1 21.16 0"/>
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/>
    <line x1="12" y1="20" x2="12.01" y2="20"/>
  </svg>`,

  tv: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="7" width="20" height="15" rx="2" ry="2"/>
    <polyline points="17 2 12 7 7 2"/>
  </svg>`,

  tool: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>`,

  compare: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6"  y1="20" x2="6"  y2="14"/>
  </svg>`,

  help: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>`,
};

/* buildNav — called once after brand data loads.
   Creates one <button> per nav item and appends to #nav-track. */
function buildNav(navConfig) {
  const track = document.getElementById('nav-track');
  track.innerHTML = '';

  navConfig.forEach(item => {
    const btn = document.createElement('button');
    btn.className   = 'nav-tab';
    btn.dataset.page = item.id;
    btn.setAttribute('aria-label', item.label);
    btn.innerHTML   = `${NAV_ICONS[item.icon] || ''}<span>${item.label}</span>`;
    btn.addEventListener('click', () => navigateTo(item.id));
    track.appendChild(btn);
  });
}

/* updateNavActive — highlights the active tab */
function updateNavActive(pageId) {
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.page === pageId);
    tab.setAttribute('aria-current', tab.dataset.page === pageId ? 'page' : 'false');
  });
}

/* scrollNavToActive — scrolls the tab bar so the active tab is visible */
function scrollNavToActive(pageId) {
  const active = document.querySelector(`.nav-tab[data-page="${pageId}"]`);
  if (active) {
    active.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}
