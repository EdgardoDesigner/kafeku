import { useEffect, useState } from 'react';
import { LogOut, RotateCcw, Star } from 'lucide-react';
import { MENU_ITEMS } from '../data/catalog';
import type { MemberState, MenuItem, OrderRecord } from '../types';
import { formatRupiah, getNextOrderStatus } from '../utils/commerce';

interface AccountViewProps {
  member: MemberState;
  isSignedIn: boolean;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateDisplayName: (name: string) => Promise<void>;
  onAdvanceOrderStatus: (order: OrderRecord) => Promise<void>;
  onSelectProduct: (item: MenuItem) => void;
  onToggleFavorite: (id: string) => void;
  onGoToMenu: () => void;
}

const STATUS_STEPS = ['Diterima', 'Sedang Diseduh', 'Siap Diambil', 'Selesai'] as const;

export function AccountView({
  member,
  isSignedIn,
  authBusy,
  onSignIn,
  onSignOut,
  onUpdateDisplayName,
  onAdvanceOrderStatus,
  onSelectProduct,
  onToggleFavorite,
  onGoToMenu,
}: AccountViewProps) {
  const [tab, setTab] = useState<'orders' | 'favorites' | 'stars'>('orders');
  const [nameInput, setNameInput] = useState(member.displayName);
  const [nameSaving, setNameSaving] = useState(false);

  useEffect(() => {
    setNameInput(member.displayName);
  }, [member.displayName]);

  const favoriteItems = MENU_ITEMS.filter((m) => member.favorites.includes(m.id));

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setNameSaving(true);
    try {
      await onUpdateDisplayName(nameInput.trim());
    } finally {
      setNameSaving(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-10 md:py-14 space-y-10">
      {/* Profile & Auth Header */}
      <div className="bg-white border border-[#E2E2DA] rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 flex-1">
          <p className="text-xs font-medium text-[#545E58]">
            {isSignedIn ? 'Akun Google Terhubung' : 'Mode Tamu Lokal'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#141A17]">
            {member.displayName}
          </h1>
          {member.email && <p className="text-sm text-[#545E58]">{member.email}</p>}

          <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2 pt-2">
            <label htmlFor="display-name-input" className="sr-only">
              Nama tampilan member
            </label>
            <input
              id="display-name-input"
              type="text"
              maxLength={80}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nama member"
              className="px-3.5 py-2 text-sm bg-[#F8F8F5] border border-[#E2E2DA] rounded-lg text-[#141A17] focus:border-[#0D4A36] focus:outline-none w-56"
            />
            <button
              type="submit"
              disabled={nameSaving || !nameInput.trim()}
              className="px-4 py-2 text-xs font-medium bg-[#EFEFE9] text-[#141A17] rounded-lg hover:bg-[#E2E2DA] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {nameSaving ? 'Menyimpan...' : 'Simpan Nama'}
            </button>
          </form>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 shrink-0">
          <div className="pr-5 sm:border-r border-[#E2E2DA]">
            <p className="text-xs text-[#545E58]">Saldo Kala Stars</p>
            <p className="font-display text-3xl font-semibold text-[#141A17] tabular-nums inline-flex items-center gap-1.5">
              <Star className="w-5 h-5 text-[#B4873A] fill-current" aria-hidden="true" />
              {member.starsBalance}
            </p>
          </div>

          {isSignedIn ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#E2E2DA] text-[#141A17] rounded-lg hover:bg-[#EFEFE9] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
            >
              {authBusy ? 'Menghubungkan...' : 'Masuk dengan Google'}
            </button>
          )}
        </div>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Bagian akun member"
        className="flex items-center gap-2 border-b border-[#E2E2DA]"
      >
        {[
          { id: 'orders', label: `Riwayat Pesanan (${member.orders.length})` },
          { id: 'favorites', label: `Menu Favorit (${favoriteItems.length})` },
          { id: 'stars', label: `Mutasi Stars (${member.starLogs.length})` },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id as typeof tab)}
              className={`relative px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active ? 'text-[#0D4A36]' : 'text-[#545E58] hover:text-[#141A17]'
              }`}
            >
              {item.label}
              {active && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0D4A36]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'orders' && (
        <div className="space-y-5">
          {member.orders.length === 0 ? (
            <div className="bg-white border border-[#E2E2DA] rounded-2xl p-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-[#141A17] mb-2">
                Belum ada riwayat pesanan
              </h2>
              <p className="text-sm text-[#545E58] mb-6 max-w-md mx-auto">
                Pesanan online pertamamu akan muncul di sini lengkap dengan status pengambilan dan jumlah Stars yang diperoleh.
              </p>
              <button
                type="button"
                onClick={onGoToMenu}
                className="px-5 py-2.5 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
              >
                Pesan Minuman Pertamamu
              </button>
            </div>
          ) : (
            member.orders.map((order) => {
              const currentIdx = STATUS_STEPS.indexOf(order.status);
              const nextStatus = getNextOrderStatus(order.status);
              return (
                <article
                  key={order.id}
                  className="bg-white border border-[#E2E2DA] rounded-2xl p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFEFE9]">
                    <div>
                      <p className="font-mono text-sm font-medium text-[#141A17] tabular-nums">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#545E58] mt-0.5">
                        {order.storeName} · {order.pickupTime} · {order.paymentMethod}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-base font-semibold text-[#141A17] tabular-nums">
                        {formatRupiah(order.total)}
                      </p>
                      <p className="text-xs font-medium text-[#8A6627] tabular-nums">
                        +{order.starsEarned} Stars
                      </p>
                    </div>
                  </div>

                  {/* Stepper */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STATUS_STEPS.map((step, idx) => {
                      const done = idx <= currentIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              done ? 'bg-[#0D4A36]' : 'bg-[#EFEFE9]'
                            }`}
                          />
                          <p
                            className={`text-xs ${
                              done ? 'text-[#0D4A36] font-medium' : 'text-[#78827C]'
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Ordered items summary */}
                  <div className="space-y-1.5 text-sm text-[#545E58]">
                    {order.items.map((line, i) => (
                      <div key={`${order.id}-${i}`} className="flex justify-between gap-4">
                        <span>
                          {line.quantity}x {line.name} ({line.size}, {line.temp}, {line.milk})
                        </span>
                        <span className="tabular-nums text-[#141A17]">
                          {formatRupiah(line.unitPrice * line.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFEFE9]">
                    <span className="text-xs text-[#545E58]">Penerima: {order.customerName}</span>
                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => onAdvanceOrderStatus(order)}
                        className="px-3.5 py-1.5 text-xs font-medium bg-[#EFEFE9] text-[#141A17] rounded-lg hover:bg-[#E2E2DA] transition-colors cursor-pointer"
                      >
                        Perbarui ke: {nextStatus}
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div>
          {favoriteItems.length === 0 ? (
            <div className="bg-white border border-[#E2E2DA] rounded-2xl p-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-[#141A17] mb-2">
                Belum ada menu favorit
              </h2>
              <p className="text-sm text-[#545E58] mb-6">
                Tekan ikon hati pada menu untuk menyimpannya agar mudah dipesan kembali.
              </p>
              <button
                type="button"
                onClick={onGoToMenu}
                className="px-5 py-2.5 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
              >
                Lihat Menu
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favoriteItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E2E2DA] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#545E58] mb-1">
                      {item.category} · {item.originOrNote}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#141A17] mb-1">
                      {item.name}
                    </h3>
                    <p className="text-sm font-semibold text-[#141A17] tabular-nums">
                      {formatRupiah(item.basePrice)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-[#EFEFE9]">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pesan Lagi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item.id)}
                      className="px-3 py-2 text-xs font-medium text-[#545E58] hover:text-red-700 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'stars' && (
        <div className="bg-white border border-[#E2E2DA] rounded-2xl overflow-hidden">
          {member.starLogs.length === 0 ? (
            <p className="p-8 text-sm text-[#545E58] text-center">Belum ada mutasi Stars.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EFEFE9]/60 text-xs text-[#545E58] border-b border-[#E2E2DA]">
                  <tr>
                    <th className="py-3 px-5 font-medium">Aktivitas</th>
                    <th className="py-3 px-5 font-medium">Referensi</th>
                    <th className="py-3 px-5 font-medium text-right">Stars</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFE9]">
                  {member.starLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3.5 px-5 text-[#141A17]">{log.description}</td>
                      <td className="py-3.5 px-5 font-mono text-xs text-[#545E58]">
                        {log.referenceId}
                      </td>
                      <td
                        className={`py-3.5 px-5 text-right font-semibold tabular-nums ${
                          log.amount >= 0 ? 'text-[#0D4A36]' : 'text-[#8A3B2B]'
                        }`}
                      >
                        {log.amount > 0 ? `+${log.amount}` : log.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
