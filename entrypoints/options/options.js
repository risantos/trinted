import {
  getSettings, updateSettings,
  getIgnoredItems, removeIgnoredItem, clearIgnoredItems,
  getTrackedItems, removeTrackedItem,
  getFilterPresets, addFilterPreset, updateFilterPreset, removeFilterPreset,
  getAntiFilters, addBrandRule, addSellerRule, removeBrandRule, removeSellerRule,
} from '../../src/storage/index.js';
import { formatCents } from '../../src/utils/format.js';

// ── Tab routing ────────────────────────────────────────────────────────────

const tabs = document.querySelectorAll('.nav-btn');
const panels = document.querySelectorAll('.tab');

tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    tabs.forEach(b => b.classList.remove('nav-btn--active'));
    panels.forEach(p => p.classList.remove('tab--active'));
    btn.classList.add('nav-btn--active');
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add('tab--active');
    renderTab(btn.dataset.tab);
  });
});

async function renderTab(name) {
  switch (name) {
    case 'settings': return renderSettings();
    case 'presets': return renderPresets();
    case 'tracked': return renderTracked();
    case 'antifilters': return renderAntiFilters();
    case 'ignored': return renderIgnored();
  }
}

// Render the active tab on load
renderTab('settings');

// ── Settings tab ───────────────────────────────────────────────────────────

async function renderSettings() {
  const settings = await getSettings();
  const el = document.getElementById('tab-settings');

  el.innerHTML = `
    <h1 class="page-title">Settings</h1>

    <div class="field-group">
      <h2 class="field-group__title">Ignored items</h2>
      <label class="field">
        <span class="field__label">Display mode</span>
        <select class="field__select" data-setting="ignoreMode">
          <option value="hide" ${settings.ignoreMode === 'hide' ? 'selected' : ''}>Hide completely</option>
          <option value="mark" ${settings.ignoreMode === 'mark' ? 'selected' : ''}>Visually mark (dim)</option>
        </select>
      </label>
      <label class="field">
        <span class="field__label">Mark color</span>
        <input type="color" class="field__color" data-setting="markColor" value="${settings.markColor}" />
      </label>
    </div>

    <div class="field-group">
      <h2 class="field-group__title">Anti-filters</h2>
      <label class="field">
        <span class="field__label">Display mode</span>
        <select class="field__select" data-setting="antiFilterMode">
          <option value="hide" ${settings.antiFilterMode === 'hide' ? 'selected' : ''}>Hide completely</option>
          <option value="mark" ${settings.antiFilterMode === 'mark' ? 'selected' : ''}>Visually mark (dim)</option>
        </select>
      </label>
    </div>

    <div class="field-group">
      <h2 class="field-group__title">Price tracking</h2>
      <label class="field">
        <span class="field__label">Price drop color</span>
        <input type="color" class="field__color" data-setting="priceDropColor" value="${settings.priceDropColor}" />
      </label>
      <label class="field">
        <span class="field__label">Price rise color</span>
        <input type="color" class="field__color" data-setting="priceRiseColor" value="${settings.priceRiseColor}" />
      </label>
    </div>

    <div class="field-group">
      <h2 class="field-group__title">Interface</h2>
      <label class="field field--inline">
        <input type="checkbox" class="field__checkbox" data-setting="showItemMenu" ${settings.showItemMenu ? 'checked' : ''} />
        <span class="field__label">Show action menu on card hover</span>
      </label>
    </div>
  `;

  // Auto-save on any change
  el.querySelectorAll('[data-setting]').forEach(input => {
    input.addEventListener('change', () => {
      const patch = {};
      el.querySelectorAll('[data-setting]').forEach(i => {
        const key = i.dataset.setting;
        patch[key] = i.type === 'checkbox' ? i.checked : i.value;
      });
      updateSettings(patch);
    });
  });
}

// ── Filter presets tab ─────────────────────────────────────────────────────

