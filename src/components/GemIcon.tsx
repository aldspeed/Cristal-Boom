import { memo, useId } from 'react';
import { GemColor, SpecialType } from '../game/types';

interface GemIconProps {
  color: GemColor;
  special?: SpecialType;
  className?: string;
}

/**
 * Tiny twinkling 4-point star glint placed over the upper facet of each gem
 * so the board constantly shimmers without washing out the gem color.
 */
function StarGlint({
  cx,
  cy,
  size = 5.5,
  delay = '0s',
}: {
  cx: number;
  cy: number;
  size?: number;
  delay?: string;
}) {
  const s = size;
  const i = size * 0.28;
  return (
    <polygon
      points={`${cx},${cy - s} ${cx + i},${cy - i} ${cx + s},${cy} ${cx + i},${cy + i} ${cx},${cy + s} ${cx - i},${cy + i} ${cx - s},${cy} ${cx - i},${cy - i}`}
      fill="#FFFFFF"
      style={{ animationDelay: delay }}
      className="anim-gem-glint pointer-events-none"
    />
  );
}

/**
 * Rich, deeply shaded, glossy SVG gemstones with distinct silhouettes
 * (colorblind-friendly), crisp tinted dark outlines, vibrant inner glow,
 * and subtle twinkling sparkles. Slot `perola` renders as a vivid juicy
 * tangerine orange gem (`Laranja`) clearly separated from yellow Topázio.
 */
