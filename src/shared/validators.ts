import type { CartItem, CartItemsMap, Product } from './types';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    typeof value.title === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    typeof value.description === 'string' &&
    typeof value.category === 'string' &&
    typeof value.image === 'string'
  );
}

export function isProductArray(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every((item) => isProduct(item));
}

export function isCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'number' &&
    Number.isInteger(value.id) &&
    value.id > 0 &&
    typeof value.title === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    typeof value.image === 'string' &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

export function sanitizeCartItemsMap(value: unknown): CartItemsMap {
  if (!isRecord(value)) {
    return {};
  }

  const sanitized: CartItemsMap = {};

  for (const [key, entry] of Object.entries(value)) {
    const numericKey = Number(key);
    if (Number.isInteger(numericKey) && isCartItem(entry) && entry.id === numericKey) {
      sanitized[numericKey] = {
        id: entry.id,
        title: entry.title,
        price: entry.price,
        image: entry.image,
        quantity: entry.quantity,
      };
    }
  }

  return sanitized;
}
