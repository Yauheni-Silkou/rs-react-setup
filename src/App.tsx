/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import type { JSX } from 'react';
import { App as WeatherDashboardApp, type AppProps } from './app/App';

export function App(props: AppProps): JSX.Element {
  return <WeatherDashboardApp {...props} />;
}

export default App;
