import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../../../entities/weather';
import { SavedLocations } from './SavedLocations';

function createSavedLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '53.9,27.5667',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.5667,
    units: 'metric',
    weather: { tempC: 16, code: 2, fetchedAt: 1700000000000 },
    status: 'success',
    ...overrides,
  };
}

describe('SavedLocations — empty state', () => {
  it('renders empty state guidance when locations list is empty', () => {
    render(<SavedLocations locations={[]} onRefetch={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Saved Locations' })).toBeInTheDocument();
    expect(
      screen.getByText('No saved locations yet. Search for a city and save it to your list.'),
    ).toBeInTheDocument();
  });
});

describe('SavedLocations — item actions', () => {
  it('renders saved cities and invokes onRefetch and onRemove with specific location id', async () => {
    const user = userEvent.setup();
    const onRefetch = vi.fn();
    const onRemove = vi.fn();

    const locations: SavedLocation[] = [
      createSavedLocation({ id: 'minsk-id', name: 'Minsk' }),
      createSavedLocation({ id: 'london-id', name: 'London', units: 'imperial' }),
    ];

    render(<SavedLocations locations={locations} onRefetch={onRefetch} onRemove={onRemove} />);

    await user.click(screen.getByRole('button', { name: 'Refresh Minsk' }));
    expect(onRefetch).toHaveBeenCalledWith('minsk-id');

    await user.click(screen.getByRole('button', { name: 'Remove Minsk' }));
    expect(onRemove).toHaveBeenCalledWith('minsk-id');
  });
});
