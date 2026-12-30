import { ArrowRight, Star } from 'lucide-react';
import { BRAND_AWARDS, HERO_IMAGE, MENU_ITEMS } from '../data/catalog';
import type { LoyaltyTier, MenuItem, PageRoute } from '../types';
import { formatRupiah } from '../utils/commerce';
import { ProductArtwork } from './ProductArtwork';

interface HomeViewProps {
  onNavigate: (route: PageRoute) => void;
  onSelectProduct: (item: MenuItem) => void;
  starsBalance: number;
  currentTier: LoyaltyTier;
}

const HIGHLIGHTS = [
  {
    label: 'Pickup Ekspres',
    value: '8–12 Menit',
    detail: 'Pesan online dan langsung ambil di bar tanpa antre.',
  },
  {
    label: 'Single Origin Lokal',
    value: '100% Nusantara',
    detail: 'Aceh Gayo, Toraja Sapan, Flores Bajawa, dan Kintamani.',
  },
  {
    label: 'Kala Rewards',
    value: '+1 Star / Rp10rb',
    detail: 'Kumpulkan bintang dari setiap transaksi untuk hadiah gratis.',
  },
  {
    label: 'Pengakuan Resmi',
    value: '4 Penghargaan',
    detail: 'Sertifikasi ramah lingkungan dan standar barista ASEAN.',
  },
];

export function HomeView({
  onNavigate,
  onSelectProduct,
  starsBalance,
  currentTier,
}: HomeViewProps) {
  const featuredItems = MENU_ITEMS.filter((m) => m.isSignature).slice(0, 3);
  const topAwards = BRAND_AWARDS.slice(0, 2);

  return (
    <div className="bg-[#F8F8F5]">
      {/* Storefront Hero */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 pt-10 pb-12 md:pt-14 md:pb-16">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#545E58] mb-4">
              Flagship Specialty Roastery · Jakarta · Bandung · Bali
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.4vw,3.85rem)] font-semibold leading-[1.08] tracking-tight text-[#141A17] text-balance mb-5">
              Seduhan tenang dari biji kopi terbaik Nusantara.
            </h1>
            <p className="text-base text-[#545E58] leading-relaxed max-w-[46ch] mb-8">
              Kustomisasi minuman espresso, cold brew, dan matcha seremonial langsung dari perangkatmu. Kumpulkan Kala Stars di setiap pesanan dan tukarkan dengan hadiah eksklusif.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Pesan Sekarang</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rewards')}
                className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-medium text-[#141A17] underline underline-offset-4 decoration-[#C8C8BE] hover:decoration-[#0D4A36] hover:text-[#0D4A36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Lihat Program Rewards</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] rounded-2xl overflow-hidden bg-[#1D1815]">
              <img
                src={HERO_IMAGE}
                alt="Barista Kala Kopi menuangkan latte art di cangkir keramik hijau di meja batu travertine"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-1 text-white">
                <div>
                  <p className="text-xs text-white/85">Menu Musim Ini</p>
                  <p className="font-display text-lg font-semibold leading-snug">
                    Reserve Velvet Flat White
                  </p>
                </div>
                <p className="text-sm font-medium tabular-nums text-white/95 whitespace-nowrap shrink-0">
                  Mulai Rp45.000
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column highlight strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-12 pt-8 border-t border-[#E2E2DA]">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label}>
              <p className="text-xs font-medium text-[#545E58] mb-1">{item.label}</p>
              <p className="font-display text-xl font-semibold text-[#141A17] tabular-nums mb-1">
                {item.value}
              </p>
              <p className="text-xs text-[#545E58] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Signature Collection */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20 border-t border-[#E2E2DA]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#545E58] mb-2">Pilihan Utama Barista</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#141A17]">
              Signature yang paling dicari.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D4A36] hover:text-[#093828] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Lihat semua 12 menu</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-7">
          {featuredItems.map((item) => (
            <article
              key={item.id}
              className="group bg-white border border-[#E2E2DA] rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <ProductArtwork item={item} className="aspect-[4/3] w-full" />
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-[#545E58] mb-1.5">
                  {item.category} · {item.originOrNote}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#141A17] mb-2">
                  {item.name}
                </h3>
                <p className="text-sm text-[#545E58] leading-relaxed mb-6 flex-1">
                  {item.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-[#EFEFE9]">
                  <span className="text-base font-semibold text-[#141A17] tabular-nums">
                    {formatRupiah(item.basePrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="px-4 py-2 text-xs font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Kustomisasi
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Deep Roast Pine Loyalty & Awards Spotlight */}
      <section className="bg-[#0C241C] text-[#F8F8F5] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5 md:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#D4BE92] mb-3">
              Program Loyalti & Penghargaan
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold leading-tight text-balance mb-4">
              Setiap cangkir mendekatkanmu ke status Gold dan Reserve.
            </h2>
            <p className="text-sm md:text-base text-[#C8D3CC] leading-relaxed mb-8 max-w-[52ch]">
              Saldo member saat ini tercatat <span className="tabular-nums text-white font-semibold">{starsBalance} Stars</span> pada tingkat <span className="text-[#D4BE92] font-semibold">{currentTier}</span>. Tukarkan bintang untuk topping gratis, minuman signature, atau kantong biji kopi single origin Nusantara.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('rewards')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#B4873A] text-[#141A17] rounded-lg hover:bg-[#C79848] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Kelola Rewards</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('awards')}
                className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-medium text-[#F8F8F5] underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Jelajahi Lencana & Award</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6 lg:pl-8 lg:border-l border-white/15">
            {topAwards.map((award) => (
              <div key={award.id} className="pb-6 border-b border-white/15 last:border-b-0 last:pb-0">
                <p className="text-xs text-[#D4BE92] tabular-nums mb-1">
                  {award.year} · {award.organization}
                </p>
                <h3 className="font-display text-xl font-semibold text-white mb-2">
                  {award.title}
                </h3>
                <p className="text-sm text-[#C8D3CC] leading-relaxed">{award.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
