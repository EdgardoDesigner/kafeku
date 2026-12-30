import { useMemo, useState } from 'react';
import { Heart, Search, X } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/catalog';
import type { DrinkTemp, MenuCategory, MenuItem } from '../types';
import { formatRupiah } from '../utils/commerce';
import { ProductArtwork } from './ProductArtwork';

interface MenuViewProps {
  onSelectProduct: (item: MenuItem) => void;
  favorites: string[];
  onToggleFavorite: (menuItemId: string) => void;
}

export function MenuView({ onSelectProduct, favorites, onToggleFavorite }: MenuViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('Semua');
  const [tempFilter, setTempFilter] = useState<'Semua' | DrinkTemp>('Semua');
  const [queryText, setQueryText] = useState('');

  const filteredItems = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) {
        return false;
      }
      if (tempFilter !== 'Semua' && item.isCustomizableDrink && !item.availableTemps.includes(tempFilter)) {
        return false;
      }
      if (tempFilter !== 'Semua' && !item.isCustomizableDrink) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.originOrNote.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tastingNotes.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, tempFilter, queryText]);

  const resetFilters = () => {
    setSelectedCategory('Semua');
    setTempFilter('Semua');
    setQueryText('');
  };

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 pt-8 pb-14 md:pt-10 md:pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
        <div>
          <p className="text-xs font-medium text-[#545E58] mb-1.5">Pemesanan Online · Ambil di Gerai</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#141A17]">
            Menu Kala Kopi
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-[#545E58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="menu-search" className="sr-only">
            Cari minuman, biji kopi, atau pastry
          </label>
          <input
            id="menu-search"
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Cari espresso, matcha, Gayo..."
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#E2E2DA] rounded-lg text-[#141A17] placeholder:text-[#78827C] focus:border-[#0D4A36] focus:outline-none"
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#545E58] hover:text-[#141A17] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E2E2DA]">
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="flex flex-wrap items-center gap-1.5"
        >
          {MENU_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0D4A36] text-white'
                    : 'bg-[#EFEFE9] text-[#545E58] hover:text-[#141A17]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFEFE9] rounded-lg self-start lg:self-auto">
          {(['Semua', 'Panas', 'Dingin'] as const).map((temp) => {
            const active = tempFilter === temp;
            return (
              <button
                key={temp}
                type="button"
                onClick={() => setTempFilter(temp)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#141A17] shadow-sm'
                    : 'text-[#545E58] hover:text-[#141A17]'
                }`}
              >
                {temp === 'Semua' ? 'Semua Suhu' : temp}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-[#545E58] mb-5 tabular-nums">
        Menampilkan {filteredItems.length} dari {MENU_ITEMS.length} produk
      </p>

      {filteredItems.length === 0 ? (
        <div className="bg-white border border-[#E2E2DA] rounded-2xl p-12 text-center">
          <h2 className="font-display text-2xl font-semibold text-[#141A17] mb-2">
            Menu tidak ditemukan
          </h2>
          <p className="text-sm text-[#545E58] mb-6 max-w-md mx-auto">
            Tidak ada produk yang cocok dengan filter dan kata kunci pencarian saat ini.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
          >
            Tampilkan Semua Menu
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isFav = favorites.includes(item.id);
            return (
              <article
                key={item.id}
                className="group bg-white border border-[#E2E2DA] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative">
                  <ProductArtwork item={item} className="aspect-[16/10] w-full" />
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    aria-label={isFav ? `Hapus ${item.name} dari favorit` : `Simpan ${item.name} ke favorit`}
                    aria-pressed={isFav}
                    className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isFav
                        ? 'bg-[#0D4A36] text-white'
                        : 'bg-white/90 text-[#141A17] hover:bg-white'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-[#545E58] mb-1">
                    {item.category} · {item.calories}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-[#141A17] mb-1">
                    {item.name}
                  </h2>
                  <p className="text-xs text-[#545E58] mb-2">{item.originOrNote}</p>
                  <p className="text-sm text-[#545E58] leading-relaxed mb-4 flex-1 line-clamp-2">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between pt-3.5 border-t border-[#EFEFE9] gap-3">
                    <span className="text-base font-semibold text-[#141A17] tabular-nums">
                      {formatRupiah(item.basePrice)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="px-4 py-2 text-xs font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {item.isCustomizableDrink ? 'Pilih & Kustomisasi' : 'Tambahkan'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
