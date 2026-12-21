import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MOCK_CHARACTERS, createMockCharacterApi, renderAppWithRouter } from './test/renderApp';

describe('Catalog initial load and URL normalization', () => {
  it('normalizes root / to /?page=1, shows loading indicator, and renders list', async () => {
    const { api } = renderAppWithRouter(['/']);

    expect(screen.getByRole('status')).toHaveTextContent(/loading characters/iu);
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: /character details/iu }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1');
    expect(api.fetchCharacters).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, search: '' }),
    );
  });

  it('normalizes invalid page query parameters to ?page=1', async () => {
    renderAppWithRouter(['/?page=abc']);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1');
  });
});

describe('Catalog pagination', () => {
  it('navigates between pages via Next and Previous buttons', async () => {
    const user = userEvent.setup();
    const api = createMockCharacterApi();
    api.fetchCharacters.mockResolvedValueOnce({
      info: { count: 40, pages: 2, nextPage: 2, prevPage: null },
      results: [MOCK_CHARACTERS[0]],
    });
    api.fetchCharacters.mockResolvedValueOnce({
      info: { count: 40, pages: 2, nextPage: null, prevPage: 1 },
      results: [MOCK_CHARACTERS[1]],
    });

    renderAppWithRouter(['/?page=1'], api);
    await screen.findByText('Rick Sanchez');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=2');

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1');
    });
  });
});

describe('Catalog search, empty state, and error recovery', () => {
  it('updates ?search= on submit, resets page to 1, and clears search', async () => {
    const user = userEvent.setup();
    const api = createMockCharacterApi();
    renderAppWithRouter(['/?page=2'], api);
    await screen.findByText('Rick Sanchez');

    const input = screen.getByLabelText(/search characters by name/iu);
    await user.type(input, 'morty');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1&search=morty');
    });

    await user.click(screen.getByRole('button', { name: 'Clear' }));
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1');
    });
  });

  it('renders empty state when search returns no characters and retries on API error', async () => {
    const user = userEvent.setup();
    const api = createMockCharacterApi();
    api.fetchCharacters.mockRejectedValueOnce(new Error('Network offline'));
    api.fetchCharacters.mockResolvedValueOnce({
      info: { count: 0, pages: 0, nextPage: null, prevPage: null },
      results: [],
    });

    renderAppWithRouter(['/?page=1&search=unknown'], api);
    expect(await screen.findByRole('alert')).toHaveTextContent('Network offline');

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/no characters found for "unknown"/iu)).toBeInTheDocument();
  });
});
