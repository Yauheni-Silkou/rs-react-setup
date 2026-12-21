import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { APP_ROUTES, EXTERNAL_LINKS } from '../../../shared/config';
import { buildCatalogSearchParams } from '../../../shared/lib/url';

const BACK_TO_CATALOG_URL = `${APP_ROUTES.root}?${buildCatalogSearchParams({}).toString()}`;

export function AboutPage(): ReactElement {
  return (
    <section className="info-page" aria-labelledby="about-heading">
      <h1 id="about-heading" className="page-title">
        About Character Catalog
      </h1>
      <p className="info-page__text">
        This Single-Page Application demonstrates URL-driven pagination, search filtering, and
        master-detail navigation built with React, TypeScript, and React Router in Feature-Sliced
        Design architecture.
      </p>
      <p className="info-page__text">
        Created by <strong>Yauheni Silkou</strong> as part of the{' '}
        <a
          href={EXTERNAL_LINKS.rsSchoolReactCourse}
          target="_blank"
          rel="noopener noreferrer"
          className="external-link"
        >
          Rolling Scopes School React Course
        </a>
        .
      </p>
      <div className="info-page__actions">
        <Link to={BACK_TO_CATALOG_URL} className="btn btn--primary">
          Back to Catalog
        </Link>
      </div>
    </section>
  );
}
