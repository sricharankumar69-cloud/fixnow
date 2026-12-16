export function estimateTotal(items: { quantity: number; unitPrice: number }[]) {
  if (!items.length) return null;
  let total = 0;
  for (const { quantity, unitPrice } of items) {
    const paise = Math.round(unitPrice * 100);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 2147483647 ||
        !Number.isFinite(unitPrice) || unitPrice < 0 || paise / 100 !== unitPrice) return null;
    total += quantity * paise;
    if (total > 9999999999) return null;
  }
  return total / 100;
}
