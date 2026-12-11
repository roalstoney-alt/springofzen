import test from 'node:test';
import assert from 'node:assert/strict';
import { isPurchasable, products } from '../public/assets/commerce/products.js';

test('only an explicitly verified Etsy offer can create a checkout path', () => {
  const kit = products.find(({ id }) => id === 'L1');
  const verified = { ...kit, status: 'VERIFIED_AVAILABLE', cta: 'etsy', verifiedOn: '2026-12-11' };
  assert.equal(isPurchasable(verified), true);
  for (const product of products) {
    assert.equal(isPurchasable(product), false, product.id);
    assert.equal(isPurchasable({ ...product, listingUrl: verified.listingUrl, cta: 'etsy', verifiedOn: verified.verifiedOn }), false, product.id);
  }
  for (const overrides of [
    { verifiedOn: null },
    { listingUrl: null },
    { listingUrl: 'https://www.etsy.com.evil.invalid/listing/123' },
    { listingUrl: 'https://www.etsy.com/shop/Mykidsnest' },
    { cta: 'unavailable' },
  ]) {
    assert.equal(isPurchasable({ ...verified, ...overrides }), false);
  }
});
