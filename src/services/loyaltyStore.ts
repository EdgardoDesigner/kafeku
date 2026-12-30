import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { WELCOME_STARS } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  MemberState,
  OrderRecord,
  OrderStatus,
  StarLogRecord,
  VoucherRecord,
} from '../types';
import { calculateTier } from '../utils/commerce';

const LOCAL_STORAGE_KEY = 'kala_kopi_guest_state_v1';

export function createInitialGuestState(): MemberState {
  return {
    displayName: 'Tamu Kala',
    email: '',
    starsBalance: WELCOME_STARS,
    lifetimeStars: WELCOME_STARS,
    favorites: ['gula-aren-oat-latte', 'kyoto-ceremonial-matcha'],
    claimedChallenges: [],
    claimedBadges: [],
    orders: [],
    vouchers: [],
    starLogs: [
      {
        id: 'welcome-bonus',
        type: 'bonus',
        amount: WELCOME_STARS,
        description: 'Bonus selamat datang member Kala Rewards',
        referenceId: 'WELCOME',
        createdAtIso: new Date().toISOString(),
      },
    ],
  };
}

export function loadGuestState(): MemberState {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return createInitialGuestState();
    }
    const parsed = JSON.parse(raw) as Partial<MemberState>;
    return {
      ...createInitialGuestState(),
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      claimedChallenges: Array.isArray(parsed.claimedChallenges) ? parsed.claimedChallenges : [],
      claimedBadges: Array.isArray(parsed.claimedBadges) ? parsed.claimedBadges : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      vouchers: Array.isArray(parsed.vouchers) ? parsed.vouchers : [],
      starLogs: Array.isArray(parsed.starLogs) ? parsed.starLogs : [],
    };
  } catch {
    return createInitialGuestState();
  }
}

export function saveGuestState(state: MemberState): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues on restricted browsers
  }
}

