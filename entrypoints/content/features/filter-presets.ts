import { CSS_CLASSES } from '../../../src/constants';
import { addFilterPreset } from '../../../src/storage/filter-presets';
import { extractPresetParams, buildUrlWithPreset } from '../../../src/utils/url';
import type { FilterPresetModel } from '../../../src/types';

export function injectPresetBar(presetsMap: Record<string, FilterPresetModel>, containerSelector: string): void {
  removePresetBar();

  const presets = Object.values(presetsMap);

  const bar = document.createElement('div');
  bar.className = CSS_CLASSES.PRESET_BAR;
  bar.setAttribute('data-trinted-ui', 'preset-bar');

  // Save current filters button
  const saveBtn = document.createElement('button');
  saveBtn.className = 'trinted-preset-save';
  saveBtn.textContent = '＋ Save filters';
  saveBtn.addEventListener('click', async () => {
    const name = prompt('Name this filter preset:');
    if (!name?.trim()) return;
    const params = extractPresetParams(location.href);
    const preset = await addFilterPreset({ name: name.trim(), params });
    presetsMap[preset.id] = preset;
    injectPresetBar(presetsMap, containerSelector);
  });
  bar.appendChild(saveBtn);

  // Preset buttons
  for (const preset of presets) {
    const btn = document.createElement('button');
    btn.className = 'trinted-preset-btn';
    btn.textContent = preset.name;
    btn.title = `Apply: ${preset.name}`;
    btn.addEventListener('click', () => {
      window.location.href = buildUrlWithPreset(location.href, preset.params);
    });
    bar.appendChild(btn);
  }

  // Insert before catalog grid
  const container = document.querySelector(containerSelector) ?? document.querySelector('[data-testid="catalog-items-list"]');
  if (container?.parentElement) {
    container.parentElement.insertBefore(bar, container);
  } else {
    document.body.prepend(bar);
  }
}

export function removePresetBar(): void {
  document.querySelector(`[data-trinted-ui="preset-bar"]`)?.remove();
}
