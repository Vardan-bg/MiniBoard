'use client';

import { useLayoutEffect } from 'react';

const THEME_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';
let transitionTimeout: number | undefined;

function getDarkPreference() {
  const prefersDark = window.matchMedia(DARK_QUERY).matches;

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark') return true;
    if (savedTheme === 'light') return false;
  } catch {
    return prefersDark;
  }

  return prefersDark;
}

export default function ThemeToggle() {
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', getDarkPreference());
  }, []);

  function toggleTheme() {
    const nextTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';

    localStorage.setItem(THEME_KEY, nextTheme);
    const root = document.documentElement;

    localStorage.setItem(THEME_KEY, nextTheme);
    window.clearTimeout(transitionTimeout);
    root.classList.add('theme-transitioning');
    root.classList.toggle('dark', nextTheme === 'dark');

    transitionTimeout = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 250);
  }

  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      title="Toggle color theme"
      onClick={toggleTheme}
      className="inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true" className="dark:hidden">
        ☀
      </span>
      <span aria-hidden="true" className="hidden dark:inline">
        ☾
      </span>
      <span>Theme</span>
    </button>
  );
}
