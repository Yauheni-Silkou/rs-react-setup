import type { ReactElement } from 'react';
import { Route, Routes } from 'react-router';
import { AboutPage } from '../../pages/about';
import { CatalogPage } from '../../pages/catalog';
import { NotFoundPage } from '../../pages/not-found';
import { APP_ROUTES } from '../../shared/config';
import { CharacterDetailPanel } from '../../widgets/character-detail';
import { MainLayout } from '../../widgets/layout';

export function AppRouter(): ReactElement {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={APP_ROUTES.root} element={<CatalogPage />}>
          <Route path={APP_ROUTES.characterDetail} element={<CharacterDetailPanel />} />
        </Route>
        <Route path={APP_ROUTES.about} element={<AboutPage />} />
        <Route path={APP_ROUTES.notFound} element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
