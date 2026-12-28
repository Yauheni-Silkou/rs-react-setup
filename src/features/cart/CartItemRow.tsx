import type { JSX } from 'react';
import { formatCurrency } from '../../shared/format';
import type { CartItem } from '../../shared/types';
import { useCartStore } from '../../store/useCartStore';

export interface CartItemRowProps {
  item: CartItem;
}

export function CartItemRow({ item }: CartItemRowProps): JSX.Element {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const lineTotalCents = Math.round(item.price * 100) * item.quantity;

  return (
    <li className="cart-item">
      <img src={item.image} alt={item.title} className="cart-item__image" />
      <div className="cart-item__info">
        <h3 className="cart-item__title">{item.title}</h3>
        <p className="cart-item__unit-price">{formatCurrency(item.price)} each</p>
      </div>
      <fieldset className="quantity-stepper" aria-label={`Quantity controls for ${item.title}`}>
        <button
          type="button"
          className="btn btn--secondary btn--icon"
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          aria-label={`Decrease quantity of ${item.title}`}
        >
          −
        </button>
        <span className="quantity-stepper__value">{item.quantity}</span>
        <button
          type="button"
          className="btn btn--secondary btn--icon"
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          aria-label={`Increase quantity of ${item.title}`}
        >
          +
        </button>
      </fieldset>
      <div className="cart-item__subtotal">
        <strong>{formatCurrency(lineTotalCents / 100)}</strong>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => removeItem(item.id)}
          aria-label={`Remove ${item.title} from cart`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
