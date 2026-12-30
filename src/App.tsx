import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { AccountView } from './components/AccountView';
import { AwardsView } from './components/AwardsView';
import { CartDrawer } from './components/CartDrawer';
import { CustomizeModal } from './components/CustomizeModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { MenuView } from './components/MenuView';
import { RewardsView } from './components/RewardsView';
import { STORE_LOCATIONS } from './data/catalog';
import { auth, googleProvider } from './firebase';
import {
  ensureAndLoadMemberState,
  loadGuestState,
  persistBonusClaim,
  persistOrderStatus,
  persistPlacedOrder,
  persistVoucherRedemption,
  saveGuestState,
  syncDisplayName,
  syncFavorites,
} from './services/loyaltyStore';
import type {
  CartItem,
  MemberState,
  MenuItem,
  OrderRecord,
  PageRoute,
  PaymentMethod,
  RewardItem,
  StarLogRecord,
  VoucherRecord,
} from './types';
import {
  calculateCartItemCount,
  calculateCartSubtotal,
  calculateCheckoutTotals,
  calculateStarsEarned,
  calculateTier,
  generateOrderNumber,
  generateVoucherCode,
  getNextOrderStatus,
} from './utils/commerce';

function CafeApp() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [member, setMember] = useState<MemberState>(() => loadGuestState());

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string | null>(null);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Listen to Firebase Auth state and load member data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const loaded = await ensureAndLoadMemberState(user);
          setMember(loaded);
        } catch {
          showToast('Gagal memuat data akun dari server.');
        }
      } else {
        setMember(loadGuestState());
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [showToast]);

  // Save guest changes locally
  useEffect(() => {
    if (!authReady || firebaseUser) return;
    saveGuestState(member);
  }, [member, firebaseUser, authReady]);

  const handleNavigate = (next: PageRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Berhasil masuk ke akun Kala Rewards.');
    } catch {
      showToast('Login Google dibatalkan atau gagal.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setSelectedVoucherId(null);
      showToast('Berhasil keluar dari akun.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleToggleFavorite = async (menuItemId: string) => {
    const exists = member.favorites.includes(menuItemId);
    const updated = exists
      ? member.favorites.filter((id) => id !== menuItemId)
      : [...member.favorites, menuItemId].slice(0, 24);

    setMember((prev) => ({ ...prev, favorites: updated }));
    showToast(exists ? 'Dihapus dari favorit.' : 'Disimpan ke menu favorit.');

    if (firebaseUser) {
      await syncFavorites(firebaseUser.uid, updated);
    }
  };

  const handleUpdateDisplayName = async (newName: string) => {
    setMember((prev) => ({ ...prev, displayName: newName }));
    showToast('Nama profil diperbarui.');
    if (firebaseUser) {
      await syncDisplayName(firebaseUser.uid, newName);
    }
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.cartItemId === newItem.cartItemId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + newItem.quantity };
        return next;
      }
      return [...prev, newItem];
    });
    showToast(`${newItem.name} ditambahkan ke keranjang.`);
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handlePlaceOrder = async (payload: {
    storeId: string;
    pickupTime: string;
    customerName: string;
    note: string;
    paymentMethod: PaymentMethod;
    voucherId: string | null;
  }): Promise<OrderRecord | null> => {
    const store = STORE_LOCATIONS.find((s) => s.id === payload.storeId) ?? STORE_LOCATIONS[0];
    const subtotal = calculateCartSubtotal(cart);
    const activeVoucher = payload.voucherId
      ? member.vouchers.find((v) => v.id === payload.voucherId && v.status === 'Aktif') ?? null
      : null;
    const totals = calculateCheckoutTotals(subtotal, activeVoucher);
    const currentTier = calculateTier(member.lifetimeStars);
    const starsEarned = calculateStarsEarned(totals.total, currentTier);
    const seed = Date.now() % 899999;
    const orderId = `ord-${Date.now()}`;
    const orderNumber = generateOrderNumber(seed);

    const newOrder: OrderRecord = {
      id: orderId,
      orderNumber,
      storeId: store.id,
      storeName: store.name,
      pickupTime: payload.pickupTime,
      customerName: payload.customerName,
      note: payload.note,
      paymentMethod: payload.paymentMethod,
      status: 'Diterima',
      subtotal: totals.subtotal,
      discount: totals.discount,
      total: totals.total,
      starsEarned,
      voucherCodeUsed: activeVoucher ? activeVoucher.code : '',
      itemCount: calculateCartItemCount(cart),
      items: cart.map((c) => ({
        menuItemId: c.menuItemId,
        name: c.name,
        quantity: c.quantity,
        size: c.size,
        temp: c.temp,
        milk: c.milk,
        sugar: c.sugar,
        addons: c.addons,
        unitPrice: c.unitPrice,
      })),
      createdAtIso: new Date().toISOString(),
    };

    const newStarsBalance = member.starsBalance + starsEarned;
    const newLifetimeStars = member.lifetimeStars + starsEarned;
    const starLog: StarLogRecord = {
      id: `log-earn-${Date.now()}`,
      type: 'earn',
      amount: starsEarned,
      description: `Pesanan online ${orderNumber}`,
      referenceId: orderNumber,
      createdAtIso: new Date().toISOString(),
    };

    if (firebaseUser) {
      await persistPlacedOrder({
        uid: firebaseUser.uid,
        order: newOrder,
        voucherIdUsed: activeVoucher ? activeVoucher.id : null,
        newStarsBalance,
        newLifetimeStars,
        log: starLog,
      });
    }

    setMember((prev) => ({
      ...prev,
      starsBalance: newStarsBalance,
      lifetimeStars: newLifetimeStars,
      orders: [newOrder, ...prev.orders],
      vouchers: activeVoucher
        ? prev.vouchers.map((v) =>
            v.id === activeVoucher.id
              ? { ...v, status: 'Terpakai', usedOrderId: orderId }
              : v
          )
        : prev.vouchers,
      starLogs: starsEarned > 0 ? [starLog, ...prev.starLogs] : prev.starLogs,
    }));

    setCart([]);
    setSelectedVoucherId(null);
    showToast(`Pesanan ${orderNumber} dikonfirmasi (+${starsEarned} Stars).`);
    return newOrder;
  };

  const handleAdvanceOrderStatus = async (order: OrderRecord) => {
    const nextStatus = getNextOrderStatus(order.status);
    if (!nextStatus) return;

    setMember((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)),
    }));
    showToast(`Status ${order.orderNumber} diperbarui ke ${nextStatus}.`);

    if (firebaseUser) {
      await persistOrderStatus(firebaseUser.uid, order.id, nextStatus);
    }
  };

  const handleRedeemReward = async (reward: RewardItem) => {
    if (member.starsBalance < reward.starsCost) {
      showToast('Saldo Stars belum cukup.');
      return;
    }

    const voucherId = `vch-${Date.now()}`;
    const code = generateVoucherCode(`${reward.id}-${Date.now()}`);
    const newVoucher: VoucherRecord = {
      id: voucherId,
      rewardId: reward.id,
      title: reward.title,
      code,
      discountAmount: reward.discountAmount,
      starsCost: reward.starsCost,
      status: 'Aktif',
      usedOrderId: '',
      createdAtIso: new Date().toISOString(),
    };
    const newStarsBalance = member.starsBalance - reward.starsCost;
    const starLog: StarLogRecord = {
      id: `log-rdm-${Date.now()}`,
      type: 'redeem',
      amount: -reward.starsCost,
      description: `Tukar voucher ${reward.title}`,
      referenceId: code,
      createdAtIso: new Date().toISOString(),
    };

    if (firebaseUser) {
      await persistVoucherRedemption({
        uid: firebaseUser.uid,
        voucher: newVoucher,
        newStarsBalance,
        lifetimeStars: member.lifetimeStars,
        log: starLog,
      });
    }

    setMember((prev) => ({
      ...prev,
      starsBalance: newStarsBalance,
      vouchers: [newVoucher, ...prev.vouchers],
      starLogs: [starLog, ...prev.starLogs],
    }));

    showToast(`Voucher ${code} berhasil diterbitkan!`);
  };

  const handleClaimChallenge = async (challengeId: string, bonusStars: number, title: string) => {
    if (member.claimedChallenges.includes(challengeId)) return;
    const newStarsBalance = member.starsBalance + bonusStars;
    const newLifetimeStars = member.lifetimeStars + bonusStars;
    const claimedChallenges = [...member.claimedChallenges, challengeId];
    const log: StarLogRecord = {
      id: `log-ch-${Date.now()}`,
      type: 'bonus',
      amount: bonusStars,
      description: `Bonus misi: ${title}`,
      referenceId: challengeId.toUpperCase(),
      createdAtIso: new Date().toISOString(),
    };

    if (firebaseUser) {
      await persistBonusClaim({
        uid: firebaseUser.uid,
        newStarsBalance,
        newLifetimeStars,
        claimedChallenges,
        claimedBadges: member.claimedBadges,
        log,
      });
    }

    setMember((prev) => ({
      ...prev,
      starsBalance: newStarsBalance,
      lifetimeStars: newLifetimeStars,
      claimedChallenges,
      starLogs: [log, ...prev.starLogs],
    }));
    showToast(`+${bonusStars} Stars bonus berhasil diklaim!`);
  };

  const handleClaimBadge = async (badgeId: string, bonusStars: number, title: string) => {
    if (member.claimedBadges.includes(badgeId)) return;
    const newStarsBalance = member.starsBalance + bonusStars;
    const newLifetimeStars = member.lifetimeStars + bonusStars;
    const claimedBadges = [...member.claimedBadges, badgeId];
    const log: StarLogRecord = {
      id: `log-bd-${Date.now()}`,
      type: 'bonus',
      amount: bonusStars,
      description: `Bonus lencana: ${title}`,
      referenceId: badgeId.toUpperCase(),
      createdAtIso: new Date().toISOString(),
    };

    if (firebaseUser) {
      await persistBonusClaim({
        uid: firebaseUser.uid,
        newStarsBalance,
        newLifetimeStars,
        claimedChallenges: member.claimedChallenges,
        claimedBadges,
        log,
      });
    }

    setMember((prev) => ({
      ...prev,
      starsBalance: newStarsBalance,
      lifetimeStars: newLifetimeStars,
      claimedBadges,
      starLogs: [log, ...prev.starLogs],
    }));
    showToast(`Bonus lencana ${title} (+${bonusStars} Stars) diklaim!`);
  };

  const currentTier = calculateTier(member.lifetimeStars);
  const cartCount = calculateCartItemCount(cart);
  const activeVouchers = member.vouchers.filter((v) => v.status === 'Aktif');

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F5] text-[#141A17]">
      <Header
        activeRoute={route}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectProduct={setCustomizingItem}
            starsBalance={member.starsBalance}
            currentTier={currentTier}
          />
        )}
        {route === 'menu' && (
          <MenuView
            onSelectProduct={setCustomizingItem}
            favorites={member.favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        {route === 'rewards' && (
          <RewardsView
            member={member}
            isSignedIn={Boolean(firebaseUser)}
            onSignIn={handleSignIn}
            onRedeemReward={handleRedeemReward}
            onClaimChallenge={handleClaimChallenge}
            onUseVoucherInCart={(voucher) => {
              setSelectedVoucherId(voucher.id);
              setCartOpen(true);
            }}
          />
        )}
        {route === 'awards' && (
          <AwardsView member={member} onClaimBadge={handleClaimBadge} />
        )}
        {route === 'account' && (
          <AccountView
            member={member}
            isSignedIn={Boolean(firebaseUser)}
            authBusy={authBusy}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdateDisplayName={handleUpdateDisplayName}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onSelectProduct={setCustomizingItem}
            onToggleFavorite={handleToggleFavorite}
            onGoToMenu={() => handleNavigate('menu')}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      {customizingItem && (
        <CustomizeModal
          item={customizingItem}
          isFavorite={member.favorites.includes(customizingItem.id)}
          currentTier={currentTier}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setCustomizingItem(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        activeVouchers={activeVouchers}
        selectedVoucherId={selectedVoucherId}
        onSelectVoucher={setSelectedVoucherId}
        currentTier={currentTier}
        defaultCustomerName={member.displayName}
        onPlaceOrder={handlePlaceOrder}
        onGoToMenu={() => handleNavigate('menu')}
        onGoToAccount={() => handleNavigate('account')}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#0C241C] text-white text-sm font-medium rounded-lg shadow-lg border border-white/10"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CafeApp />
    </ErrorBoundary>
  );
}
