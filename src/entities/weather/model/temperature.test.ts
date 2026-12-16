import { describe, expect, it } from 'vitest';
import { celsiusToFahrenheit, formatTemperature } from './temperature';

describe('temperature utilities', () => {
  describe('celsiusToFahrenheit', () => {
    it('converts freezing and boiling points accurately', () => {
      expect(celsiusToFahrenheit(0)).toBe(32);
      expect(celsiusToFahrenheit(100)).toBe(212);
      expect(celsiusToFahrenheit(-40)).toBe(-40);
    });
  });

  describe('formatTemperature', () => {
    it('formats metric temperature rounded to nearest integer with °C', () => {
      expect(formatTemperature(18.4, 'metric')).toBe('18°C');
      expect(formatTemperature(18.6, 'metric')).toBe('19°C');
      expect(formatTemperature(-5.2, 'metric')).toBe('-5°C');
    });

    it('formats imperial temperature converted and rounded to nearest integer with °F', () => {
      expect(formatTemperature(18, 'imperial')).toBe('64°F');
      expect(formatTemperature(0, 'imperial')).toBe('32°F');
      expect(formatTemperature(-10, 'imperial')).toBe('14°F');
    });
  });
});
