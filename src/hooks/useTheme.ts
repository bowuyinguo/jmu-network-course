import { useEffect, useState } from 'react';

export enum ThemePreference {
  SYSTEM = 'system',
  LIGHT = 'light',
  DARK = 'dark',
}

const STORAGE_KEY = 'jmu-network-theme-pref';

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return ThemePreference.SYSTEM;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (
      saved === ThemePreference.LIGHT ||
      saved === ThemePreference.DARK ||
      saved === ThemePreference.SYSTEM
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return ThemePreference.SYSTEM;
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readStoredPreference);
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const isDark =
    preference === ThemePreference.DARK ||
    (preference === ThemePreference.SYSTEM && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Ignore storage access errors
    }
  }, [preference]);

  return { preference, setPreference, isDark };
}