async function renderPresets() {
  const presets = await getFilterPresets();
  const el = document.getElementById('tab-presets');
  const list = Object.values(presets);

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Filter Presets</h1>
      <button class="btn btn--primary" id="add-preset">＋ New preset</button>
    </div>

    <div id="presets-list">
      ${list.length ? list.map(renderPresetRow).join('') : '<p class="empty">No presets yet. Save filter combinations from the Vinted catalog page.</p>'}
    </div>

    <div id="preset-form" class="card card--form" style="display:none">
      <h3 class="card__title">New preset</h3>
      <label class="field">
        <span class="field__label">Name</span>
        <input type="text" class="field__input" id="preset-name" placeholder="e.g. Vintage Denim &lt;50€" />
      </label>
      <p class="hint">Tip: navigate to Vinted with your desired filters, then use the popup's "Save current filters" button for an easier workflow.</p>
      <div class="form-actions">
        <button class="btn btn--primary" id="preset-save">Save</button>
        <button class="btn btn--ghost" id="preset-cancel">Cancel</button>
      </div>
    </div>
  `;

  document.getElementById('add-preset').addEventListener('click', () => {
    document.getElementById('preset-form').style.display = 'block';
    document.getElementById('preset-name').focus();
  });

  document.getElementById('preset-cancel').addEventListener('click', () => {
    document.getElementById('preset-form').style.display = 'none';
  });

  document.getElementById('preset-save').addEventListener('click', async () => {
    const name = document.getElementById('preset-name').value.trim();
    if (!name) return;
    await addFilterPreset({ name, params: {} });
    renderTab('presets');
  });

  el.querySelectorAll('[data-delete-preset]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await removeFilterPreset(btn.dataset.deletePreset);
      renderTab('presets');
    });
  });
}

function renderPresetRow(preset) {
  const params = Object.entries(preset.params ?? {}).map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(',') : v}`).join(' · ');
  return `
    <div class="card">
      <div class="card__main">
        <div class="card__title">${esc(preset.name)}</div>
        ${params ? `<div class="card__meta">${esc(params)}</div>` : '<div class="card__meta">No params</div>'}
      </div>
      <div class="card__actions">
        <button class="btn btn--danger btn--sm" data-delete-preset="${preset.id}">Delete</button>
      </div>
    </div>`;
}

// ── Tracked items tab ──────────────────────────────────────────────────────

async function renderTracked() {
  const items = await getTrackedItems();
  const el = document.getElementById('tab-tracked');
  const list = Object.values(items);

  el.innerHTML = `
    <h1 class="page-title">Tracked Items (${list.length})</h1>
    <div id="tracked-list">
      ${list.length ? list.map(renderTrackedRow).join('') : '<p class="empty">No items tracked yet. Use the card menu or popup to start tracking prices.</p>'}
    </div>`;

  el.querySelectorAll('[data-untrack]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await removeTrackedItem(btn.dataset.untrack);
      renderTab('tracked');
    });
  });
}

function renderTrackedRow(item) {
  const history = item.priceHistory ?? [];
  const current = history.at(-1);
  const previous = history.at(-2);
  const delta = previous && current && current.price !== previous.price
    ? `<span class="price-delta ${current.price < previous.price ? 'price-delta--drop' : 'price-delta--rise'}">${current.price < previous.price ? '↓' : '↑'} ${formatCents(Math.abs(current.price - previous.price))} €</span>`
    : '';

  return `
    <div class="card">
      ${item.imageUrl ? `<img class="card__thumb" src="${esc(item.imageUrl)}" alt="" />` : ''}
      <div class="card__main">
        <div class="card__title">${esc(item.title ?? item.id)}</div>
        <div class="card__meta">
          ${current ? `${formatCents(current.price)} €` : ''}
          ${delta}
          ${item.seller ? `· @${esc(item.seller)}` : ''}
        </div>
        <div class="card__meta">${history.length} price point${history.length !== 1 ? 's' : ''} recorded</div>
      </div>
      <div class="card__actions">
        ${item.url ? `<a class="btn btn--ghost btn--sm" href="${esc(item.url)}" target="_blank">Open</a>` : ''}
        <button class="btn btn--danger btn--sm" data-untrack="${item.id}">Stop</button>
      </div>
    </div>`;
}

// ── Anti-filters tab ───────────────────────────────────────────────────────

