import { useEffect, type JSX } from 'react';
import { useProductsStore } from '../../store/useProductsStore';
import { ProductCard } from './ProductCard';

function LoadingCatalogState(): JSX.Element {
  return (
    <output className="feedback-panel" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>Loading catalog products...</p>
    </output>
  );
}

interface ErrorCatalogStateProps {
  message: string | null;
  onRetry: () => void;
}

function ErrorCatalogState({ message, onRetry }: ErrorCatalogStateProps): JSX.Element {
  return (
    <div className="feedback-panel feedback-panel--error" role="alert">
      <p>{message ?? 'Unable to load products.'}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

export function ProductList(): JSX.Element {
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);
  const error = useProductsStore((state) => state.error);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    if (status === 'idle') {
      void fetchProducts();
    }
  }, [status, fetchProducts]);

  if (status === 'idle' || status === 'loading') {
    return <LoadingCatalogState />;
  }

  if (status === 'error') {
    return <ErrorCatalogState message={error} onRetry={() => void fetchProducts()} />;
  }

  if (products.length === 0) {
    return (
      <output className="feedback-panel">
        <p>No products available at the moment.</p>
      </output>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