function toIsoString(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

export async function ensureAndLoadMemberState(user: User): Promise<MemberState> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let profileData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const displayName = (user.displayName || 'Member Kala').slice(0, 80);
      const email = (user.email || '').slice(0, 120);
      const welcomeLogRef = doc(db, 'users', user.uid, 'starLogs', 'welcome-bonus');
      const batch = writeBatch(db);
      batch.set(userRef, {
        uid: user.uid,
        displayName,
        email,
        starsBalance: WELCOME_STARS,
        lifetimeStars: WELCOME_STARS,
        tier: 'Green',
        favorites: ['gula-aren-oat-latte'],
        claimedChallenges: [],
        claimedBadges: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();

      try {
        await setDoc(welcomeLogRef, {
          ownerId: user.uid,
          type: 'bonus',
          amount: WELCOME_STARS,
          description: 'Bonus selamat datang member Kala Rewards',
          referenceId: 'WELCOME',
          createdAt: serverTimestamp(),
        });
      } catch (logError) {
        handleFirestoreError(logError, OperationType.CREATE, `users/${user.uid}/starLogs/welcome-bonus`);
      }

      profileData = {
        displayName,
        email,
        starsBalance: WELCOME_STARS,
        lifetimeStars: WELCOME_STARS,
        favorites: ['gula-aren-oat-latte'],
        claimedChallenges: [],
        claimedBadges: [],
      };
    } else {
      profileData = snap.data();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  let orders: OrderRecord[] = [];
  let vouchers: VoucherRecord[] = [];
  let starLogs: StarLogRecord[] = [];

  try {
    const ordersQ = query(
      collection(db, 'users', user.uid, 'orders'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(ordersQ);
    orders = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderNumber: String(data.orderNumber || ''),
        storeId: String(data.storeId || ''),
        storeName: String(data.storeName || ''),
        pickupTime: String(data.pickupTime || ''),
        customerName: String(data.customerName || ''),
        note: String(data.note || ''),
        paymentMethod: data.paymentMethod,
        status: data.status,
        subtotal: Number(data.subtotal || 0),
        discount: Number(data.discount || 0),
        total: Number(data.total || 0),
        starsEarned: Number(data.starsEarned || 0),
        voucherCodeUsed: String(data.voucherCodeUsed || ''),
        itemCount: Number(data.itemCount || 1),
        items: Array.isArray(data.items) ? data.items : [],
        createdAtIso: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/orders`);
  }

  try {
    const vouchersQ = query(
      collection(db, 'users', user.uid, 'vouchers'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(vouchersQ);
    vouchers = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        rewardId: String(data.rewardId || ''),
        title: String(data.title || ''),
        code: String(data.code || ''),
        discountAmount: Number(data.discountAmount || 0),
        starsCost: Number(data.starsCost || 0),
        status: data.status,
        usedOrderId: String(data.usedOrderId || ''),
        createdAtIso: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/vouchers`);
  }

  try {
    const logsQ = query(
      collection(db, 'users', user.uid, 'starLogs'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(logsQ);
    starLogs = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        type: data.type,
        amount: Number(data.amount || 0),
        description: String(data.description || ''),
        referenceId: String(data.referenceId || ''),
        createdAtIso: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/starLogs`);
  }

  return {
    displayName: String(profileData?.displayName || user.displayName || 'Member Kala'),
    email: String(profileData?.email || user.email || ''),
    starsBalance: Number(profileData?.starsBalance ?? WELCOME_STARS),
    lifetimeStars: Number(profileData?.lifetimeStars ?? WELCOME_STARS),
    favorites: Array.isArray(profileData?.favorites) ? (profileData.favorites as string[]) : [],
    claimedChallenges: Array.isArray(profileData?.claimedChallenges)
      ? (profileData.claimedChallenges as string[])
      : [],
    claimedBadges: Array.isArray(profileData?.claimedBadges)
      ? (profileData.claimedBadges as string[])
      : [],
    orders,
    vouchers,
    starLogs,
  };
}

export async function syncFavorites(uid: string, favorites: string[]): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      favorites: favorites.slice(0, 24),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncDisplayName(uid: string, displayName: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function persistPlacedOrder(params: {
  uid: string;
  order: OrderRecord;
  voucherIdUsed: string | null;
  newStarsBalance: number;
  newLifetimeStars: number;
  log: StarLogRecord;
}): Promise<void> {
  const { uid, order, voucherIdUsed, newStarsBalance, newLifetimeStars, log } = params;
  const batch = writeBatch(db);
  const orderRef = doc(db, 'users', uid, 'orders', order.id);
  const userRef = doc(db, 'users', uid);

  batch.set(orderRef, {
    ownerId: uid,
    orderNumber: order.orderNumber,
    storeId: order.storeId,
    storeName: order.storeName.slice(0, 80),
    pickupTime: order.pickupTime.slice(0, 40),
    customerName: order.customerName.slice(0, 80),
    note: order.note.slice(0, 160),
    paymentMethod: order.paymentMethod,
    status: 'Diterima',
    subtotal: Math.round(order.subtotal),
    discount: Math.round(order.discount),
    total: Math.round(order.total),
    starsEarned: Math.round(order.starsEarned),
    voucherCodeUsed: order.voucherCodeUsed.slice(0, 24),
    itemCount: Math.max(1, Math.min(50, Math.round(order.itemCount))),
    items: order.items.slice(0, 20),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(userRef, {
    starsBalance: Math.max(0, Math.round(newStarsBalance)),
    lifetimeStars: Math.max(0, Math.round(newLifetimeStars)),
    tier: calculateTier(newLifetimeStars),
    updatedAt: serverTimestamp(),
  });

  if (voucherIdUsed) {
    batch.update(doc(db, 'users', uid, 'vouchers', voucherIdUsed), {
      status: 'Terpakai',
      usedOrderId: order.id.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  }

  if (order.starsEarned > 0) {
    batch.set(doc(db, 'users', uid, 'starLogs', log.id), {
      ownerId: uid,
      type: 'earn',
      amount: Math.round(order.starsEarned),
      description: log.description.slice(0, 120),
      referenceId: order.orderNumber.slice(0, 60),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/orders/${order.id}`);
  }
}

export async function persistOrderStatus(
  uid: string,
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `users/${uid}/orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function persistVoucherRedemption(params: {
  uid: string;
  voucher: VoucherRecord;
  newStarsBalance: number;
  lifetimeStars: number;
  log: StarLogRecord;
}): Promise<void> {
  const { uid, voucher, newStarsBalance, lifetimeStars, log } = params;
  const batch = writeBatch(db);

  batch.set(doc(db, 'users', uid, 'vouchers', voucher.id), {
    ownerId: uid,
    rewardId: voucher.rewardId.slice(0, 40),
    title: voucher.title.slice(0, 100),
    code: voucher.code.slice(0, 24),
    discountAmount: Math.round(voucher.discountAmount),
    starsCost: Math.round(voucher.starsCost),
    status: 'Aktif',
    usedOrderId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'users', uid), {
    starsBalance: Math.max(0, Math.round(newStarsBalance)),
    lifetimeStars: Math.max(0, Math.round(lifetimeStars)),
    tier: calculateTier(lifetimeStars),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', uid, 'starLogs', log.id), {
    ownerId: uid,
    type: 'redeem',
    amount: Math.round(log.amount),
    description: log.description.slice(0, 120),
    referenceId: voucher.code.slice(0, 60),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/vouchers/${voucher.id}`);
  }
}

export async function persistBonusClaim(params: {
  uid: string;
  newStarsBalance: number;
  newLifetimeStars: number;
  claimedChallenges: string[];
  claimedBadges: string[];
  log: StarLogRecord;
}): Promise<void> {
  const { uid, newStarsBalance, newLifetimeStars, claimedChallenges, claimedBadges, log } = params;
  const batch = writeBatch(db);

  batch.update(doc(db, 'users', uid), {
    starsBalance: Math.max(0, Math.round(newStarsBalance)),
    lifetimeStars: Math.max(0, Math.round(newLifetimeStars)),
    tier: calculateTier(newLifetimeStars),
    claimedChallenges: claimedChallenges.slice(0, 20),
    claimedBadges: claimedBadges.slice(0, 20),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'users', uid, 'starLogs', log.id), {
    ownerId: uid,
    type: 'bonus',
    amount: Math.round(log.amount),
    description: log.description.slice(0, 120),
    referenceId: log.referenceId.slice(0, 60),
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}
