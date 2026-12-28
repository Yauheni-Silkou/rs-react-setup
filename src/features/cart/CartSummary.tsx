import type { JSX } from 'react';
import { Link } from 'react-router';
import { formatCurrency } from '../../shared/format';
import { selectCartTotalCount, selectCartTotalPrice, useCartStore } from '../../store/useCartStore';

export function CartSummary(): JSX.Element {
  const totalCount = useCartStore(selectCartTotalCount);
  const totalPrice = useCartStore(selectCartTotalPrice);
  const itemsLabel = totalCount === 1 ? '1 item' : `${totalCount} items`;

  return (
    <aside className="cart-summary" aria-label="Cart summary">
      <div className="cart-summary__stats">
        <span className="cart-summary__badge" aria-label="Cart item count">
          {itemsLabel}
        </span>
        <strong className="cart-summary__total" aria-label="Cart total price">
          {formatCurrency(totalPrice)}
        </strong>
      </div>
      <Link to="/cart" className="btn btn--primary cart-summary__link">
        View Cart
      </Link>
    </aside>
  );
}
