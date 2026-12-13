export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round4(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

export function itemTotal(quantity: number, unitPrice: number): number {
  return round2(quantity * unitPrice);
}

export function sumItems(
  items: Array<{ quantity: number; unitPrice: number }>,
): number {
  return round2(
    items.reduce(
      (sum, item) => sum + itemTotal(item.quantity, item.unitPrice),
      0,
    ),
  );
}