export const GemIcon = memo(function GemIcon({
  color,
  special = 'none',
  className = 'w-full h-full',
}: GemIconProps) {
  const uid = useId().replace(/:/g, '');

  if (special === 'prisma') {
    return (
      <svg
        viewBox="0 0 64 64"
        className={`${className} drop-shadow-[0_0_12px_rgba(253,224,71,0.75)]`}
        aria-label="Prisma Solar"
      >
        <defs>
          <radialGradient id={`${uid}-pc`} cx="45%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#FEF08A" />
            <stop offset="72%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#BE185D" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="27" fill="#FDE047" fillOpacity="0.22" />
        <g className="anim-prisma-spin" style={{ transformOrigin: '32px 32px' }}>
          <polygon
            points="32,3 38,19 55,12 46,28 62,32 46,38 55,54 38,46 32,61 26,46 9,54 18,38 2,32 18,28 9,12 26,19"
            fill={`url(#${uid}-pc)`}
            stroke="#451A03"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <polygon points="32,3 38,19 32,32 26,19" fill="#E11D48" fillOpacity="0.88" />
          <polygon points="55,12 46,28 32,32 38,19" fill="#059669" fillOpacity="0.88" />
          <polygon points="62,32 46,38 32,32 46,28" fill="#2563EB" fillOpacity="0.92" />
          <polygon points="55,54 38,46 32,32 46,38" fill="#9333EA" fillOpacity="0.88" />
          <polygon points="32,61 26,46 32,32 38,46" fill="#F97316" fillOpacity="0.86" />
          <polygon points="9,54 18,38 32,32 26,46" fill="#0284C7" fillOpacity="0.88" />
          <polygon points="2,32 18,28 32,32 18,38" fill="#10B981" fillOpacity="0.88" />
          <polygon points="9,12 26,19 32,32 18,28" fill="#FACC15" fillOpacity="0.92" />
        </g>
        <circle cx="32" cy="32" r="11.5" fill="#FFFBEB" stroke="#92400E" strokeWidth="2.3" />
        <circle cx="28" cy="28" r="4.2" fill="#FFFFFF" />
        <StarGlint cx={20} cy={17} size={5.2} delay="0.2s" />
        <StarGlint cx={46} cy={47} size={4.4} delay="1.4s" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} ${special === 'bomb' ? 'anim-bomb-pulse' : ''}`}
      aria-hidden="true"
    >
      <defs>
        {color === 'rubi' && (
          <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="28%" stopColor="#E11D48" />
            <stop offset="70%" stopColor="#9F1239" />
            <stop offset="100%" stopColor="#4C0519" />
          </radialGradient>
        )}
        {color === 'esmeralda' && (
          <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="28%" stopColor="#10B981" />
            <stop offset="70%" stopColor="#047857" />
            <stop offset="100%" stopColor="#022C22" />
          </radialGradient>
        )}
        {color === 'safira' && (
          <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="28%" stopColor="#2563EB" />
            <stop offset="70%" stopColor="#1E40AF" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
        )}
        {color === 'topazio' && (
          <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="28%" stopColor="#FACC15" />
            <stop offset="72%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        )}
        {color === 'ametista' && (
          <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#E9D5FF" />
            <stop offset="28%" stopColor="#9333EA" />
            <stop offset="72%" stopColor="#6B21A8" />
            <stop offset="100%" stopColor="#2E1065" />
          </radialGradient>
        )}
        {color === 'perola' && (
          <radialGradient id={`${uid}-g`} cx="34%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#FED7AA" />
            <stop offset="28%" stopColor="#F97316" />
            <stop offset="70%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#7C2D12" />
          </radialGradient>
        )}
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Bomb radiant golden starburst halo */}
      {special === 'bomb' && (
        <g>
          <circle
            cx="32"
            cy="32"
            r="29"
            fill="rgba(251, 191, 36, 0.25)"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="3.2"
          />
          <circle
            cx="32"
            cy="32"
            r="25"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="1.4"
            strokeDasharray="3.5 3.5"
          />
        </g>
      )}

      {/* 1. Rubi — Deep Crimson Cushion Octagon */}
      {color === 'rubi' && (
        <g>
          <polygon
            points="20,8 44,8 56,20 56,44 44,56 20,56 8,44 8,20"
            fill={`url(#${uid}-g)`}
            stroke="#4C0519"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="23,16 41,16 48,23 48,41 41,48 23,48 16,41 16,23"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#FECDD3"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="22,16 36,16 22,32 17,24" fill="#FFFFFF" fillOpacity="0.56" />
          <polygon points="44,56 56,44 48,41 41,48" fill="#000000" fillOpacity="0.28" />
          <polygon points="20,56 44,56 41,48 23,48" fill="#000000" fillOpacity="0.22" />
          <StarGlint cx={21} cy={18} size={5.2} delay="0.1s" />
        </g>
      )}

      {/* 2. Esmeralda — Rich Jewel Emerald Cut */}
      {color === 'esmeralda' && (
        <g>
          <polygon
            points="20,6 44,6 52,14 52,50 44,58 20,58 12,50 12,14"
            fill={`url(#${uid}-g)`}
            stroke="#022C22"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="22,14 42,14 45,17 45,47 42,50 22,50 19,47 19,17"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#A7F3D0"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="22,14 38,14 25,34 19,24" fill="#FFFFFF" fillOpacity="0.55" />
          <polygon points="20,58 44,58 42,50 22,50" fill="#000000" fillOpacity="0.26" />
          <polygon points="52,50 44,58 42,50 45,47" fill="#000000" fillOpacity="0.3" />
          <StarGlint cx={43} cy={15} size={5.2} delay="0.9s" />
        </g>
      )}

      {/* 3. Safira — Deep Royal Sapphire Teardrop */}
      {color === 'safira' && (
        <g>
          <path
            d="M32 5 C32 5 54 27 54 40 C54 52.5 44.2 58 32 58 C19.8 58 10 52.5 10 40 C10 27 32 5 32 5 Z"
            fill={`url(#${uid}-g)`}
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M32 14 C32 14 45 30 45 39.5 C45 47.4 39.2 51.5 32 51.5 C24.8 51.5 19 47.4 19 39.5 C19 30 32 14 32 14 Z"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#BFDBFE"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
          <path d="M31 15 C23 26 19 35 20 42 L28 36 Z" fill="#FFFFFF" fillOpacity="0.58" />
          <path d="M18 46 Q32 58 47 45 Q38 56 32 56 Q24 56 18 46 Z" fill="#000000" fillOpacity="0.28" />
          <StarGlint cx={24} cy={29} size={5} delay="1.7s" />
        </g>
      )}

      {/* 4. Topázio — Rich Sunny Canary-Gold Diamond */}
      {color === 'topazio' && (
        <g>
          <polygon
            points="32,5 58,32 32,59 6,32"
            fill={`url(#${uid}-g)`}
            stroke="#713F12"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="32,15 47,32 32,49 17,32"
            fill="#FFFFFF"
            fillOpacity="0.18"
            stroke="#FEF08A"
            strokeOpacity="0.72"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="32,15 42,27 23,32 17,32" fill="#FFFFFF" fillOpacity="0.62" />
          <polygon points="58,32 32,59 32,49 47,32" fill="#78350F" fillOpacity="0.32" />
          <polygon points="6,32 32,59 32,49 17,32" fill="#92400E" fillOpacity="0.22" />
          <StarGlint cx={32} cy={17} size={5.4} delay="2.3s" />
        </g>
      )}

      {/* 5. Ametista — Deep Royal Violet Hexagon */}
      {color === 'ametista' && (
        <g>
          <polygon
            points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5"
            fill={`url(#${uid}-g)`}
            stroke="#2E1065"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="32,14 46,22.5 46,41.5 32,50 18,41.5 18,22.5"
            fill="#FFFFFF"
            fillOpacity="0.15"
            stroke="#E9D5FF"
            strokeOpacity="0.68"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="32,14 41,20 22,35 18,22.5" fill="#FFFFFF" fillOpacity="0.56" />
          <polygon points="55,45.5 32,59 32,50 46,41.5" fill="#000000" fillOpacity="0.28" />
          <polygon points="9,45.5 32,59 32,50 18,41.5" fill="#000000" fillOpacity="0.2" />
          <StarGlint cx={21} cy={22} size={5.2} delay="0.6s" />
        </g>
      )}

      {/* 6. Laranja (key: perola) — Juicy Deep Tangerine Round Orb */}
      {color === 'perola' && (
        <g>
          <circle
            cx="32"
            cy="32"
            r="23.5"
            fill={`url(#${uid}-g)`}
            stroke="#5A1E05"
            strokeWidth="2.8"
          />
          <circle
            cx="32"
            cy="32"
            r="16.5"
            fill="#FFFFFF"
            fillOpacity="0.12"
            stroke="#FDBA74"
            strokeOpacity="0.62"
            strokeWidth="1.2"
          />
          <path d="M18 46 Q32 58 48 44 Q38 54 32 54 Q24 54 18 46 Z" fill="#431407" fillOpacity="0.34" />
          <ellipse
            cx="23"
            cy="20"
            rx="8.5"
            ry="5"
            transform="rotate(-30 23 20)"
            fill="#FFFFFF"
            fillOpacity="0.65"
          />
          <circle cx="40" cy="42" r="3" fill="#FED7AA" fillOpacity="0.36" />
          <StarGlint cx={43} cy={19} size={5.2} delay="1.2s" />
        </g>
      )}

      {/* Special overlay: Striped Horizontal */}
      {special === 'striped-h' && (
        <g>
          <rect
            x="3"
            y="26"
            width="58"
            height="12"
            rx="6"
            fill={`url(#${uid}-gold)`}
            stroke="#451A03"
            strokeWidth="1.9"
          />
          <polyline
            points="16,28.5 9,32 16,35.5"
            fill="none"
            stroke="#451A03"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="48,28.5 55,32 48,35.5"
            fill="none"
            stroke="#451A03"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="20" y1="32" x2="44" y2="32" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="3.5 3" />
        </g>
      )}

      {/* Special overlay: Striped Vertical */}
      {special === 'striped-v' && (
        <g>
          <rect
            x="26"
            y="3"
            width="12"
            height="58"
            rx="6"
            fill={`url(#${uid}-gold)`}
            stroke="#451A03"
            strokeWidth="1.9"
          />
          <polyline
            points="28.5,16 32,9 35.5,16"
            fill="none"
            stroke="#451A03"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="28.5,48 32,55 35.5,48"
            fill="none"
            stroke="#451A03"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="32" y1="20" x2="32" y2="44" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="3.5 3" />
        </g>
      )}

      {/* Special overlay: Bomb core starburst */}
      {special === 'bomb' && (
        <g>
          <polygon
            points="32,18 35.8,28.2 46,32 35.8,35.8 32,46 28.2,35.8 18,32 28.2,28.2"
            fill="#FFFFFF"
            stroke="#78350F"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
});

export function IceIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        rx="6"
        fill="#BAE6FD"
        fillOpacity="0.55"
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      <path d="M6 13 L13 6 M18 26 L26 18 M6 23 L23 6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.92" />
      <rect x="8" y="8" width="16" height="16" rx="3" fill="none" stroke="#E0F2FE" strokeOpacity="0.7" strokeWidth="1.2" />
    </svg>
  );
}
