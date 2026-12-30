import { useState } from 'react';
import type { MenuItem } from '../types';

const TONE_STYLES: Record<MenuItem['visualTone'], { bg: string; stroke: string; accent: string }> = {
  forest: { bg: 'bg-[#0C241C]', stroke: '#D8DFD4', accent: '#B4873A' },
  espresso: { bg: 'bg-[#1D1815]', stroke: '#EFE9E1', accent: '#C69755' },
  matcha: { bg: 'bg-[#E7ECE2]', stroke: '#224532', accent: '#4C7A58' },
  amber: { bg: 'bg-[#EFE8DB]', stroke: '#3B2818', accent: '#A66F2D' },
  stone: { bg: 'bg-[#ECECE6]', stroke: '#272C29', accent: '#8F6F3D' },
  roast: { bg: 'bg-[#26201B]', stroke: '#F0EAE0', accent: '#B4873A' },
};

interface ProductArtworkProps {
  item: Pick<MenuItem, 'name' | 'originOrNote' | 'category' | 'image' | 'visualTone' | 'tastingNotes'>;
  className?: string;
}

export function ProductArtwork({ item, className = '' }: ProductArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const tone = TONE_STYLES[item.visualTone];
  const isLight = item.visualTone === 'matcha' || item.visualTone === 'amber' || item.visualTone === 'stone';

  if (item.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EFEFE9] ${className}`}>
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-5 ${tone.bg} ${
        isLight ? 'text-[#141A17]' : 'text-[#F8F8F5]'
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`text-xs tracking-wide font-medium ${
            isLight ? 'text-[#545E58]' : 'text-[#C8D0C9]'
          }`}
        >
          {item.category}
        </span>
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0 opacity-85"
        >
          {item.category === 'Biji Kopi' ? (
            <>
              <ellipse cx="18" cy="18" rx="9" ry="13" stroke={tone.stroke} strokeWidth="1.5" />
              <path d="M18 5C14 13 22 23 18 31" stroke={tone.accent} strokeWidth="1.5" strokeLinecap="round" />
            </>
          ) : item.category === 'Pastry' ? (
            <>
              <path
                d="M7 22C7 14 12 9 18 9C24 9 29 14 29 22C29 24 26 25 18 25C10 25 7 24 7 22Z"
                stroke={tone.stroke}
                strokeWidth="1.5"
              />
              <path d="M13 11L15 24M23 11L21 24" stroke={tone.accent} strokeWidth="1.3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path
                d="M10 12H24V22C24 25.866 20.866 29 17 29C13.134 29 10 25.866 10 22V12Z"
                stroke={tone.stroke}
                strokeWidth="1.5"
              />
              <path d="M24 14H26.5C28.433 14 30 15.567 30 17.5C30 19.433 28.433 21 26.5 21H24" stroke={tone.accent} strokeWidth="1.5" />
              <path d="M14 7.5C14 9 15 9.5 15 10.5M19 6.5C19 8.5 20 9 20 10.5" stroke={tone.accent} strokeWidth="1.3" strokeLinecap="round" />
            </>
          )}
        </svg>
      </div>

      <div>
        <p className="font-display text-lg font-semibold leading-snug mb-1.5 text-balance">
          {item.originOrNote}
        </p>
        <p
          className={`text-xs leading-relaxed ${
            isLight ? 'text-[#545E58]' : 'text-[#C8D0C9]'
          }`}
        >
          {item.tastingNotes.join(' · ')}
        </p>
      </div>
    </div>
  );
}
