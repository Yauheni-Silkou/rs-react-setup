import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EXTERNAL_LINKS } from '../shared/config';
import { HttpError } from '../shared/lib/http';
import { MOCK_CHARACTERS, createMockCharacterApi, renderAppWithRouter } from './test/renderApp';

describe('Master-detail Outlet', () => {
  it('opens character details beside list preserving page/search and closes back to list', async () => {
    const user = userEvent.setup();
    const api = createMockCharacterApi();
    api.fetchCharacterById.mockResolvedValueOnce(MOCK_CHARACTERS[1]);

    renderAppWithRouter(['/?page=2&search=smith'], api);
    await screen.findByText('Morty Smith');

    await user.click(screen.getByRole('link', { name: /morty smith/iu }));
    expect(screen.getByTestId('current-location')).toHaveTextContent(
      '/character/2?page=2&search=smith',
    );
    expect(await screen.findByText('Episodes')).toBeInTheDocument();
    expect(screen.getByText('51')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /close character details/iu }));
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=2&search=smith');
    });
    expect(
      screen.queryByRole('complementary', { name: /character details/iu }),
    ).not.toBeInTheDocument();
  });

  it('shows error inside detail panel for nonexistent or invalid character ID', async () => {
    const api = createMockCharacterApi();
    api.fetchCharacterById.mockRejectedValueOnce(
      new HttpError(404, 'Character #999999 was not found.'),
    );

    renderAppWithRouter(['/character/999999?page=1'], api);
    expect(await screen.findByRole('alert')).toHaveTextContent('Character #999999 was not found.');
  });

  it('shows validation error inside detail panel for non-numeric character ID', async () => {
    renderAppWithRouter(['/character/abc?page=1']);
    await screen.findByText('Rick Sanchez');

    expect(screen.getByText('Character ID must be a positive integer.')).toBeInTheDocument();
  });
});

describe('About page and 404 fallback route', () => {
  it('navigates to About page with RS School link and returns to catalog', async () => {
    const user = userEvent.setup();
    renderAppWithRouter(['/?page=1']);
    await screen.findByText('Rick Sanchez');

    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(screen.getByRole('heading', { name: /about character catalog/iu })).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: /rolling scopes school react course/iu,
      }),
    ).toHaveAttribute('href', EXTERNAL_LINKS.rsSchoolReactCourse);

    await user.click(screen.getByRole('link', { name: /back to catalog/iu }));
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1');
    });
  });

  it('renders 404 page in place for unknown routes with link back to catalog', async () => {
    const user = userEvent.setup();
    renderAppWithRouter(['/unknown-route']);

    expect(screen.getByRole('heading', { name: /404 — page not found/iu })).toBeInTheDocument();
    expect(screen.getByText('/unknown-route', { selector: 'code' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /return to catalog/iu }));
    await waitFor(() => {
      expect(screen.getByTestId('current-location')).toHaveTextContent('/?page=1');
    });
  });
});
