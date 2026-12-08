import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractMessage } from '../src/utils/errors.ts';
import {
  addToCart, changeQty, removeFromCart, cartTotal, cartPieces, toPayloadCart, starCount, lineFromMenu,
} from '../src/utils/cart.ts';
import { Validators } from '../src/utils/validators.ts';
import { money, formatDateTime, newOrderNumber } from '../src/utils/format.ts';

const burger = { id: 1, name: 'Burger', image: null, category: 'Main Course', description: '', price: 5.25, rating: 4 };
const cake = { id: 2, name: 'Cake', image: null, category: 'Dessert', description: '', price: 3.1, rating: 2 };

test('extractMessage: plain string error', () => {
  assert.equal(extractMessage({ error: 'Wrong password!!' }, 'x'), 'Wrong password!!');
});
test('extractMessage: validate.js field object is flattened (used to crash <Text>)', () => {
  const msg = extractMessage({ error: { email: ['Email is not valid'], password: ['Password is required'] } }, 'x');
  assert.equal(msg, 'Email is not valid\nPassword is required');
});
test('extractMessage: {message} form and fallback', () => {
  assert.equal(extractMessage({ message: 'Invalid Token' }, 'x'), 'Invalid Token');
  assert.equal(extractMessage({}, 'fallback'), 'fallback');
  assert.equal(extractMessage(null, 'fallback'), 'fallback');
});

test('cart: adding same item twice increments qty and total, original line untouched', () => {
  const a = addToCart([], burger);
  const b = addToCart(a, burger);
  assert.equal(b.length, 1);
  assert.equal(b[0].qty, 2);
  assert.equal(b[0].total, 10.5);
  assert.equal(a[0].qty, 1, 'previous state must not be mutated');
});
test('cart: qty never drops below 1, remove deletes, totals are rounded', () => {
  let c = addToCart(addToCart([], burger), cake);
  c = changeQty(c, 'Burger', -5);
  assert.equal(c[0].qty, 1);
  c = changeQty(c, 'Cake', 2);
  assert.equal(c[1].total, 9.3);
  assert.equal(cartTotal(c), 14.55);
  assert.equal(cartPieces(c), 4);
  assert.deepEqual(removeFromCart(c, 'Burger').map((l) => l.name), ['Cake']);
});
test('cart: payload only carries what /order/save needs', () => {
  assert.deepEqual(toPayloadCart([lineFromMenu(burger, 2)]), [{ name: 'Burger', qty: 2, price: 5.25 }]);
});
test('rating stars: safe with zero max, scales to 10', () => {
  assert.equal(starCount(5, 0), 0);
  assert.equal(starCount(0, 10), 0);
  assert.equal(starCount(5, 10), 5);
  assert.equal(starCount(99, 10), 10);
});

test('validators mirror backend rules', () => {
  assert.equal(Validators.loginPassword('abc123'), undefined, '6-char password must be able to sign in');
  assert.ok(Validators.loginPassword('abc12'));
  assert.ok(Validators.newPassword('abcdefgh'));       // no digit
  assert.ok(Validators.newPassword('12345678'));       // no letter
  assert.equal(Validators.newPassword('abcd1234'), undefined);
  assert.ok(Validators.customerName('Bob'));           // backend minimum is 6
  assert.equal(Validators.customerName('Customer 00123'), undefined);
  assert.ok(Validators.email('nope'));
  assert.equal(Validators.email('admin@administrator.example.com'), undefined);
  assert.ok(Validators.confirmPassword('a', 'b'));
});

test('format helpers', () => {
  assert.equal(money(3), '$3.00');
  assert.equal(money('4.5'), '$4.50');
  assert.equal(money(undefined), '$0.00');
  assert.equal(formatDateTime(undefined), '-');
  assert.equal(formatDateTime('garbage'), '-');
  assert.equal(newOrderNumber(new Date(2026, 11, 7), () => 0.5), '2026120700501');
});
