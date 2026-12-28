import type { JSX } from 'react';
import { Link } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import { CartItemRow } from '../features/cart/CartItemRow';
import { formatCurrency } from '../shared/format';
import { selectCartTotalCount, selectCartTotalPrice, useCartStore } from '../store/useCartStore';

function EmptyCartView(): JSX.Element {
  return (
    <section className="page-section" aria-labelledby="cart-heading">
      <h1 id="cart-heading" className="page-title">
        Your Cart
      </h1>
      <div className="feedback-panel">
        <p>Your cart is currently empty.</p>
        <Link to="/" className="btn btn--primary">
          Browse products
        </Link>
      </div>
    </section>
  );
}

export function CartPage(): JSX.Element {
  const cartItems = useCartStore(useShallow((state) => Object.values(state.items)));
  const totalCount = useCartStore(selectCartTotalCount);
  const totalPrice = useCartStore(selectCartTotalPrice);
  const clearCart = useCartStore((state) => state.clearCart);

  if (cartItems.length === 0) {
    return <EmptyCartView />;
  }

  return (
    <section className="page-section" aria-labelledby="cart-heading">
      <div className="page-header-row">
        <h1 id="cart-heading" className="page-title">
          Your Cart ({totalCount})
        </h1>
        <button type="button" className="btn btn--secondary" onClick={clearCart}>
          Clear cart
        </button>
      </div>
      <ul className="cart-list">
        {cartItems.map((item) => (
          <CartItemRow key={item.id} item={item} />
        ))}
      </ul>
      <div className="cart-footer">
        <Link to="/" className="btn btn--secondary">
          Continue shopping
        </Link>
        <div className="cart-footer__total">
          <span>Order total:</span>
          <strong>{formatCurrency(totalPrice)}</strong>
        </div>
      </div>
    </section>
  );
}
