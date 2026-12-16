import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard — temperature formatting', () => {
  it('displays temperature in °C when units are metric', () => {
    render(
      <WeatherCard
        location={{
          name: 'Minsk',
          units: 'metric',
          status: 'success',
          weather: { tempC: 18, code: 1, fetchedAt: 1700000000000 },
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByText('18°C')).toBeInTheDocument();
    expect(screen.getByText('Mainly clear')).toBeInTheDocument();
  });

  it('displays converted temperature in °F when units are imperial', () => {
    render(
      <WeatherCard
        location={{
          name: 'New York',
          units: 'imperial',
          status: 'success',
          weather: { tempC: 18, code: 0, fetchedAt: 1700000000000 },
        }}
      />,
    );

    expect(screen.getByText('64°F')).toBeInTheDocument();
    expect(screen.getByText('Clear sky')).toBeInTheDocument();
  });
});

describe('WeatherCard — loading and error states', () => {
  it('shows loading status and disables refresh button while status is loading', () => {
    render(
      <WeatherCard
        location={{
          name: 'London',
          units: 'metric',
          status: 'loading',
        }}
        onRefetch={vi.fn()}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Loading weather for London...');
    expect(screen.getByRole('button', { name: 'Refresh London' })).toBeDisabled();
  });

  it('renders error message inside an alert role when status is error', () => {
    render(
      <WeatherCard
        location={{
          name: 'Paris',
          units: 'metric',
          status: 'error',
          error: 'Service unavailable',
        }}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Service unavailable');
  });
});
