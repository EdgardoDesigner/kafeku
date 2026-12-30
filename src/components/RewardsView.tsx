import { Check, Star } from 'lucide-react';
import { CHALLENGES, MENU_ITEMS, REWARD_CATALOG } from '../data/catalog';
import type { MemberState, RewardItem, VoucherRecord } from '../types';
import {
  evaluateChallengeProgress,
  formatRupiah,
  getTierProgress,
} from '../utils/commerce';

interface RewardsViewProps {
  member: MemberState;
  isSignedIn: boolean;
  onSignIn: () => void;
  onRedeemReward: (reward: RewardItem) => Promise<void>;
  onClaimChallenge: (challengeId: string, bonusStars: number, title: string) => Promise<void>;
  onUseVoucherInCart: (voucher: VoucherRecord) => void;
}

const TIER_BENEFITS = [
  {
    tier: 'Green',
    range: '0 – 299 Stars',
    perks: ['1 Star per Rp10.000 transaksi', 'Minuman gratis ulang tahun', 'Akses pemesanan ekspres online'],
  },
  {
    tier: 'Gold',
    range: '300 – 999 Stars',
    perks: ['1,5x Stars di setiap pesanan', 'Gratis upgrade ukuran setiap Senin', 'Prioritas rilis menu musiman'],
  },
  {
    tier: 'Reserve',
    range: '1.000+ Stars',
    perks: ['2x Stars di setiap pesanan', 'Undangan private cupping bulanan', 'Gratis kantong biji kopi tiap kuartal'],
  },
];

const menuById = Object.fromEntries(MENU_ITEMS.map((m) => [m.id, m]));

