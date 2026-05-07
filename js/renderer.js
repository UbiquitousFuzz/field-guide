/* renderer.js
   Turns JSON page data into HTML strings.

   HOW TO ADD A NEW PAGE TYPE:
   1. Add a function  renderMyPage(data) { return `...html...`; }
   2. Add an entry to the RENDERERS map at the top of renderPage().
   3. Add a matching key under "pages" in the brand JSON file.

   Icons referenced in JSON use the PILLAR_ICONS map below. */

// ── Named icon set for pillar/feature icons ───────────────
// Reference these by key name in JSON: "icon": "bolt"
const PILLAR_ICONS = {
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
  location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  arrows: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  infinite: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.4h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  wifi: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
};

// ── Main dispatch function ────────────────────────────────

function renderPage(pageId, pageData) {
  const RENDERERS = {
    'overview':  renderOverview,
    'internet':  renderInternet,
    'tv-phone':  renderTvPhone,
    'install':   renderInstall,
    'compare':   renderCompare,
    'faq':       renderFaq,
  };

  const fn = RENDERERS[pageId];
  if (!fn) return `<div class="loading-state"><p>No renderer found for page: <code>${pageId}</code></p></div>`;
  return fn(pageData);
}

// ── Helper: render a list of feature pills ────────────────

function renderPills(features, namespace) {
  if (!features || !features.length) return '';
  return `
    <div class="pill-group">
      ${features.map((f, i) => {
        const detailId = f.detail ? `${namespace}-${i}` : null;
        return `
          <span class="pill" ${detailId ? `data-detail="${detailId}"` : ''}>${f.label}</span>
          ${detailId ? `<div class="pill-detail" id="${detailId}">${f.detail}</div>` : ''}
        `;
      }).join('')}
    </div>
  `;
}

// ── Overview ──────────────────────────────────────────────

