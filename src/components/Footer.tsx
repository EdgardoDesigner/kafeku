import { STORE_LOCATIONS } from '../data/catalog';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E2E2DA] bg-[#EFEFE9]/50 mt-auto">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-12 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-3">
          <p className="font-display text-2xl font-semibold text-[#141A17]">Kala Kopi</p>
          <p className="text-sm text-[#545E58] leading-relaxed max-w-xs">
            Specialty roastery dan flagship coffeehouse dengan pemesanan online, kustomisasi minuman, serta program loyalti Kala Stars.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <p className="text-xs font-semibold text-[#141A17] mb-3">Jelajahi</p>
          <ul className="space-y-2 text-sm text-[#545E58]">
            {(
              [
                ['home', 'Beranda'],
                ['menu', 'Menu & Pesan Online'],
                ['rewards', 'Program Rewards'],
                ['awards', 'Award & Lencana'],
                ['account', 'Akun & Riwayat'],
              ] as [PageRoute, string][]
            ).map(([route, label]) => (
              <li key={route}>
                <button
                  type="button"
                  onClick={() => onNavigate(route)}
                  className="hover:text-[#0D4A36] transition-colors cursor-pointer"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-5">
          <p className="text-xs font-semibold text-[#141A17] mb-3">Gerai Flagship</p>
          <div className="grid sm:grid-cols-2 gap-4 text-xs text-[#545E58]">
            {STORE_LOCATIONS.map((store) => (
              <div key={store.id}>
                <p className="font-semibold text-[#141A17]">{store.name}</p>
                <p>{store.address}</p>
                <p className="tabular-nums mt-0.5">{store.hours}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#E2E2DA]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#545E58]">
          <span>© 2026 Kala Kopi Roastery. Seluruh hak cipta dilindungi.</span>
          <span>Biji Kopi Nusantara · Disangrai Segar Setiap Pekan</span>
        </div>
      </div>
    </footer>
  );
}
