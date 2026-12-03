'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

const STORAGE_KEY = 'doodhwala-theme';
const THEME_EVENT = 'doodhwala-theme-change';
const ThemeContext = createContext(null);

function getPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || 'system';
  } catch {
    return 'system';
  }
}

function resolveTheme(preference) {
  if (preference === 'light' || preference === 'dark') return preference;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function getSnapshot() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function getServerSnapshot() {
  return 'light';
}

function subscribe(callback) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const handleSystemChange = () => {
    if (getPreference() === 'system') {
      applyTheme(media.matches ? 'dark' : 'light');
      callback();
    }
  };
  const handleStorageChange = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      applyTheme(resolveTheme(getPreference()));
      callback();
    }
  };

  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', handleStorageChange);
  media.addEventListener?.('change', handleSystemChange);

  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', handleStorageChange);
    media.removeEventListener?.('change', handleSystemChange);
  };
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((preference) => {
    const nextPreference = ['light', 'dark', 'system'].includes(preference)
      ? preference
      : 'system';
    try {
      window.localStorage.setItem(STORAGE_KEY, nextPreference);
    } catch {
      // The current page still changes when storage is unavailable.
    }
    applyTheme(resolveTheme(nextPreference));
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
