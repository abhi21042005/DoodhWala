'use client';

import { useTheme } from '@/components/ThemeProvider';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  };

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className="dw-theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'Morning Pasture light mode' : 'Midnight Farm dark mode'}`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? 'Morning Pasture' : 'Midnight Farm'}`}
    >
      <span className="dw-theme-sky" aria-hidden="true">
        <span className="dw-theme-cloud dw-theme-cloud--one" />
        <span className="dw-theme-cloud dw-theme-cloud--two" />
        <span className="dw-theme-star dw-theme-star--one" />
        <span className="dw-theme-star dw-theme-star--two" />
        <span className="dw-theme-hill dw-theme-hill--back" />
        <span className="dw-theme-hill dw-theme-hill--front" />
      </span>
      <span className="dw-theme-orb" aria-hidden="true">
        {isDark ? (
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M19.8 15.1A8.4 8.4 0 0 1 8.9 4.2 8.6 8.6 0 1 0 19.8 15.1Z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="4.5" fill="currentColor" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <span className="sr-only">{isDark ? 'Night farm' : 'Day farm'}</span>
    </button>
  );
}
