import type { JSX } from 'react';
import { ProductList } from '../features/catalog/ProductList';

export function CatalogPage(): JSX.Element {
  return (
    <section className="page-section" aria-labelledby="catalog-heading">
      <div className="page-header-row">
        <div>
          <h1 id="catalog-heading" className="page-title">
            Product Catalog
          </h1>
          <p className="page-subtitle">Browse essentials and manage your cart in real time.</p>
        </div>
      </div>
      <ProductList />
    </section>
  );
}
