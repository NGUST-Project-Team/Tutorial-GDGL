const root = document.documentElement;
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]'));

function isDark(): boolean {
  return root.dataset.theme === 'dark';
}

function syncLabels(): void {
  for (const button of buttons) {
    const label = isDark() ? button.dataset.labelLight : button.dataset.labelDark;
    if (label) {
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
    }
    button.setAttribute('aria-pressed', String(isDark()));
  }
}

function applyTheme(theme: 'light' | 'dark'): void {
  root.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    /* localStorage 可能被停用，忽略即可 */
  }
  syncLabels();
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    applyTheme(isDark() ? 'light' : 'dark');
  });
}

window.addEventListener('storage', (event) => {
  if (event.key === 'theme' && (event.newValue === 'light' || event.newValue === 'dark')) {
    applyTheme(event.newValue);
  }
});

syncLabels();

export {};
