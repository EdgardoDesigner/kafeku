import { Award, Check, Star } from 'lucide-react';
import { BADGE_DEFINITIONS, BRAND_AWARDS } from '../data/catalog';
import type { MemberState } from '../types';
import { evaluateBadgeProgress } from '../utils/commerce';

interface AwardsViewProps {
  member: MemberState;
  onClaimBadge: (badgeId: string, bonusStars: number, title: string) => Promise<void>;
}

export function AwardsView({ member, onClaimBadge }: AwardsViewProps) {
  const badgeContext = {
    orders: member.orders,
    lifetimeStars: member.lifetimeStars,
    vouchersCount: member.vouchers.length,
  };

  const unlockedCount = BADGE_DEFINITIONS.filter(
    (b) => evaluateBadgeProgress(b, badgeContext).unlocked
  ).length;

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-10 md:py-14 space-y-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#545E58] mb-2">Pencapaian & Pengakuan</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#141A17] mb-3">
            Award & Lencana Member
          </h1>
          <p className="text-sm md:text-base text-[#545E58] max-w-[56ch] leading-relaxed">
            Rayakan setiap tonggak perjalanan kopimu melalui lencana eksklusif dengan bonus Kala Stars, serta jelajahi pengakuan keberlanjutan yang diterima Kala Kopi.
          </p>
        </div>

        <div className="bg-white border border-[#E2E2DA] rounded-xl px-5 py-3.5 shrink-0">
          <p className="text-xs text-[#545E58]">Lencana Terbuka</p>
          <p className="font-display text-2xl font-semibold text-[#141A17] tabular-nums">
            {unlockedCount} / {BADGE_DEFINITIONS.length}
          </p>
        </div>
      </div>

      {/* Member Achievement Badges */}
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#141A17] mb-6">
          Lencana Pencapaian Member
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BADGE_DEFINITIONS.map((badge) => {
            const { current, unlocked } = evaluateBadgeProgress(badge, badgeContext);
            const claimed = member.claimedBadges.includes(badge.id);
            const pct = Math.round((current / badge.target) * 100);

            return (
              <article
                key={badge.id}
                className={`rounded-2xl p-6 border flex flex-col justify-between gap-5 ${
                  unlocked
                    ? 'bg-white border-[#B4873A]/60'
                    : 'bg-[#F8F8F5] border-[#E2E2DA]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                        unlocked
                          ? 'bg-[#0C241C] text-[#D4BE92]'
                          : 'bg-[#EFEFE9] text-[#78827C]'
                      }`}
                    >
                      <Award className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-[#8A6627] inline-flex items-center gap-1 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      +{badge.bonusStars}
                    </span>
                  </div>

                  <p className="text-xs text-[#545E58] mb-1">
                    {badge.subtitle} · {unlocked ? 'Terbuka' : 'Terkunci'}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#141A17] mb-2">
                    {badge.title}
                  </h3>
                  <p className="text-sm text-[#545E58] leading-relaxed">{badge.description}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-[#545E58] mb-1.5 tabular-nums">
                      <span>Pencapaian</span>
                      <span>
                        {current} / {badge.target}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#EFEFE9] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          unlocked ? 'bg-[#B4873A]' : 'bg-[#0D4A36]/50'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    {claimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D4A36]">
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Bonus Diklaim
                      </span>
                    ) : unlocked ? (
                      <button
                        type="button"
                        onClick={() => onClaimBadge(badge.id, badge.bonusStars, badge.title)}
                        className="px-4 py-2 text-xs font-medium bg-[#0D4A36] text-white rounded-lg hover:bg-[#093828] transition-colors cursor-pointer"
                      >
                        Klaim +{badge.bonusStars} Stars
                      </button>
                    ) : (
                      <span className="text-xs text-[#78827C]">Belum terpenuhi</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Brand Awards & Certifications */}
      <div className="pt-12 border-t border-[#E2E2DA]">
        <div className="mb-8">
          <p className="text-xs font-medium text-[#545E58] mb-1">Pengakuan Industri</p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[#141A17]">
            Penghargaan Kala Kopi
          </h2>
        </div>

        <div className="bg-white border border-[#E2E2DA] rounded-2xl divide-y divide-[#E2E2DA]">
          {BRAND_AWARDS.map((award) => (
            <div
              key={award.id}
              className="p-6 md:p-8 grid md:grid-cols-12 gap-4 md:gap-8 items-start"
            >
              <div className="md:col-span-2 flex items-center gap-3">
                <span className="font-display text-3xl font-semibold text-[#0D4A36] tabular-nums">
                  {award.year}
                </span>
              </div>
              <div className="md:col-span-4">
                <h3 className="font-display text-xl font-semibold text-[#141A17] mb-1">
                  {award.title}
                </h3>
                <p className="text-xs text-[#545E58]">{award.organization}</p>
              </div>
              <div className="md:col-span-6">
                <p className="text-sm text-[#545E58] leading-relaxed">{award.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
