import type { ReactElement } from 'react';
import { Link, useLocation } from 'react-router';
import { APP_ROUTES } from '../../../shared/config';
import { buildCatalogSearchParams } from '../../../shared/lib/url';

const HOME_CATALOG_URL = `${APP_ROUTES.root}?${buildCatalogSearchParams({}).toString()}`;

export function NotFoundPage(): ReactElement {
  const location = useLocation();

  return (
    <section className="info-page" aria-labelledby="not-found-heading">
      <h1 id="not-found-heading" className="page-title">
        404 — Page Not Found
      </h1>
      <p className="info-page__text">
        The requested route <code>{location.pathname}</code> does not exist in this application.
      </p>
      <div className="info-page__actions">
        <Link to={HOME_CATALOG_URL} className="btn btn--primary">
          Return to Catalog
        </Link>
      </div>
    </section>
  );
}
