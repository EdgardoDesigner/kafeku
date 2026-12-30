import { useState } from 'react';
import { Heart, Minus, Plus, Star, X } from 'lucide-react';
import { ADDON_OPTIONS, MILK_OPTIONS, SIZE_OPTIONS } from '../data/catalog';
import type {
  CartItem,
  DrinkSize,
  DrinkTemp,
  LoyaltyTier,
  MenuItem,
  MilkOption,
  SugarLevel,
} from '../types';
import {
  buildCartItemId,
  calculateCustomizedUnitPrice,
  calculateStarsEarned,
  formatRupiah,
} from '../utils/commerce';
import { ProductArtwork } from './ProductArtwork';

interface CustomizeModalProps {
  item: MenuItem;
  isFavorite: boolean;
  currentTier: LoyaltyTier;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

const SUGAR_OPTIONS: SugarLevel[] = ['Normal', 'Less Sugar', 'No Sugar'];

export function CustomizeModal({
  item,
  isFavorite,
  currentTier,
  onToggleFavorite,
  onClose,
  onAddToCart,
}: CustomizeModalProps) {
  const [size, setSize] = useState<DrinkSize>('Tall');
  const [temp, setTemp] = useState<DrinkTemp>(item.defaultTemp);
  const [milk, setMilk] = useState<MilkOption>('Full Cream');
  const [sugar, setSugar] = useState<SugarLevel>('Normal');
  const [addons, setAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  const unitPrice = calculateCustomizedUnitPrice(item, size, milk, addons);
  const totalPrice = unitPrice * quantity;
  const estStars = calculateStarsEarned(totalPrice, currentTier);

  const toggleAddon = (id: string) => {
    setAddons((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  };

  const handleConfirm = () => {
    const cleanNote = note.trim().slice(0, 120);
    onAddToCart({
      cartItemId: buildCartItemId(item.id, size, temp, milk, sugar, addons, cleanNote),
      menuItemId: item.id,
      name: item.name,
      category: item.category,
      image: item.image,
      visualTone: item.visualTone,
      quantity,
      size,
      temp,
      milk,
      sugar,
      addons,
      note: cleanNote,
      unitPrice,
      isCustomizableDrink: item.isCustomizableDrink,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in bg-[#F8F8F5] w-full max-w-3xl max-h-[90vh] rounded-2xl overflow-hidden grid md:grid-cols-12 border border-[#E2E2DA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Artwork Column */}
        <div className="md:col-span-5 bg-white flex flex-col border-b md:border-b-0 md:border-r border-[#E2E2DA]">
          <ProductArtwork item={item} className="aspect-[4/3] md:aspect-auto md:h-64 w-full" />
          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#545E58] mb-1.5">
                {item.category} · {item.originOrNote}
              </p>
              <h2 id="customize-title" className="font-display text-2xl font-semibold text-[#141A17] mb-2">
                {item.name}
              </h2>
              <p className="text-sm text-[#545E58] leading-relaxed mb-4">
                {item.description}
              </p>
              <p className="text-xs text-[#545E58]">
                Karakter rasa: {item.tastingNotes.join(' · ')}
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-[#EFEFE9] flex items-center justify-between">
              <span className="text-xs text-[#545E58]">{item.calories}</span>
              <button
                type="button"
                onClick={() => onToggleFavorite(item.id)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141A17] hover:text-[#0D4A36] cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-[#0D4A36] text-[#0D4A36]' : ''}`} />
                <span>{isFavorite ? 'Tersimpan di Favorit' : 'Simpan Favorit'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Options & Purchase Module */}
        <div className="md:col-span-7 flex flex-col max-h-[60vh] md:max-h-[90vh]">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E2DA] bg-[#F8F8F5]">
            <p className="text-sm font-semibold text-[#141A17]">Kustomisasi Pesanan</p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup jendela kustomisasi"
              className="p-1.5 rounded-lg text-[#545E58] hover:bg-[#EFEFE9] hover:text-[#141A17] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            {item.isCustomizableDrink && (
              <>
                {/* Size */}
                <div>
                  <p className="text-xs font-semibold text-[#141A17] mb-2.5">Ukuran Gelas</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SIZE_OPTIONS.map((opt) => {
                      const active = size === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSize(opt.value)}
                          className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0D4A36] bg-[#0D4A36]/5 text-[#0D4A36]'
                              : 'border-[#E2E2DA] bg-white text-[#141A17] hover:border-[#0D4A36]/50'
                          }`}
                        >
                          <p className="text-xs font-semibold">{opt.label}</p>
                          <p className="text-[11px] text-[#545E58] tabular-nums">{opt.volume}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Temperature */}
                {item.availableTemps.length > 1 && (
                  <div>
                    <p className="text-xs font-semibold text-[#141A17] mb-2.5">Suhu Penyajian</p>
                    <div className="grid grid-cols-2 gap-2">
                      {item.availableTemps.map((t) => {
                        const active = temp === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTemp(t)}
                            className={`py-2.5 px-4 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                              active
                                ? 'border-[#0D4A36] bg-[#0D4A36] text-white'
                                : 'border-[#E2E2DA] bg-white text-[#141A17] hover:border-[#0D4A36]/50'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Milk */}
                <div>
                  <p className="text-xs font-semibold text-[#141A17] mb-2.5">Pilihan Susu</p>
                  <div className="grid grid-cols-2 gap-2">
                    {MILK_OPTIONS.map((opt) => {
                      const active = milk === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setMilk(opt.value)}
                          className={`flex items-center justify-between py-2.5 px-3 text-xs rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0D4A36] bg-[#0D4A36]/5 text-[#0D4A36] font-medium'
                              : 'border-[#E2E2DA] bg-white text-[#141A17] hover:border-[#0D4A36]/50'
                          }`}
                        >
                          <span>{opt.value}</span>
                          <span className="text-[11px] text-[#545E58] tabular-nums">
                            {opt.priceDelta > 0 ? `+${formatRupiah(opt.priceDelta)}` : 'Gratis'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sugar */}
                <div>
                  <p className="text-xs font-semibold text-[#141A17] mb-2.5">Tingkat Gula</p>
                  <div className="grid grid-cols-3 gap-2">
                    {SUGAR_OPTIONS.map((s) => {
                      const active = sugar === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSugar(s)}
                          className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#0D4A36] bg-[#0D4A36]/5 text-[#0D4A36]'
                              : 'border-[#E2E2DA] bg-white text-[#141A17] hover:border-[#0D4A36]/50'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Add-ons */}
                <div>
                  <p className="text-xs font-semibold text-[#141A17] mb-2.5">Tambahan Barista</p>
                  <div className="space-y-2">
                    {ADDON_OPTIONS.map((addon) => {
                      const checked = addons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          aria-pressed={checked}
                          className={`w-full flex items-center justify-between py-2.5 px-3.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                            checked
                              ? 'border-[#0D4A36] bg-[#0D4A36]/5 text-[#0D4A36] font-medium'
                              : 'border-[#E2E2DA] bg-white text-[#141A17] hover:border-[#0D4A36]/50'
                          }`}
                        >
                          <span>{addon.name}</span>
                          <span className="tabular-nums text-[#545E58]">+{formatRupiah(addon.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Barista Note */}
            <div>
              <label htmlFor="barista-note" className="block text-xs font-semibold text-[#141A17] mb-2">
                Catatan untuk Barista (opsional)
              </label>
              <input
                id="barista-note"
                type="text"
                maxLength={120}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: sedikit es, panaskan croissant..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] placeholder:text-[#78827C] focus:border-[#0D4A36] focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Footer Purchase Bar */}
          <div className="p-5 bg-white border-t border-[#E2E2DA] space-y-3">
            <div className="flex items-center justify-between text-xs text-[#545E58]">
              <span className="inline-flex items-center gap-1.5 text-[#8A6627] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                Estimasi +{estStars} Stars ({currentTier})
              </span>
              <span className="tabular-nums">{formatRupiah(unitPrice)} / item</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#E2E2DA] rounded-lg bg-[#F8F8F5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="w-10 h-10 flex items-center justify-center text-[#141A17] hover:bg-[#EFEFE9] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Tambah jumlah"
                  className="w-10 h-10 flex items-center justify-center text-[#141A17] hover:bg-[#EFEFE9] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 py-2.5 px-4 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer tabular-nums"
              >
                Tambahkan ke Keranjang · {formatRupiah(totalPrice)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
