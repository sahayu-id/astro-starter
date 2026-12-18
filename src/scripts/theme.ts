import { themePreferences } from '../config/site';

export const themeStorageKey = 'astro-starter:theme';

export function connectThemeControls(
  root: Pick<HTMLElement, 'dataset'>,
  controls: Iterable<HTMLSelectElement>,
) {
  const selects = Array.from(controls);
  for (const select of selects) {
    select.value = root.dataset.theme ?? select.value;
    select.disabled = false;

    select.addEventListener('change', () => {
      const preference = themePreferences.find(
        (value) => value === select.value,
      );
      if (!preference) return;

      root.dataset.theme = preference;
      for (const control of selects) control.value = preference;

      try {
        localStorage.setItem(themeStorageKey, preference);
      } catch {
        // The chosen theme can still apply to the current page.
      }
    });
  }
}
