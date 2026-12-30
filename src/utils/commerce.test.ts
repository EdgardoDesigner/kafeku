import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartItemCount,
  calculateCartSubtotal,
  calculateCheckoutTotals,
  calculateCustomizedUnitPrice,
  calculateStarsEarned,
  calculateTier,
  evaluateBadgeProgress,
  evaluateChallengeProgress,
  formatRupiah,
  generateOrderNumber,
  generateVoucherCode,
  getNextOrderStatus,
  getTierProgress,
} from './commerce';
import { BADGE_DEFINITIONS, CHALLENGES, MENU_ITEMS } from '../data/catalog';
import type { CartItem, OrderRecord } from '../types';

const menuById = Object.fromEntries(MENU_ITEMS.map((m) => [m.id, m]));

test('formatRupiah formats Indonesian currency properly', () => {
  assert.equal(formatRupiah(48000), 'Rp48.000');
  assert.equal(formatRupiah(-500), 'Rp0');
});

test('calculateCustomizedUnitPrice applies size, milk, and unique addon deltas', () => {
  const latte = menuById['gula-aren-oat-latte'];
  assert.equal(calculateCustomizedUnitPrice(latte, 'Tall', 'Full Cream', []), 48000);
  assert.equal(
    calculateCustomizedUnitPrice(latte, 'Grande', 'Oat Milk', ['extra-shot', 'extra-shot']),
    48000 + 7000 + 12000 + 10000
  );
  const croissant = menuById['french-butter-croissant'];
  assert.equal(calculateCustomizedUnitPrice(croissant, 'Venti', 'Oat Milk', ['extra-shot']), 36000);
});

test('calculateCheckoutTotals clamps voucher discount to subtotal', () => {
  const result = calculateCheckoutTotals(30000, { discountAmount: 55000, status: 'Aktif' });
  assert.deepEqual(result, { subtotal: 30000, discount: 30000, total: 0 });

  const used = calculateCheckoutTotals(50000, { discountAmount: 20000, status: 'Terpakai' });
  assert.deepEqual(used, { subtotal: 50000, discount: 0, total: 50000 });
});

test('cart subtotal and item count aggregate quantities accurately', () => {
  const items: CartItem[] = [
    {
      cartItemId: 'a',
      menuItemId: 'gula-aren-oat-latte',
      name: 'Latte',
      category: 'Espresso',
      visualTone: 'amber',
      quantity: 2,
      size: 'Tall',
      temp: 'Dingin',
      milk: 'Full Cream',
      sugar: 'Normal',
      addons: [],
      note: '',
      unitPrice: 48000,
      isCustomizableDrink: true,
    },
    {
      cartItemId: 'b',
      menuItemId: 'french-butter-croissant',
      name: 'Croissant',
      category: 'Pastry',
      visualTone: 'stone',
      quantity: 1,
      size: 'Tall',
      temp: 'Panas',
      milk: 'Full Cream',
      sugar: 'Normal',
      addons: [],
      note: '',
      unitPrice: 36000,
      isCustomizableDrink: false,
    },
  ];
  assert.equal(calculateCartSubtotal(items), 132000);
  assert.equal(calculateCartItemCount(items), 3);
});

test('tier calculation, progress, and stars multipliers work across thresholds', () => {
  assert.equal(calculateTier(0), 'Green');
  assert.equal(calculateTier(299), 'Green');
  assert.equal(calculateTier(300), 'Gold');
  assert.equal(calculateTier(999), 'Gold');
  assert.equal(calculateTier(1000), 'Reserve');

  assert.equal(calculateStarsEarned(50000, 'Green'), 5);
  assert.equal(calculateStarsEarned(50000, 'Gold'), 8);
  assert.equal(calculateStarsEarned(50000, 'Reserve'), 10);
  assert.equal(calculateStarsEarned(0, 'Reserve'), 0);

  assert.equal(getTierProgress(150).percent, 50);
  assert.equal(getTierProgress(150).starsToNext, 150);
  assert.equal(getTierProgress(1000).nextTier, null);
});

test('order status progression locks at Selesai', () => {
  assert.equal(getNextOrderStatus('Diterima'), 'Sedang Diseduh');
  assert.equal(getNextOrderStatus('Sedang Diseduh'), 'Siap Diambil');
  assert.equal(getNextOrderStatus('Siap Diambil'), 'Selesai');
  assert.equal(getNextOrderStatus('Selesai'), null);
});

test('order number and voucher codes match Firestore regex guards', () => {
  assert.match(generateOrderNumber(123456), /^KK-[0-9]{4,8}$/);
  assert.match(generateVoucherCode('seed-test-reward-1'), /^KL-[A-Z0-9]{6,10}$/);
});

test('challenge and badge evaluators derive progress from real orders', () => {
  const sampleOrders: OrderRecord[] = [
    {
      id: 'ord-1',
      orderNumber: 'KK-1042',
      storeId: 'jkt-senopati',
      storeName: 'Kala Reserve Senopati',
      pickupTime: 'Secepatnya',
      customerName: 'Budi',
      note: '',
      paymentMethod: 'QRIS',
      status: 'Diterima',
      subtotal: 97000,
      discount: 0,
      total: 97000,
      starsEarned: 10,
      voucherCodeUsed: '',
      itemCount: 2,
      items: [
        {
          menuItemId: 'nitro-citrus-cold-brew',
          name: 'Nitro Citrus Cold Brew',
          quantity: 2,
          size: 'Grande',
          temp: 'Dingin',
          milk: 'Full Cream',
          sugar: 'No Sugar',
          addons: [],
          unitPrice: 48500,
        },
      ],
      createdAtIso: '2026-12-29T10:00:00Z',
    },
  ];

  const coldChallenge = CHALLENGES.find((c) => c.id === 'ch-cold-lover')!;
  assert.deepEqual(evaluateChallengeProgress(coldChallenge, sampleOrders, menuById), {
    current: 2,
    completed: true,
  });

  const noSugarChallenge = CHALLENGES.find((c) => c.id === 'ch-clean-palate')!;
  assert.deepEqual(evaluateChallengeProgress(noSugarChallenge, sampleOrders, menuById), {
    current: 1,
    completed: true,
  });

  const firstSipBadge = BADGE_DEFINITIONS.find((b) => b.id === 'badge-first-sip')!;
  assert.deepEqual(
    evaluateBadgeProgress(firstSipBadge, {
      orders: sampleOrders,
      lifetimeStars: 155,
      vouchersCount: 0,
    }),
    { current: 1, unlocked: true }
  );
});
