import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptsOrder } from './order.ts';

test('accepts an order with 9 items', () => {
  assert.equal(acceptsOrder(items(9)), true);
});

test('accepts an order with 10 items', () => {
  assert.equal(acceptsOrder(items(10)), true);
});

test('rejects an order with 11 items', () => {
  assert.equal(acceptsOrder(items(11)), false);
});

function items(count: number) {
  return Array.from({ length: count }, (_, index) => ({ id: index + 1 }));
}
