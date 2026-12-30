import {
  ADDON_OPTIONS,
  MILK_OPTIONS,
  SIZE_OPTIONS,
} from '../data/catalog';
import type {
  BadgeDefinition,
  CartItem,
  ChallengeDefinition,
  DrinkSize,
  LoyaltyTier,
  MenuItem,
  MilkOption,
  OrderRecord,
  OrderStatus,
  VoucherRecord,
} from '../types';

export const GOLD_THRESHOLD = 300;
export const RESERVE_THRESHOLD = 1000;
export const RUPIAH_PER_STAR = 10000;

export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `Rp${safe.toLocaleString('id-ID')}`;
}

export function calculateCustomizedUnitPrice(
  item: Pick<MenuItem, 'basePrice' | 'isCustomizableDrink'>,
  size: DrinkSize,
  milk: MilkOption,
  addonIds: string[]
): number {
  if (!item.isCustomizableDrink) {
    return item.basePrice;
  }

  const sizeDelta = SIZE_OPTIONS.find((s) => s.value === size)?.priceDelta ?? 0;
  const milkDelta = MILK_OPTIONS.find((m) => m.value === milk)?.priceDelta ?? 0;
  const uniqueAddons = Array.from(new Set(addonIds));
  const addonsTotal = uniqueAddons.reduce((sum, id) => {
    const found = ADDON_OPTIONS.find((a) => a.id === id);
    return sum + (found ? found.price : 0);
  }, 0);

  return Math.max(0, item.basePrice + sizeDelta + milkDelta + addonsTotal);
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function calculateCartItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateCheckoutTotals(
  subtotal: number,
  voucher: Pick<VoucherRecord, 'discountAmount' | 'status'> | null
): { subtotal: number; discount: number; total: number } {
  const cleanSubtotal = Math.max(0, Math.round(subtotal));
  const eligibleDiscount =
    voucher && voucher.status === 'Aktif' ? Math.max(0, Math.round(voucher.discountAmount)) : 0;
  const discount = Math.min(cleanSubtotal, eligibleDiscount);
  return {
    subtotal: cleanSubtotal,
    discount,
    total: Math.max(0, cleanSubtotal - discount),
  };
}

export function calculateTier(lifetimeStars: number): LoyaltyTier {
  if (lifetimeStars >= RESERVE_THRESHOLD) {
    return 'Reserve';
  }
  if (lifetimeStars >= GOLD_THRESHOLD) {
    return 'Gold';
  }
  return 'Green';
}

export function getTierProgress(lifetimeStars: number): {
  currentTier: LoyaltyTier;
  nextTier: LoyaltyTier | null;
  starsToNext: number;
  percent: number;
} {
  const safeStars = Math.max(0, Math.round(lifetimeStars));
  const currentTier = calculateTier(safeStars);

  if (currentTier === 'Green') {
    return {
      currentTier,
      nextTier: 'Gold',
      starsToNext: Math.max(0, GOLD_THRESHOLD - safeStars),
      percent: Math.min(100, Math.round((safeStars / GOLD_THRESHOLD) * 100)),
    };
  }

  if (currentTier === 'Gold') {
    const progress = safeStars - GOLD_THRESHOLD;
    const span = RESERVE_THRESHOLD - GOLD_THRESHOLD;
    return {
      currentTier,
      nextTier: 'Reserve',
      starsToNext: Math.max(0, RESERVE_THRESHOLD - safeStars),
      percent: Math.min(100, Math.round((progress / span) * 100)),
    };
  }

  return {
    currentTier: 'Reserve',
    nextTier: null,
    starsToNext: 0,
    percent: 100,
  };
}

export function calculateStarsEarned(totalRupiah: number, tier: LoyaltyTier): number {
  const safeTotal = Math.max(0, Math.round(totalRupiah));
  if (safeTotal === 0) {
    return 0;
  }
  const baseStars = Math.floor(safeTotal / RUPIAH_PER_STAR);
  const multiplier = tier === 'Reserve' ? 2 : tier === 'Gold' ? 1.5 : 1;
  return Math.max(1, Math.round(baseStars * multiplier));
}

export function getNextOrderStatus(status: OrderStatus): OrderStatus | null {
  switch (status) {
    case 'Diterima':
      return 'Sedang Diseduh';
    case 'Sedang Diseduh':
      return 'Siap Diambil';
    case 'Siap Diambil':
      return 'Selesai';
    case 'Selesai':
      return null;
  }
}

export function generateOrderNumber(seed: number): string {
  const suffix = String(1000 + (Math.abs(Math.round(seed)) % 899999)).padStart(4, '0');
  return `KK-${suffix}`;
}

export function generateVoucherCode(seedText: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let hash = 7;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[(hash + i * 17) % chars.length];
    hash = (hash * 1103515245 + 12345) >>> 0;
  }
  return `KL-${code}`;
}

export function evaluateChallengeProgress(
  challenge: ChallengeDefinition,
  orders: OrderRecord[],
  menuById: Record<string, MenuItem>
): { current: number; completed: boolean } {
  let count = 0;

  if (challenge.kind === 'orders') {
    count = orders.length;
  } else if (challenge.kind === 'cold_drinks') {
    count = orders.reduce(
      (sum, o) =>
        sum +
        o.items.filter((item) => item.temp === 'Dingin').reduce((s, item) => s + item.quantity, 0),
      0
    );
  } else if (challenge.kind === 'no_sugar') {
    count = orders.reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((item) => item.sugar === 'No Sugar')
          .reduce((s, item) => s + item.quantity, 0),
      0
    );
  } else if (challenge.kind === 'beans_or_pastry') {
    count = orders.reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((item) => {
            const cat = menuById[item.menuItemId]?.category;
            return cat === 'Pastry' || cat === 'Biji Kopi';
          })
          .reduce((s, item) => s + item.quantity, 0),
      0
    );
  }

  return {
    current: Math.min(challenge.target, count),
    completed: count >= challenge.target,
  };
}

export function evaluateBadgeProgress(
  badge: BadgeDefinition,
  context: {
    orders: OrderRecord[];
    lifetimeStars: number;
    vouchersCount: number;
  }
): { current: number; unlocked: boolean } {
  let count = 0;

  if (badge.kind === 'orders') {
    count = context.orders.length;
  } else if (badge.kind === 'cold_drinks') {
    count = context.orders.reduce(
      (sum, o) =>
        sum +
        o.items.filter((item) => item.temp === 'Dingin').reduce((s, item) => s + item.quantity, 0),
      0
    );
  } else if (badge.kind === 'lifetime_stars') {
    count = context.lifetimeStars;
  } else if (badge.kind === 'vouchers_redeemed') {
    count = context.vouchersCount;
  } else if (badge.kind === 'stores_visited') {
    count = new Set(context.orders.map((o) => o.storeId)).size;
  } else if (badge.kind === 'no_sugar') {
    count = context.orders.reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((item) => item.sugar === 'No Sugar')
          .reduce((s, item) => s + item.quantity, 0),
      0
    );
  }

  return {
    current: Math.min(badge.target, count),
    unlocked: count >= badge.target,
  };
}

export function buildCartItemId(
  menuItemId: string,
  size: DrinkSize,
  temp: string,
  milk: MilkOption,
  sugar: string,
  addons: string[],
  note: string
): string {
  const sortedAddons = [...addons].sort().join(',');
  return [menuItemId, size, temp, milk, sugar, sortedAddons, note.trim()].join('|');
}
