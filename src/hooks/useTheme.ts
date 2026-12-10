import { useState, useEffect, useCallback } from 'react';

export type ResolvedTheme = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

const THEME_STORAGE_KEY = 'cfp651_theme';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function applyThemeToDocument(theme: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() => getStoredPreference());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const resolvedTheme: ResolvedTheme = preference === 'system' ? systemTheme : preference;

  // Apply .dark class to <html> whenever resolvedTheme changes
  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  // Listen to browser/OS theme changes in real time
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light');
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    const currentSystem = getSystemTheme();

    try {
      // If toggling back to match the browser/OS theme, clear override so auto-detection resumes
      if (nextTheme === currentSystem) {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
        setPreference('system');
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        setPreference(nextTheme);
      }
    } catch {
      setPreference(nextTheme);
    }
  }, [resolvedTheme]);

  return {
    theme: resolvedTheme,
    isDark: resolvedTheme === 'dark',
    preference,
    toggleTheme,
  };
}
