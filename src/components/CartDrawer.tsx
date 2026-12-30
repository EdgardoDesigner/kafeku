import { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Star, Trash2, X } from 'lucide-react';
import { ADDON_OPTIONS, STORE_LOCATIONS } from '../data/catalog';
import type {
  CartItem,
  LoyaltyTier,
  OrderRecord,
  PaymentMethod,
  VoucherRecord,
} from '../types';
import {
  calculateCartSubtotal,
  calculateCheckoutTotals,
  calculateStarsEarned,
  formatRupiah,
} from '../utils/commerce';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  activeVouchers: VoucherRecord[];
  selectedVoucherId: string | null;
  onSelectVoucher: (voucherId: string | null) => void;
  currentTier: LoyaltyTier;
  defaultCustomerName: string;
  onPlaceOrder: (payload: {
    storeId: string;
    pickupTime: string;
    customerName: string;
    note: string;
    paymentMethod: PaymentMethod;
    voucherId: string | null;
  }) => Promise<OrderRecord | null>;
  onGoToMenu: () => void;
  onGoToAccount: () => void;
}

const PICKUP_TIMES = [
  'Secepatnya (10–15 menit)',
  '30 menit dari sekarang',
  '1 jam dari sekarang',
];

const PAYMENT_METHODS: PaymentMethod[] = ['QRIS', 'Kala Pay', 'Kartu', 'Kasir'];

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  activeVouchers,
  selectedVoucherId,
  onSelectVoucher,
  currentTier,
  defaultCustomerName,
  onPlaceOrder,
  onGoToMenu,
  onGoToAccount,
}: CartDrawerProps) {
  const [storeId, setStoreId] = useState(STORE_LOCATIONS[0].id);
  const [pickupTime, setPickupTime] = useState(PICKUP_TIMES[0]);
  const [customerName, setCustomerName] = useState(defaultCustomerName === 'Tamu Kala' ? '' : defaultCustomerName);
  const [orderNote, setOrderNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (defaultCustomerName && defaultCustomerName !== 'Tamu Kala') {
      setCustomerName((prev) => (prev.trim() ? prev : defaultCustomerName));
    }
  }, [defaultCustomerName]);

  if (!isOpen) return null;

  const subtotal = calculateCartSubtotal(items);
  const selectedVoucher = activeVouchers.find((v) => v.id === selectedVoucherId) ?? null;
  const totals = calculateCheckoutTotals(subtotal, selectedVoucher);
  const estStars = calculateStarsEarned(totals.total, currentTier);

  const handleClose = () => {
    setConfirmedOrder(null);
    setFormError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    if (!cleanName) {
      setFormError('Masukkan nama penerima pesanan untuk dipanggil barista.');
      return;
    }
    if (items.length === 0) {
      setFormError('Keranjang masih kosong.');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        storeId,
        pickupTime,
        customerName: cleanName,
        note: orderNote.trim(),
        paymentMethod,
        voucherId: selectedVoucher ? selectedVoucher.id : null,
      });
      if (order) {
        setConfirmedOrder(order);
        setOrderNote('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja dan checkout"
      onClick={handleClose}
    >
      <div
        className="animate-drawer-in w-full max-w-md bg-[#F8F8F5] h-full flex flex-col border-l border-[#E2E2DA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-white border-b border-[#E2E2DA] flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#141A17]">
            {confirmedOrder ? 'Pesanan Dikonfirmasi' : 'Keranjang Pesanan'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup keranjang"
            className="p-1.5 rounded-lg text-[#545E58] hover:bg-[#EFEFE9] hover:text-[#141A17] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 flex-1 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-6">
              <div className="bg-white border border-[#E2E2DA] rounded-2xl p-6 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#0D4A36] mx-auto mb-3" />
                <p className="text-xs text-[#545E58] mb-1">Nomor Pesanan</p>
                <p className="font-mono text-2xl font-medium text-[#141A17] tabular-nums mb-2">
                  {confirmedOrder.orderNumber}
                </p>
                <p className="text-sm text-[#545E58] leading-relaxed">
                  Pesanan atas nama <strong className="text-[#141A17]">{confirmedOrder.customerName}</strong> sedang diteruskan ke bar {confirmedOrder.storeName}.
                </p>
              </div>

              <div className="bg-[#0C241C] text-white rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#D4BE92]">Poin Loyalti Diperoleh</p>
                  <p className="font-display text-2xl font-semibold tabular-nums">
                    +{confirmedOrder.starsEarned} Kala Stars
                  </p>
                </div>
                <Star className="w-7 h-7 text-[#D4BE92] fill-current" aria-hidden="true" />
              </div>

              <div className="bg-white border border-[#E2E2DA] rounded-2xl p-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#545E58]">Status</span>
                  <span className="font-medium text-[#0D4A36]">{confirmedOrder.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#545E58]">Waktu Ambil</span>
                  <span className="text-[#141A17]">{confirmedOrder.pickupTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#545E58]">Pembayaran</span>
                  <span className="text-[#141A17]">{confirmedOrder.paymentMethod}</span>
                </div>
                {confirmedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#0D4A36]">
                    <span>Voucher ({confirmedOrder.voucherCodeUsed})</span>
                    <span className="tabular-nums">-{formatRupiah(confirmedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t border-[#EFEFE9] font-semibold text-[#141A17]">
                  <span>Total Dibayar</span>
                  <span className="tabular-nums">{formatRupiah(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onGoToAccount();
                }}
                className="w-full py-3 px-4 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
              >
                Lacak di Riwayat Pesanan
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#545E58] hover:text-[#141A17] cursor-pointer"
              >
                Kembali ke Kafe
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <h3 className="font-display text-2xl font-semibold text-[#141A17] mb-2">
              Keranjang masih kosong
            </h3>
            <p className="text-sm text-[#545E58] mb-6 max-w-xs leading-relaxed">
              Pilih espresso, cold brew, matcha, atau pastry hangat dari menu kami untuk memulai pesanan online.
            </p>
            <button
              type="button"
              onClick={() => {
                handleClose();
                onGoToMenu();
              }}
              className="px-5 py-2.5 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
            >
              Jelajahi Menu
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Itemized List */}
              <div className="space-y-4">
                {items.map((item) => {
                  const addonNames = item.addons
                    .map((id) => ADDON_OPTIONS.find((a) => a.id === id)?.name)
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <div
                      key={item.cartItemId}
                      className="bg-white border border-[#E2E2DA] rounded-xl p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#141A17] leading-snug">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#545E58] mt-1">
                            {item.isCustomizableDrink
                              ? `${item.size} · ${item.temp} · ${item.milk} · ${item.sugar}`
                              : item.category}
                          </p>
                          {addonNames && (
                            <p className="text-xs text-[#545E58] mt-0.5">+ {addonNames}</p>
                          )}
                          {item.note && (
                            <p className="text-xs text-[#0D4A36] mt-1">Catatan: {item.note}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartItemId)}
                          aria-label={`Hapus ${item.name}`}
                          className="p-1 text-[#78827C] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#EFEFE9]">
                        <div className="flex items-center border border-[#E2E2DA] rounded-md">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, -1)}
                            aria-label={`Kurangi jumlah ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#141A17] hover:bg-[#EFEFE9] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartItemId, 1)}
                            aria-label={`Tambah jumlah ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-[#141A17] hover:bg-[#EFEFE9] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#141A17] tabular-nums">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pickup Details */}
              <div className="space-y-4 pt-4 border-t border-[#E2E2DA]">
                <div>
                  <label htmlFor="pickup-store" className="block text-xs font-semibold text-[#141A17] mb-1.5">
                    Gerai Pengambilan
                  </label>
                  <select
                    id="pickup-store"
                    value={storeId}
                    onChange={(e) => setStoreId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] focus:border-[#0D4A36] focus:outline-none"
                  >
                    {STORE_LOCATIONS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.prepTime})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pickup-time" className="block text-xs font-semibold text-[#141A17] mb-1.5">
                    Waktu Pengambilan
                  </label>
                  <select
                    id="pickup-time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] focus:border-[#0D4A36] focus:outline-none"
                  >
                    {PICKUP_TIMES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="customer-name" className="block text-xs font-semibold text-[#141A17] mb-1.5">
                    Nama pada Gelas / Penerima
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Contoh: Budi Santoso"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] placeholder:text-[#78827C] focus:border-[#0D4A36] focus:outline-none"
                  />
                  {formError && <p className="text-xs text-red-700 mt-1.5">{formError}</p>}
                </div>

                <div>
                  <label htmlFor="order-note" className="block text-xs font-semibold text-[#141A17] mb-1.5">
                    Catatan Pesanan (opsional)
                  </label>
                  <input
                    id="order-note"
                    type="text"
                    maxLength={140}
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="Tambahkan sedotan kertas, kantong terpisah..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] placeholder:text-[#78827C] focus:border-[#0D4A36] focus:outline-none"
                  />
                </div>

                {/* Voucher Selection */}
                <div>
                  <label htmlFor="voucher-select" className="block text-xs font-semibold text-[#141A17] mb-1.5">
                    Gunakan Voucher Rewards
                  </label>
                  <select
                    id="voucher-select"
                    value={selectedVoucherId ?? ''}
                    onChange={(e) => onSelectVoucher(e.target.value || null)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] focus:border-[#0D4A36] focus:outline-none"
                  >
                    <option value="">
                      {activeVouchers.length === 0
                        ? 'Belum ada voucher aktif'
                        : 'Tidak gunakan voucher'}
                    </option>
                    {activeVouchers.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.code} — {v.title} (-{formatRupiah(v.discountAmount)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Payment Method */}
                <div>
                  <p className="text-xs font-semibold text-[#141A17] mb-2">Metode Pembayaran</p>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_METHODS.map((method) => {
                      const active = paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0D4A36] bg-[#0D4A36] text-white'
                              : 'border-[#E2E2DA] bg-white text-[#141A17] hover:border-[#0D4A36]/50'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Summary & Submit */}
            <div className="p-6 bg-white border-t border-[#E2E2DA] space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#545E58]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatRupiah(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-[#0D4A36] font-medium">
                    <span>Diskon Voucher</span>
                    <span className="tabular-nums">-{formatRupiah(totals.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold text-[#141A17] pt-2 border-t border-[#EFEFE9]">
                  <span>Total</span>
                  <span className="tabular-nums">{formatRupiah(totals.total)}</span>
                </div>
              </div>

              <p className="text-xs text-[#8A6627] font-medium flex items-center gap-1.5 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                Akan mendapatkan +{estStars} Kala Stars setelah pesanan selesai
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Memproses Pesanan...' : 'Konfirmasi Pesanan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
