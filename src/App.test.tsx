import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { NewSavedLocationPayload, WeatherApiPort, WeatherData } from './entities/weather';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).

interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
  readonly reject: (reason?: unknown) => void;
}

function createDeferred<T>(): Deferred<T> {
  let resolveFn!: (value: T) => void;
  let rejectFn!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolve, reject) => {
    resolveFn = resolve;
    rejectFn = reject;
  });
  return { promise, resolve: resolveFn, reject: rejectFn };
}

function createMockPayload(
  overrides: Partial<NewSavedLocationPayload> = {},
): NewSavedLocationPayload {
  return {
    id: '53.9,27.5667',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.5667,
    units: 'metric',
    weather: { tempC: 18, code: 1, fetchedAt: 1700000000000 },
    ...overrides,
  };
}

function createMockWeatherApi(overrides: Partial<WeatherApiPort> = {}): WeatherApiPort {
  return {
    searchCityWeather: vi.fn(),
    refetchLocationWeather: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App — Scenario 1: search, loading indicator, and unit selection', () => {
  it('shows loading feedback during search and displays result in °F when imperial is selected', async () => {
    const user = userEvent.setup();
    const deferred = createDeferred<NewSavedLocationPayload>();
    const mockApi = createMockWeatherApi({
      searchCityWeather: vi.fn().mockReturnValue(deferred.promise),
    });

    render(<App weatherApi={mockApi} />);

    await user.type(screen.getByLabelText('City name'), 'New York');
    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByRole('status')).toHaveTextContent('Loading weather...');

    deferred.resolve(
      createMockPayload({
        id: '40.7128,-74.006',
        name: 'New York',
        units: 'imperial',
        weather: { tempC: 20, code: 0, fetchedAt: 1700000000000 },
      }),
    );

    expect(await screen.findByRole('heading', { name: 'New York' })).toBeInTheDocument();
    expect(screen.getByText('68°F')).toBeInTheDocument();
    expect(screen.queryByText('Loading weather...')).not.toBeInTheDocument();
  });
});

describe('App — Scenario 2: search error handling', () => {
  it('displays a human-readable alert when searchCityWeather fails', async () => {
    const user = userEvent.setup();
    const mockApi = createMockWeatherApi({
      searchCityWeather: vi.fn().mockRejectedValue(new Error('City "Atlantis" not found.')),
    });

    render(<App weatherApi={mockApi} />);

    await user.type(screen.getByLabelText('City name'), 'Atlantis');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('City "Atlantis" not found.');
  });
});

describe('App — Scenario 3: save, individual refetch, and remove', () => {
  it('saves searched city, refetches only the target card, and removes it on click', async () => {
    const user = userEvent.setup();
    const refetchDeferred = createDeferred<WeatherData>();
    const mockApi = createMockWeatherApi({
      searchCityWeather: vi.fn().mockResolvedValue(
        createMockPayload({
          id: 'minsk-id',
          name: 'Minsk',
          units: 'metric',
          weather: { tempC: 15, code: 2, fetchedAt: 1700000000000 },
        }),
      ),
      refetchLocationWeather: vi.fn().mockReturnValue(refetchDeferred.promise),
    });

    render(<App weatherApi={mockApi} />);

    await user.type(screen.getByLabelText('City name'), 'Minsk');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(await screen.findByRole('button', { name: 'Save location' }));

    const savedSection = screen.getByRole('region', { name: 'Saved Locations' });
    expect(within(savedSection).getByText('15°C')).toBeInTheDocument();

    await user.click(within(savedSection).getByRole('button', { name: 'Refresh Minsk' }));
    expect(within(savedSection).getByRole('status')).toHaveTextContent(
      'Loading weather for Minsk...',
    );

    refetchDeferred.resolve({ tempC: 23, code: 0, fetchedAt: 1700005000000 });
    expect(await within(savedSection).findByText('23°C')).toBeInTheDocument();

    await user.click(within(savedSection).getByRole('button', { name: 'Remove Minsk' }));
    expect(
      within(savedSection).getByText(
        'No saved locations yet. Search for a city and save it to your list.',
      ),
    ).toBeInTheDocument();
  });
});

describe('App — Scenario 4: persistence across reloads', () => {
  it('restores saved locations from localStorage when App remounts', async () => {
    const user = userEvent.setup();
    const mockApi = createMockWeatherApi({
      searchCityWeather: vi.fn().mockResolvedValue(
        createMockPayload({
          id: 'london-id',
          name: 'London',
          units: 'imperial',
          weather: { tempC: 10, code: 3, fetchedAt: 1700000000000 },
        }),
      ),
    });

    const { unmount } = render(<App weatherApi={mockApi} />);

    await user.type(screen.getByLabelText('City name'), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(await screen.findByRole('button', { name: 'Save location' }));

    unmount();
    render(<App weatherApi={mockApi} />);

    const savedSection = screen.getByRole('region', { name: 'Saved Locations' });
    expect(within(savedSection).getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(within(savedSection).getByText('50°F')).toBeInTheDocument();
  });
});
