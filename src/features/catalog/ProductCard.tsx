import type { JSX } from 'react';
import { formatCurrency } from '../../shared/format';
import type { Product } from '../../shared/types';
import { selectItemQuantity, useCartStore } from '../../store/useCartStore';

export interface ProductCardProps {
  product: Product;
}

interface ProductCardActionsProps {
  product: Product;
  quantity: number;
  onAdd: (product: Product) => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
}

function ProductCardActions({
  product,
  quantity,
  onAdd,
  onUpdateQuantity,
}: ProductCardActionsProps): JSX.Element {
  if (quantity === 0) {
    return (
      <button
        type="button"
        className="btn btn--primary"
        onClick={() => onAdd(product)}
        aria-label={`Add ${product.title} to cart`}
      >
        Add to cart
      </button>
    );
  }

  return (
    <fieldset className="quantity-stepper" aria-label={`Quantity for ${product.title}`}>
      <button
        type="button"
        className="btn btn--secondary btn--icon"
        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
        aria-label={`Decrease quantity of ${product.title}`}
      >
        −
      </button>
      <span className="quantity-stepper__value" aria-live="polite">
        {quantity} in cart
      </span>
      <button
        type="button"
        className="btn btn--secondary btn--icon"
        onClick={() => onUpdateQuantity(product.id, quantity + 1)}
        aria-label={`Increase quantity of ${product.title}`}
      >
        +
      </button>
    </fieldset>
  );
}

export function ProductCard({ product }: ProductCardProps): JSX.Element {
  const quantity = useCartStore(selectItemQuantity(product.id));
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  return (
    <article className="product-card" aria-label={product.title}>
      <div className="product-card__media">
        <img
          src={product.image}
          alt={product.title}
          className="product-card__image"
          loading="lazy"
        />
      </div>

      <div className="product-card__body">
        <span className="product-card__category">{product.category}</span>
        <h3 className="product-card__title">{product.title}</h3>
        <p className="product-card__price">{formatCurrency(product.price)}</p>
      </div>

      <div className="product-card__actions">
        <ProductCardActions
          product={product}
          quantity={quantity}
          onAdd={addItem}
          onUpdateQuantity={updateQuantity}
        />
      </div>
    </article>
  );
}