async function renderAntiFilters() {
  const af = await getAntiFilters();
  const el = document.getElementById('tab-antifilters');

  el.innerHTML = `
    <h1 class="page-title">Anti-Filters</h1>
    <p class="hint">Items from blocked brands or sellers will be hidden or dimmed depending on your Settings.</p>

    <div class="field-group">
      <h2 class="field-group__title">Blocked Brands</h2>
      <div class="chip-list" id="brand-chips">
        ${af.brands.map((r, i) => `<span class="chip">${esc(r.value)} <span class="chip__type">${r.matchType}</span><button class="chip__remove" data-remove-brand="${i}" title="Remove">×</button></span>`).join('')}
      </div>
      <div class="add-row">
        <input type="text" class="field__input" id="brand-input" placeholder="Brand name" />
        <select class="field__select" id="brand-match">
          <option value="contains">contains</option>
          <option value="exact">exact</option>
        </select>
        <button class="btn btn--primary btn--sm" id="add-brand">Add</button>
      </div>
    </div>

    <div class="field-group">
      <h2 class="field-group__title">Blocked Sellers</h2>
      <div class="chip-list" id="seller-chips">
        ${af.sellers.map((r, i) => `<span class="chip">${esc(r.value)} <span class="chip__type">${r.matchType}</span><button class="chip__remove" data-remove-seller="${i}" title="Remove">×</button></span>`).join('')}
      </div>
      <div class="add-row">
        <input type="text" class="field__input" id="seller-input" placeholder="Username" />
        <select class="field__select" id="seller-match">
          <option value="exact">exact</option>
          <option value="contains">contains</option>
        </select>
        <button class="btn btn--primary btn--sm" id="add-seller">Add</button>
      </div>
    </div>
  `;

  document.getElementById('add-brand').addEventListener('click', async () => {
    const value = document.getElementById('brand-input').value.trim();
    const matchType = document.getElementById('brand-match').value;
    if (!value) return;
    await addBrandRule({ value, matchType });
    renderTab('antifilters');
  });

  document.getElementById('add-seller').addEventListener('click', async () => {
    const value = document.getElementById('seller-input').value.trim();
    const matchType = document.getElementById('seller-match').value;
    if (!value) return;
    await addSellerRule({ value, matchType });
    renderTab('antifilters');
  });

  el.querySelectorAll('[data-remove-brand]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await removeBrandRule(parseInt(btn.dataset.removeBrand, 10));
      renderTab('antifilters');
    });
  });

  el.querySelectorAll('[data-remove-seller]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await removeSellerRule(parseInt(btn.dataset.removeSeller, 10));
      renderTab('antifilters');
    });
  });
}

// ── Ignored items tab ──────────────────────────────────────────────────────

async function renderIgnored() {
  const items = await getIgnoredItems();
  const el = document.getElementById('tab-ignored');
  const list = Object.values(items);

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Ignored Items (${list.length})</h1>
      ${list.length ? `<button class="btn btn--danger" id="clear-ignored">Clear all</button>` : ''}
    </div>
    <div id="ignored-list">
      ${list.length ? list.map(renderIgnoredRow).join('') : '<p class="empty">No ignored items. Use the card menu on Vinted to ignore items.</p>'}
    </div>`;

  document.getElementById('clear-ignored')?.addEventListener('click', async () => {
    if (!confirm('Remove all ignored items?')) return;
    await clearIgnoredItems();
    renderTab('ignored');
  });

  el.querySelectorAll('[data-unignore]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await removeIgnoredItem(btn.dataset.unignore);
      renderTab('ignored');
    });
  });
}

function renderIgnoredRow(item) {
  const date = new Date(item.ignoredAt).toLocaleDateString();
  return `
    <div class="card">
      ${item.imageUrl ? `<img class="card__thumb" src="${esc(item.imageUrl)}" alt="" />` : ''}
      <div class="card__main">
        <div class="card__title">${esc(item.title ?? item.id)}</div>
        <div class="card__meta">Ignored on ${date}</div>
      </div>
      <div class="card__actions">
        <button class="btn btn--ghost btn--sm" data-unignore="${item.id}">Unignore</button>
      </div>
    </div>`;
}

// ── Utilities ──────────────────────────────────────────────────────────────

function esc(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
