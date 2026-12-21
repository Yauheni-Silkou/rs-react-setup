import type { ReactElement } from 'react';
import { NavLink, Outlet } from 'react-router';
import { APP_ROUTES } from '../../../shared/config';
import { buildCatalogSearchParams } from '../../../shared/lib/url';

const DEFAULT_CATALOG_LINK = `${APP_ROUTES.root}?${buildCatalogSearchParams({}).toString()}`;

function getNavLinkClassName({ isActive }: { isActive: boolean }): string {
  return isActive ? 'nav__link nav__link--active' : 'nav__link';
}

export function MainLayout(): ReactElement {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <NavLink to={DEFAULT_CATALOG_LINK} className="app-brand">
            Rick &amp; Morty Catalog
          </NavLink>
          <nav className="app-nav" aria-label="Primary navigation">
            <NavLink to={DEFAULT_CATALOG_LINK} end className={getNavLinkClassName}>
              Catalog
            </NavLink>
            <NavLink to={APP_ROUTES.about} className={getNavLinkClassName}>
              About
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
