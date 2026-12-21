import type { ReactElement } from 'react';
import { Outlet, useParams } from 'react-router';
import { CharacterListPanel } from '../../../widgets/character-list';

export function CatalogPage(): ReactElement {
  const params = useParams();
  const hasDetailOpen = params.id !== undefined;

  return (
    <div
      className={hasDetailOpen ? 'catalog-workspace catalog-workspace--split' : 'catalog-workspace'}
    >
      <CharacterListPanel />
      <Outlet />
    </div>
  );
}
