export function scaleQuantity(quantity: number, base: number, count: number) {
  if (base <= 0 || count <= 0) throw new RangeError('Invalid serving count');
  return Number(((quantity * count) / base).toPrecision(4));
}
