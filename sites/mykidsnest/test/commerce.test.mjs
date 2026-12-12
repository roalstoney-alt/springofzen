import test from 'node:test';
import assert from 'node:assert/strict';
import { isPurchasable, products } from '../public/assets/commerce/products.js';

const expected = [
  ['L1', 'L1', 'MKN-VC-L1', '4623671163', 'INSTANT_DOWNLOAD', 12.46, 22.66],
  ['L2', 'D0', 'MKN-VC-D0', '4638266373', 'MADE_TO_ORDER', 31.21, 56.74],
  ['L3', 'D1', 'MKN-VC-D1', '4638277273', 'MADE_TO_ORDER', 93.68, 170.34],
];

test('all three stable product IDs point to distinct verified Etsy offers', () => {
  assert.deepEqual(products.map((p) => [
    p.id, p.level, p.sku, p.listingId, p.deliveryType, p.observedPrice.sale, p.observedPrice.original,
  ]), expected);
  assert.equal(new Set(products.map((p) => p.listingUrl)).size, 3);
  for (const product of products) {
    assert.equal(product.status, 'VERIFIED_AVAILABLE');
    assert.equal(product.listingCheckedOn, '2026-12-12');
    assert.equal(product.verifiedOn, product.listingCheckedOn);
    assert.equal(product.observedPrice.observedOn, product.verifiedOn);
    assert.equal(product.observedPrice.currency, 'USD');
    assert.equal(isPurchasable(product), true, product.id);
    assert.equal(Object.hasOwn(product, 'price'), false);
  }
  const [kit, concept, handover] = products;
  assert.match(kit.format, /six-page.*PDF.*ZIP.*five JPGs.*four labelled detail crops/);
  assert.doesNotMatch(kit.format, /PNG/);
  assert.match(concept.format, /one consolidated revision/);
  assert.match(handover.format, /XLSX.*two consolidated revisions/);
  for (const product of [concept, handover]) assert.match(product.orderInstructions, /Order on Etsy.*Etsy Messages/);
});

test('the purchase gate rejects unverified status and mismatched Etsy destinations', () => {
  const verified = products[0];
  for (const overrides of [
    { verifiedOn: null },
    { status: 'HOLD' },
    { listingUrl: null },
    { listingUrl: products[1].listingUrl },
    { listingUrl: 'https://www.etsy.com.evil.invalid/listing/123' },
    { listingUrl: 'https://www.etsy.com/shop/Mykidsnest' },
    { cta: 'unavailable' },
  ]) {
    assert.equal(isPurchasable({ ...verified, ...overrides }), false);
  }
});
