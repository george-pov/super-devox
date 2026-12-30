export function acceptsOrder(items: readonly unknown[]) {
  return items.length <= 10;
}
