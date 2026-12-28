/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import type { JSX } from 'react';
import { AppRouter } from './app/AppRouter';
import { ThemeProvider } from './features/theme/ThemeContext';

export function App(): JSX.Element {
  return (
    <ThemeProvider>
      <AppRouter />
    </ThemeProvider>
  );
}
