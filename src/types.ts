export type PageRoute = 'home' | 'menu' | 'rewards' | 'awards' | 'account';

export type MenuCategory =
  | 'Semua'
  | 'Espresso'
  | 'Cold Brew'
  | 'Teh & Matcha'
  | 'Pastry'
  | 'Biji Kopi';

export type DrinkSize = 'Short' | 'Tall' | 'Grande' | 'Venti';
export type DrinkTemp = 'Panas' | 'Dingin';
export type MilkOption = 'Full Cream' | 'Oat Milk' | 'Almond Milk' | 'Soy Milk';
export type SugarLevel = 'Normal' | 'Less Sugar' | 'No Sugar';
export type PaymentMethod = 'Kala Pay' | 'QRIS' | 'Kartu' | 'Kasir';
export type OrderStatus = 'Diterima' | 'Sedang Diseduh' | 'Siap Diambil' | 'Selesai';
export type LoyaltyTier = 'Green' | 'Gold' | 'Reserve';
export type VoucherStatus = 'Aktif' | 'Terpakai';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'Semua'>;
  originOrNote: string;
  description: string;
  basePrice: number;
  calories: string;
  isSignature?: boolean;
  isCustomizableDrink: boolean;
  availableTemps: DrinkTemp[];
  defaultTemp: DrinkTemp;
  image?: string;
  visualTone: 'forest' | 'espresso' | 'matcha' | 'amber' | 'stone' | 'roast';
  tastingNotes: string[];
}

export interface AddonOption {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  name: string;
  category: Exclude<MenuCategory, 'Semua'>;
  image?: string;
  visualTone: MenuItem['visualTone'];
  quantity: number;
  size: DrinkSize;
  temp: DrinkTemp;
  milk: MilkOption;
  sugar: SugarLevel;
  addons: string[];
  note: string;
  unitPrice: number;
  isCustomizableDrink: boolean;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  address: string;
  prepTime: string;
  hours: string;
}

export interface RewardItem {
  id: string;
  starsCost: number;
  title: string;
  description: string;
  discountAmount: number;
  category: 'Kustomisasi' | 'Minuman' | 'Paket' | 'Biji Kopi';
}

export interface VoucherRecord {
  id: string;
  rewardId: string;
  title: string;
  code: string;
  discountAmount: number;
  starsCost: number;
  status: VoucherStatus;
  usedOrderId: string;
  createdAtIso: string;
}

export interface OrderItemSummary {
  menuItemId: string;
  name: string;
  quantity: number;
  size: string;
  temp: string;
  milk: string;
  sugar: string;
  addons: string[];
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  storeId: string;
  storeName: string;
  pickupTime: string;
  customerName: string;
  note: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  total: number;
  starsEarned: number;
  voucherCodeUsed: string;
  itemCount: number;
  items: OrderItemSummary[];
  createdAtIso: string;
}

export interface StarLogRecord {
  id: string;
  type: 'earn' | 'redeem' | 'bonus';
  amount: number;
  description: string;
  referenceId: string;
  createdAtIso: string;
}

export interface ChallengeDefinition {
  id: string;
  title: string;
  description: string;
  target: number;
  bonusStars: number;
  kind: 'orders' | 'cold_drinks' | 'no_sugar' | 'beans_or_pastry';
}

export interface BadgeDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  target: number;
  bonusStars: number;
  kind: 'orders' | 'cold_drinks' | 'no_sugar' | 'lifetime_stars' | 'vouchers_redeemed' | 'stores_visited';
}

export interface BrandAward {
  id: string;
  year: string;
  title: string;
  organization: string;
  summary: string;
}

export interface MemberState {
  displayName: string;
  email: string;
  starsBalance: number;
  lifetimeStars: number;
  favorites: string[];
  claimedChallenges: string[];
  claimedBadges: string[];
  orders: OrderRecord[];
  vouchers: VoucherRecord[];
  starLogs: StarLogRecord[];
}