export function RewardsView({
  member,
  isSignedIn,
  onSignIn,
  onRedeemReward,
  onClaimChallenge,
  onUseVoucherInCart,
}: RewardsViewProps) {
  const tierInfo = getTierProgress(member.lifetimeStars);
  const activeVouchers = member.vouchers.filter((v) => v.status === 'Aktif');

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-10 md:py-14 space-y-14">
      {/* Header + Member Card */}
      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-center">
          <p className="text-xs font-medium text-[#545E58] mb-2">Program Loyalti Kala Stars</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#141A17] text-balance mb-4">
            Kumpulkan bintang, nikmati lebih banyak hadiah.
          </h1>
          <p className="text-sm md:text-base text-[#545E58] leading-relaxed mb-6">
            Setiap pesanan online maupun di bar memberikan Kala Stars yang dapat langsung ditukar menjadi voucher diskon topping, minuman signature, hingga biji kopi Reserve.
          </p>
          {!isSignedIn && (
            <div className="p-4 bg-[#EFEFE9] rounded-xl border border-[#E2E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#141A17] leading-relaxed">
                Mode tamu aktif. Masuk dengan Google untuk menyimpan saldo Stars & voucher secara permanen.
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-xs font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Masuk Google
              </button>
            </div>
          )}
        </div>

        {/* Flagship Loyalty Card */}
        <div className="lg:col-span-7 bg-[#0C241C] text-white rounded-2xl p-7 md:p-8 flex flex-col justify-between gap-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#D4BE92] font-medium mb-1">
                Kala Rewards · Tier {tierInfo.currentTier}
              </p>
              <h2 className="font-display text-2xl font-semibold">{member.displayName}</h2>
            </div>

            {/* Minimal geometric scan card emblem */}
            <div
              className="bg-white p-2 rounded-lg shrink-0"
              aria-label="Kode member untuk pemindaian di kasir"
            >
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <rect x="4" y="4" width="14" height="14" stroke="#0C241C" strokeWidth="3" />
                <rect x="9" y="9" width="4" height="4" fill="#0C241C" />
                <rect x="30" y="4" width="14" height="14" stroke="#0C241C" strokeWidth="3" />
                <rect x="35" y="9" width="4" height="4" fill="#0C241C" />
                <rect x="4" y="30" width="14" height="14" stroke="#0C241C" strokeWidth="3" />
                <rect x="9" y="35" width="4" height="4" fill="#0C241C" />
                <rect x="24" y="24" width="6" height="6" fill="#0D4A36" />
                <rect x="34" y="24" width="4" height="10" fill="#0C241C" />
                <rect x="24" y="36" width="10" height="4" fill="#0C241C" />
                <rect x="38" y="38" width="6" height="6" fill="#B4873A" />
              </svg>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 items-end">
            <div>
              <p className="text-xs text-[#C8D3CC] mb-1">Saldo Dapat Ditukarkan</p>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl font-semibold tabular-nums">
                  {member.starsBalance}
                </span>
                <span className="text-sm text-[#D4BE92] font-medium inline-flex items-center gap-1">
                  <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                  Stars
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-[#C8D3CC] mb-2 tabular-nums">
                <span>Lifetime: {member.lifetimeStars} Stars</span>
                <span>
                  {tierInfo.nextTier
                    ? `${tierInfo.starsToNext} lagi ke ${tierInfo.nextTier}`
                    : 'Tingkat tertinggi tercapai'}
                </span>
              </div>
              <div
                className="h-2 bg-white/15 rounded-full overflow-hidden"
                role="progressbar"
                aria-valuenow={tierInfo.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progres tier keanggotaan"
              >
                <div
                  className="h-full bg-[#B4873A] rounded-full transition-all duration-300"
                  style={{ width: `${tierInfo.percent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Vouchers */}
      {activeVouchers.length > 0 && (
        <div className="pt-8 border-t border-[#E2E2DA]">
          <h2 className="font-display text-2xl font-semibold text-[#141A17] mb-5">
            Voucher Aktif Milikmu ({activeVouchers.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeVouchers.map((voucher) => (
              <div
                key={voucher.id}
                className="bg-white border border-[#E2E2DA] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-xs text-[#0D4A36] font-medium mb-1">
                    {voucher.code}
                  </p>
                  <h3 className="text-base font-semibold text-[#141A17] mb-1">
                    {voucher.title}
                  </h3>
                  <p className="text-xs text-[#545E58] tabular-nums">
                    Potongan {formatRupiah(voucher.discountAmount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUseVoucherInCart(voucher)}
                  className="self-start px-4 py-2 text-xs font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
                >
                  Pakai di Checkout
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reward Catalog */}
      <div className="pt-8 border-t border-[#E2E2DA]">
        <div className="mb-6">
          <p className="text-xs font-medium text-[#545E58] mb-1">Katalog Penukaran</p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#141A17]">
            Tukarkan Kala Stars
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {REWARD_CATALOG.map((reward) => {
            const affordable = member.starsBalance >= reward.starsCost;
            return (
              <article
                key={reward.id}
                className="bg-white border border-[#E2E2DA] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs text-[#545E58]">{reward.category}</span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#8A6627] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {reward.starsCost} Stars
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#141A17] mb-2">
                    {reward.title}
                  </h3>
                  <p className="text-sm text-[#545E58] leading-relaxed mb-6">
                    {reward.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#EFEFE9] gap-3">
                  <span className="text-xs text-[#545E58] tabular-nums">
                    Nilai {formatRupiah(reward.discountAmount)}
                  </span>
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onRedeemReward(reward)}
                    className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      affordable
                        ? 'bg-[#0D4A36] text-white hover:bg-[#093828] cursor-pointer'
                        : 'bg-[#EFEFE9] text-[#78827C] cursor-not-allowed'
                    }`}
                  >
                    {affordable ? 'Tukarkan' : `Kurang ${reward.starsCost - member.starsBalance} Stars`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Star Earning Challenges */}
      <div className="pt-8 border-t border-[#E2E2DA]">
        <div className="mb-6">
          <p className="text-xs font-medium text-[#545E58] mb-1">Misi Mingguan</p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#141A17]">
            Tantangan Bonus Stars
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {CHALLENGES.map((challenge) => {
            const { current, completed } = evaluateChallengeProgress(
              challenge,
              member.orders,
              menuById
            );
            const claimed = member.claimedChallenges.includes(challenge.id);
            const pct = Math.round((current / challenge.target) * 100);

            return (
              <div
                key={challenge.id}
                className="bg-white border border-[#E2E2DA] rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <h3 className="text-base font-semibold text-[#141A17]">{challenge.title}</h3>
                    <span className="text-xs font-semibold text-[#8A6627] whitespace-nowrap shrink-0 tabular-nums">
                      +{challenge.bonusStars} Stars
                    </span>
                  </div>
                  <p className="text-sm text-[#545E58] leading-relaxed mb-4">
                    {challenge.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-[#545E58] mb-1.5 tabular-nums">
                    <span>Progres</span>
                    <span>
                      {current} / {challenge.target}
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#EFEFE9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0D4A36] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  {claimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D4A36]">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      Sudah Diklaim
                    </span>
                  ) : completed ? (
                    <button
                      type="button"
                      onClick={() =>
                        onClaimChallenge(challenge.id, challenge.bonusStars, challenge.title)
                      }
                      className="px-4 py-2 text-xs font-medium bg-[#B4873A] text-[#141A17] rounded-lg hover:bg-[#C79848] transition-colors cursor-pointer"
                    >
                      Klaim +{challenge.bonusStars} Stars
                    </button>
                  ) : (
                    <span className="text-xs text-[#78827C]">Belum selesai</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Membership Tier Overview */}
      <div className="pt-8 border-t border-[#E2E2DA]">
        <h2 className="font-display text-2xl font-semibold text-[#141A17] mb-6">
          Tingkatan Keanggotaan
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {TIER_BENEFITS.map((item) => {
            const isCurrent = tierInfo.currentTier === item.tier;
            return (
              <div
                key={item.tier}
                className={`rounded-2xl p-6 border ${
                  isCurrent
                    ? 'bg-[#0C241C] text-white border-[#0C241C]'
                    : 'bg-white text-[#141A17] border-[#E2E2DA]'
                }`}
              >
                <p
                  className={`text-xs font-medium mb-1 tabular-nums ${
                    isCurrent ? 'text-[#D4BE92]' : 'text-[#545E58]'
                  }`}
                >
                  {item.range} {isCurrent ? '· Tier Saat Ini' : ''}
                </p>
                <h3 className="font-display text-2xl font-semibold mb-4">{item.tier}</h3>
                <ul className="space-y-2.5 text-sm">
                  {item.perks.map((perk) => (
                    <li
                      key={perk}
                      className={`leading-relaxed ${
                        isCurrent ? 'text-[#D6E0D9]' : 'text-[#545E58]'
                      }`}
                    >
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
