export function formatCurrency(amount: number): string {
  const safeCents = Number.isFinite(amount) ? Math.round(amount * 100) : 0;
  return `$${(safeCents / 100).toFixed(2)}`;
}
