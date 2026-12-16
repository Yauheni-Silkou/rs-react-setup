import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar — user input and submission', () => {
  it('submits trimmed city query with selected metric or imperial units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    const cityInput = screen.getByLabelText('City name');
    const unitsSelect = screen.getByLabelText('Units');
    const submitButton = screen.getByRole('button', { name: 'Search' });

    await user.type(cityInput, '  New York  ');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(submitButton);

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('New York', 'imperial');
  });

  it('does not call onSearch when submitted with empty or whitespace-only query', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByLabelText('City name'), '   ');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});

describe('SearchBar — loading state', () => {
  it('disables the submit button and shows loading label while isLoading is true', () => {
    render(<SearchBar onSearch={vi.fn()} isLoading />);

    const submitButton = screen.getByRole('button', { name: 'Searching...' });
    expect(submitButton).toBeDisabled();
  });
});