function renderOverview(data) {
  return `
    <div class="page-hero">
      ${data.eyebrow ? `<div class="hero-eyebrow">${data.eyebrow}</div>` : ''}
      <h2>${data.headline || ''}</h2>
      ${data.subheadline ? `<p>${data.subheadline}</p>` : ''}
    </div>

    ${data.pillars ? `
      <div class="pillars-grid">
        ${data.pillars.map(p => `
          <div class="pillar">
            <div class="pillar-icon">${PILLAR_ICONS[p.icon] || ''}</div>
            <div class="pillar-label">${p.label}</div>
            <div class="pillar-desc">${p.description}</div>
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${data.body ? `<div class="card"><p style="color:var(--text-secondary);line-height:1.7">${data.body}</p></div>` : ''}
  `;
}

// ── Internet ──────────────────────────────────────────────

function renderInternet(data) {
  return `
    <div class="section-header">
      <div class="eyebrow">${data.eyebrow || 'Internet'}</div>
      <h2 class="section-title">${data.title || 'Our Plans'}</h2>
      ${data.subtitle ? `<p class="section-subtitle">${data.subtitle}</p>` : ''}
    </div>

    ${data.plans ? `
      <div class="card-grid">
        ${data.plans.map((plan, pi) => `
          <div class="card">
            <div class="eyebrow">${plan.name}</div>
            <div style="font-size:var(--text-2xl);font-weight:800;letter-spacing:-0.02em;color:var(--text);margin-bottom:var(--sp-sm)">${plan.speed}</div>
            ${plan.description ? `<p style="font-size:var(--text-sm);color:var(--text-secondary);line-height:1.55">${plan.description}</p>` : ''}
            ${renderPills(plan.features, `plan-${pi}`)}
          </div>
        `).join('')}
      </div>
    ` : ''}

    ${data.wifiSection ? `
      <div class="card mt-lg">
        <div class="eyebrow">In-Home Wi-Fi</div>
        <div style="font-size:var(--text-xl);font-weight:700;margin-bottom:var(--sp-sm);color:var(--text)">${data.wifiSection.title || ''}</div>
        ${data.wifiSection.description ? `<p style="font-size:var(--text-sm);color:var(--text-secondary);line-height:1.65;margin-bottom:var(--sp-xs)">${data.wifiSection.description}</p>` : ''}
        ${renderPills(data.wifiSection.features, 'wifi')}
      </div>
    ` : ''}
  `;
}

// ── TV & Phone ────────────────────────────────────────────

function renderTvPhone(data) {
  return `
    ${data.tv ? `
      <div class="section-header">
        <div class="eyebrow">Television</div>
        <h2 class="section-title">${data.tv.title || 'TV'}</h2>
        ${data.tv.subtitle ? `<p class="section-subtitle">${data.tv.subtitle}</p>` : ''}
      </div>
      <div class="card">
        ${data.tv.body ? `<p style="color:var(--text-secondary);line-height:1.7">${data.tv.body}</p>` : ''}
        ${renderPills(data.tv.features, 'tv')}
      </div>
    ` : ''}

    ${data.phone ? `
      <div class="card mt-lg">
        <div class="eyebrow">Home Phone</div>
        <div style="font-size:var(--text-xl);font-weight:700;margin-bottom:var(--sp-sm);color:var(--text)">${data.phone.title || 'Home Phone'}</div>
        ${data.phone.body ? `<p style="color:var(--text-secondary);line-height:1.7">${data.phone.body}</p>` : ''}
        ${renderPills(data.phone.features, 'phone')}
      </div>
    ` : ''}
  `;
}

// ── Installation ──────────────────────────────────────────

function renderInstall(data) {
  return `
    <div class="section-header">
      <div class="eyebrow">${data.eyebrow || 'Installation'}</div>
      <h2 class="section-title">${data.title || 'How It Works'}</h2>
      ${data.subtitle ? `<p class="section-subtitle">${data.subtitle}</p>` : ''}
    </div>

    ${data.steps ? `
      <div class="card">
        <div class="steps-list">
          ${data.steps.map((step, i) => `
            <div class="step">
              <div class="step-num">${i + 1}</div>
              <div class="step-body">
                <div class="step-title">${step.title}</div>
                <div class="step-desc">${step.description}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    ${data.notes ? `<div class="callout">${data.notes}</div>` : ''}
  `;
}

// ── Competitor Comparisons ────────────────────────────────

function renderCompare(data) {
  return `
    <div class="section-header">
      <div class="eyebrow">${data.eyebrow || 'Compare'}</div>
      <h2 class="section-title">${data.title || 'How We Compare'}</h2>
      ${data.subtitle ? `<p class="section-subtitle">${data.subtitle}</p>` : ''}
    </div>

    ${(data.comparisons || []).map(comp => `
      <div class="card mt-md">
        <div style="margin-bottom:var(--sp-md)">
          <div style="font-size:var(--text-lg);font-weight:700;color:var(--text);margin-bottom:var(--sp-xs)">${comp.title}</div>
          ${comp.subtitle ? `<p style="font-size:var(--text-sm);color:var(--text-secondary)">${comp.subtitle}</p>` : ''}
        </div>
        <div class="compare-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th class="ours">${comp.ourName || 'Us'}</th>
                <th>${comp.theirName || 'Competitor'}</th>
              </tr>
            </thead>
            <tbody>
              ${comp.rows.map(row => `
                <tr>
                  <td><strong>${row.feature}</strong></td>
                  <td class="ours">${row.us}</td>
                  <td>${row.them}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `).join('')}
  `;
}

// ── FAQ ───────────────────────────────────────────────────

function renderFaq(data) {
  const chevron = `<svg class="accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;

  return `
    <div class="section-header">
      <div class="eyebrow">${data.eyebrow || 'FAQ'}</div>
      <h2 class="section-title">${data.title || 'Frequently Asked Questions'}</h2>
      ${data.subtitle ? `<p class="section-subtitle">${data.subtitle}</p>` : ''}
    </div>

    ${(data.categories || []).map(cat => `
      ${cat.label ? `<div class="category-label">${cat.label}</div>` : ''}
      <div class="accordion">
        ${cat.items.map(item => `
          <div class="accordion-item">
            <button class="accordion-trigger" aria-expanded="false">
              <span>${item.question}</span>
              ${chevron}
            </button>
            <div class="accordion-body">${item.answer}</div>
          </div>
        `).join('')}
      </div>
    `).join('')}
  `;
}
