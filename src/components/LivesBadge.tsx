import { formatRegenCountdown } from '../game/lives';
import { MAX_LIVES } from '../game/types';

interface LivesBadgeProps {
  lives: number;
  msToNext: number;
  onClick?: () => void;
}

/**
 * Compact corner lives badge displaying remaining hearts (up to MAX_LIVES)
 * and the MM:SS countdown timer whenever a life is regenerating.
 */
export function LivesBadge({ lives, msToNext, onClick }: LivesBadgeProps) {
  const isEmpty = lives <= 0;
  const isFull = lives >= MAX_LIVES;
  const label = isFull
    ? `${lives} de ${MAX_LIVES} vidas (cheio)`
    : `${lives} de ${MAX_LIVES} vidas · próxima em ${formatRegenCountdown(msToNext)}`;

  const inner = (
    <>
      <span className="relative flex h-6 w-6 shrink-0 items-center justify-center">
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <defs>
            <linearGradient id="lives-heart-fill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={isEmpty ? '#94A3B8' : '#FB7185'} />
              <stop offset="100%" stopColor={isEmpty ? '#475569' : '#E11D48'} />
            </linearGradient>
          </defs>
          <path
            d="M14 24.5 C6 18.6, 2.5 13.8, 2.5 9.2 C2.5 5.6, 5.3 3, 8.8 3 C11.1 3, 13 4.2, 14 6.1 C15 4.2, 16.9 3, 19.2 3 C22.7 3, 25.5 5.6, 25.5 9.2 C25.5 13.8, 22 18.6, 14 24.5 Z"
            fill="url(#lives-heart-fill)"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {!isEmpty && (
            <ellipse
              cx="8.6"
              cy="8.2"
              rx="2.3"
              ry="1.5"
              transform="rotate(-28 8.6 8.2)"
              fill="#FFFFFF"
              fillOpacity="0.65"
            />
          )}
        </svg>
        <span className="font-mono-num absolute inset-0 flex items-center justify-center pt-0.5 text-[11px] font-extrabold leading-none text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.65)]">
          {lives}
        </span>
      </span>

      <span className="font-mono-num text-[11px] sm:text-xs font-bold leading-none whitespace-nowrap">
        {isFull ? (
          <span className="text-[#FDE68A]">{lives}/{MAX_LIVES}</span>
        ) : (
          <span className={isEmpty ? 'text-[#FDA4AF]' : 'text-[#FFFBEB]'}>
            {formatRegenCountdown(msToNext)}
          </span>
        )}
      </span>
    </>
  );

  const classes = `pointer-events-auto flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-2.5 sm:px-3 shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 active:scale-95 ${
    isEmpty
      ? 'border-[#FDA4AF]/75 bg-[#4C0519]/80 text-[#FFE4E6]'
      : 'border-white/35 bg-[#15243F]/72 text-white'
  }`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className={classes}
      >
        {inner}
      </button>
    );
  }

  return (
    <div aria-label={label} title={label} className={classes}>
      {inner}
    </div>
  );
}
