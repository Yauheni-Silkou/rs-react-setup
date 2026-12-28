import type { JSX } from 'react';
import { useTheme } from './ThemeContext';

export function ThemeToggle(): JSX.Element {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const nextLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={nextLabel}
      aria-pressed={isDark}
    >
      {isDark ? 'Light mode' : 'Dark mode'}
    </button>
  );
}
