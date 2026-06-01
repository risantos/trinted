import { getFilterPresets, addIgnoredItem, addTrackedItem, addBrandRule, addSellerRule } from '../../src/storage/index.js';
import { extractPresetParams, buildUrlWithPreset, isCatalogPage, isItemPage } from '../../src/utils/url.js';
import { formatCents } from '../../src/utils/format.js';

const root = document.getElementById('root');

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url ?? '';

  if (!url.match(/vinted\./)) {
    renderNotOnVinted();
    return;
  }

  const presets = await getFilterPresets();

  if (isItemPage(url)) {
    const response = await sendToContent(tab.id, { type: 'GET_PAGE_CONTEXT' }).catch(() => null);
    renderItemPage(tab, response?.item ?? null, presets);
  } else if (isCatalogPage(url)) {
    renderCatalogPage(tab, url, presets);
  } else {
    renderGenericVinted(presets);
  }
}

function renderNotOnVinted() {
  root.innerHTML = `
    <div class="state state--empty">
      <p class="state__msg">You're not on Vinted.</p>
      <a class="btn btn--primary" href="https://www.vinted.com" target="_blank">Open Vinted</a>
    </div>`;
}

function renderGenericVinted(presets) {
  root.innerHTML = `
    <div class="state state--empty">
      <p class="state__msg">Navigate to a catalog or item page.</p>
      ${renderPresetsSection(presets)}
      ${renderFooter()}
    </div>`;
  bindPresetButtons(presets, null);
}

function renderCatalogPage(tab, url, presets) {
  root.innerHTML = `
    <section class="section">
      <h2 class="section__title">Filter Presets</h2>
      ${renderPresetsSection(presets)}
      <button class="btn btn--secondary btn--full" id="save-preset">＋ Save current filters</button>
    </section>
    ${renderFooter()}`;

  bindPresetButtons(presets, tab.id);

  document.getElementById('save-preset').addEventListener('click', async () => {
    const name = prompt('Name this filter preset:');
    if (!name?.trim()) return;
    const params = extractPresetParams(url);
    await import('../../src/storage/filter-presets.js').then(m => m.addFilterPreset({ name: name.trim(), params }));
    init(); // re-render
  });
}

function renderItemPage(tab, item, presets) {
  const hasItem = !!item?.id;

  root.innerHTML = `
    <section class="section">
      ${hasItem ? `
        <div class="item-summary">
          <div class="item-summary__title">${esc(item.title ?? 'Unknown item')}</div>
          <div class="item-summary__meta">
            ${item.priceCents != null ? `<span class="item-summary__price">${formatCents(item.priceCents)} €</span>` : ''}
            ${item.brand ? `<span class="item-summary__brand">${esc(item.brand)}</span>` : ''}
          </div>
        </div>
        <div class="action-list">
          <button class="btn btn--secondary btn--full" id="action-ignore">Ignore this item</button>
          <button class="btn btn--secondary btn--full" id="action-track" ${item.priceCents == null ? 'disabled title="No price detected"' : ''}>Track price</button>
          ${item.brand ? `<button class="btn btn--secondary btn--full" id="action-block-brand">Block brand: ${esc(item.brand)}</button>` : ''}
          ${item.seller ? `<button class="btn btn--secondary btn--full" id="action-block-seller">Block seller: ${esc(item.seller)}</button>` : ''}
        </div>
      ` : `<p class="state__msg">Could not read item details from this page.</p>`}
    </section>
    ${renderFooter()}`;

  if (!hasItem) return;

  document.getElementById('action-ignore')?.addEventListener('click', async () => {
    await addIgnoredItem(item);
    showFeedback('action-ignore', 'Ignored ✓');
  });

  document.getElementById('action-track')?.addEventListener('click', async () => {
    await addTrackedItem(item);
    showFeedback('action-track', 'Tracking ✓');
  });

  document.getElementById('action-block-brand')?.addEventListener('click', async () => {
    await addBrandRule({ value: item.brand, matchType: 'contains' });
    showFeedback('action-block-brand', 'Brand blocked ✓');
  });

  document.getElementById('action-block-seller')?.addEventListener('click', async () => {
    await addSellerRule({ value: item.seller, matchType: 'exact' });
    showFeedback('action-block-seller', 'Seller blocked ✓');
  });
}

function renderPresetsSection(presets) {
  const list = Object.values(presets);
  if (!list.length) return '<p class="state__msg state__msg--small">No presets saved yet.</p>';
  return `<div class="preset-list">${list.map(p => `
    <button class="btn btn--preset" data-preset-id="${p.id}">${esc(p.name)}</button>`).join('')}
  </div>`;
}

function renderFooter() {
  return `<footer class="footer"><a class="footer__link" href="#" id="open-options">Settings & more</a></footer>`;
}

function bindPresetButtons(presets, tabId) {
  document.querySelectorAll('[data-preset-id]').forEach(btn => {
    const preset = presets[btn.dataset.presetId];
    if (!preset) return;
    btn.addEventListener('click', async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const newUrl = buildUrlWithPreset(tab.url, preset.params);
      chrome.tabs.update(tab.id, { url: newUrl });
      window.close();
    });
  });

  document.getElementById('open-options')?.addEventListener('click', e => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
    window.close();
  });
}

function showFeedback(btnId, text) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.textContent = text;
  btn.disabled = true;
}

function sendToContent(tabId, message) {
  return chrome.tabs.sendMessage(tabId, message);
}

function esc(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

init();
