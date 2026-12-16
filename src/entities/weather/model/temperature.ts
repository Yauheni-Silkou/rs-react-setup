import type { Units } from './types';

const CELSIUS_TO_FAHRENHEIT_FACTOR = 9 / 5;
const CELSIUS_TO_FAHRENHEIT_OFFSET = 32;

export function celsiusToFahrenheit(tempC: number): number {
  return tempC * CELSIUS_TO_FAHRENHEIT_FACTOR + CELSIUS_TO_FAHRENHEIT_OFFSET;
}

export function formatTemperature(tempC: number, units: Units): string {
  if (units === 'imperial') {
    const tempF = Math.round(celsiusToFahrenheit(tempC));
    return `${tempF}°F`;
  }

  return `${Math.round(tempC)}°C`;
}
