import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';

import { themePreferences, type ThemePreference } from '../src/config/site';
import BaseLayout from '../src/layouts/BaseLayout.astro';
import { connectThemeControls, themeStorageKey } from '../src/scripts/theme';

let startupScript: string;

beforeAll(async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(BaseLayout);
  const script = html.match(/<head>[^]*?<script>([^]*?)<\/script>/);
  if (!script) throw new Error('Theme startup script must run in the head.');
  startupScript = script[1];
});

afterEach(() => vi.unstubAllGlobals());

function initialize(configured: ThemePreference, read: () => string | null) {
  const root = { dataset: { theme: configured } };
  const getItem = vi.fn(read);
  const runStartup = new Function('document', 'localStorage', startupScript);
  runStartup({ documentElement: root }, { getItem });
  expect(getItem).toHaveBeenCalledWith(themeStorageKey);
  return root;
}

test.each(themePreferences)(
  'initializes with configured %s when storage is empty',
  (preference) => {
    expect(initialize(preference, () => null).dataset.theme).toBe(preference);
  },
);

test.each(themePreferences)(
  'restores stored %s ahead of a different default',
  (preference) => {
    const configured = preference === 'dark' ? 'light' : 'dark';
    expect(initialize(configured, () => preference).dataset.theme).toBe(
      preference,
    );
  },
);

test('ignores invalid saved preferences and blocked storage reads', () => {
  expect(initialize('system', () => 'invalid').dataset.theme).toBe('system');
  expect(
    initialize('dark', () => {
      throw new Error('Storage is blocked');
    }).dataset.theme,
  ).toBe('dark');
});

class ThemeSelect extends EventTarget {
  value = 'light';
  disabled = true;

  choose(preference: ThemePreference) {
    this.value = preference;
    this.dispatchEvent(new Event('change'));
  }
}

test('syncs controls with the restored preference and persists each choice', () => {
  const saved = new Map<string, string>([[themeStorageKey, 'dark']]);
  vi.stubGlobal('localStorage', {
    setItem: (key: string, value: string) => saved.set(key, value),
  });
  const root = initialize('light', () => saved.get(themeStorageKey) ?? null);
  const first = new ThemeSelect();
  const second = new ThemeSelect();
  connectThemeControls(root, [first, second] as unknown as HTMLSelectElement[]);

  expect(first.disabled).toBe(false);
  expect(first.value).toBe('dark');
  expect(second.value).toBe('dark');

  for (const preference of themePreferences) {
    first.choose(preference);
    expect(root.dataset.theme).toBe(preference);
    expect(second.value).toBe(preference);
    expect(saved.get(themeStorageKey)).toBe(preference);
    expect(
      initialize('light', () => saved.get(themeStorageKey) ?? null).dataset
        .theme,
    ).toBe(preference);
  }
});

test('keeps the selected theme applied when storage writes fail', () => {
  vi.stubGlobal('localStorage', {
    setItem() {
      throw new Error('Storage is blocked');
    },
  });
  const root = initialize('system', () => null);
  const select = new ThemeSelect();
  connectThemeControls(root, [select] as unknown as HTMLSelectElement[]);

  select.choose('dark');
  expect(root.dataset.theme).toBe('dark');
  expect(select.value).toBe('dark');
});
