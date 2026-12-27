import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  canAdminApproveSeller,
  canBuyerPlaceOrder,
  canSellerPublish,
  dedupeProductsByImage,
  DELIVERY_FEE,
  filterAndSortProducts,
  getAllowedRoleTransitions,
  isConfirmPhraseValid,
  MAX_PRODUCT_IMAGES,
} from './commerce';
import type { Product } from '../types';

const sampleProducts: Product[] = [
  {
    id: '1',
    title: 'Minimal Urban Backpack',
    description: 'Clean everyday commuter backpack.',
    price: 4850,
    category: 'Bags',
    imageUrl: '/src/assets/images/aesthetic_backpack_studio_1798303475488.jpg',
    imageName: 'bag.jpg',
    colors: ['#1e293b'],
    stock: 10,
    status: 'Active',
    isNewArrival: true,
    sellerId: 's1',
    sellerName: 'Luxora Official',
    reviews: [],
    averageRating: 4.8,
    createdAt: '2026-01-03T00:00:00.000Z',
  },
  {
    id: '2',
    title: 'Smart Watch Pro',
    description: 'Track your lifestyle in style.',
    price: 8900,
    category: 'Watches',
    imageUrl: '/assets/aistudio/4_7f51bebf.jpg',
    imageName: 'watch.jpg',
    colors: ['#0f172a'],
    stock: 5,
    status: 'Active',
    isNewArrival: false,
    sellerId: 's1',
    sellerName: 'Luxora Official',
    reviews: [],
    averageRating: 4.2,
    createdAt: '2026-01-02T00:00:00.000Z',
  },
  {
    id: '3',
    title: 'Polarized Sunglasses',
    description: 'UV400 matte sunglasses.',
    price: 3400,
    category: 'Accessories',
    imageUrl: '/src/assets/images/aesthetic_sunglasses_apparel_1798303480398.jpg',
    imageName: 'sun.jpg',
    colors: ['#0f172a'],
    stock: 0,
    status: 'Inactive',
    isNewArrival: false,
    sellerId: 's2',
    sellerName: 'Style Hub',
    reviews: [],
    averageRating: 5.0,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

test('calculateCartTotals computes subtotal, delivery fee, and empty cart zero', () => {
  assert.deepEqual(calculateCartTotals([]), {
    itemCount: 0,
    subtotal: 0,
    deliveryFee: 0,
    total: 0,
  });

  const totals = calculateCartTotals([
    { price: 4850, quantity: 2 },
    { price: 3400, quantity: 1 },
  ]);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 13100);
  assert.equal(totals.deliveryFee, DELIVERY_FEE);
  assert.equal(totals.total, 13240);
});

test('isConfirmPhraseValid enforces exact trimmed case-insensitive match', () => {
  assert.equal(isConfirmPhraseValid('yes confirm'), true);
  assert.equal(isConfirmPhraseValid('  YES CONFIRM  '), true);
  assert.equal(isConfirmPhraseValid('yes'), false);
  assert.equal(isConfirmPhraseValid('confirm yes'), false);
});

test('canSellerPublish enforces email verification and admin approval', () => {
  assert.equal(canSellerPublish({ role: 'buyer', emailVerified: true, sellerStatus: 'none' }), false);
  assert.equal(
    canSellerPublish({ role: 'seller', emailVerified: false, sellerStatus: 'approved' }),
    false
  );
  assert.equal(
    canSellerPublish({ role: 'seller', emailVerified: true, sellerStatus: 'pending_approval' }),
    false
  );
  assert.equal(
    canSellerPublish({ role: 'seller', emailVerified: true, sellerStatus: 'approved' }),
    true
  );
  assert.equal(
    canSellerPublish({
      role: 'seller',
      emailVerified: true,
      sellerStatus: 'approved',
      isSuspended: true,
    }),
    false
  );
  assert.equal(canSellerPublish({ role: 'admin', emailVerified: true, sellerStatus: 'none' }), true);
});

test('canBuyerPlaceOrder requires verified email and non-suspended account', () => {
  assert.equal(canBuyerPlaceOrder({ emailVerified: false }), false);
  assert.equal(canBuyerPlaceOrder({ emailVerified: true }), true);
  assert.equal(canBuyerPlaceOrder({ emailVerified: true, isSuspended: true }), false);
});

test('canAdminApproveSeller blocks unverified or suspended sellers and non-sellers', () => {
  assert.equal(canAdminApproveSeller({ role: 'seller', emailVerified: false }), false);
  assert.equal(canAdminApproveSeller({ role: 'seller', emailVerified: true, isSuspended: true }), false);
  assert.equal(canAdminApproveSeller({ role: 'buyer', emailVerified: true }), false);
  assert.equal(canAdminApproveSeller({ role: 'seller', emailVerified: true }), true);
});

test('getAllowedRoleTransitions never allows promoting to admin or mutating admin', () => {
  assert.deepEqual(getAllowedRoleTransitions('buyer'), ['seller']);
  assert.deepEqual(getAllowedRoleTransitions('seller'), ['buyer']);
  assert.deepEqual(getAllowedRoleTransitions('admin'), []);
});

test('filterAndSortProducts filters by category, search, new arrival, and sorts correctly', () => {
  const bags = filterAndSortProducts(sampleProducts, { category: 'Bags' });
  assert.equal(bags.length, 1);
  assert.equal(bags[0].id, '1');

  const arrivals = filterAndSortProducts(sampleProducts, { arrivalOnly: true });
  assert.equal(arrivals.length, 1);

  const asc = filterAndSortProducts(sampleProducts, { sort: 'price_asc' });
  assert.deepEqual(
    asc.map((p) => p.id),
    ['3', '1', '2']
  );

  const desc = filterAndSortProducts(sampleProducts, { sort: 'price_desc' });
  assert.deepEqual(
    desc.map((p) => p.id),
    ['2', '1', '3']
  );

  const searched = filterAndSortProducts(sampleProducts, { search: 'polarized' });
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, '3');

  const bySeller = filterAndSortProducts(sampleProducts, { seller: 'Style Hub' });
  assert.equal(bySeller.length, 1);
  assert.equal(bySeller[0].id, '3');
});

test('dedupeProductsByImage keeps only first product per imageUrl and enforces max 4 images constant', () => {
  assert.equal(MAX_PRODUCT_IMAGES, 4);
  const dup: Product = { ...sampleProducts[0], id: '4', title: 'Duplicate Photo Item' };
  const deduped = dedupeProductsByImage([sampleProducts[0], dup, sampleProducts[1]]);
  assert.deepEqual(
    deduped.map((p) => p.id),
    ['1', '2']
  );
});
