import { memo, useId } from 'react';
import { GemColor, SpecialType } from '../game/types';

interface GemIconProps {
  color: GemColor;
  special?: SpecialType;
  className?: string;
  glitterSeed?: number;
  animated?: boolean;
}

/**
 * Twinkling 4-point star glint placed over the upper facet of each gem.
 */
function StarGlint({
  cx,
  cy,
  size = 6,
  delay = '0s',
  color = '#FFFFFF',
  animated = true,
}: {
  cx: number;
  cy: number;
  size?: number;
  delay?: string;
  color?: string;
  animated?: boolean;
}) {
  const s = size;
  const i = size * 0.26;
  return (
    <polygon
      points={`${cx},${cy - s} ${cx + i},${cy - i} ${cx + s},${cy} ${cx + i},${cy + i} ${cx},${cy + s} ${cx - i},${cy + i} ${cx - s},${cy} ${cx - i},${cy - i}`}
      fill={color}
      style={animated ? { animationDelay: delay } : undefined}
      className={
        animated
          ? 'anim-gem-glint pointer-events-none'
          : 'pointer-events-none opacity-85'
      }
    />
  );
}

/**
 * Playful fairy-dust glitter specks ("porpurina") inside each toy crystal so
 * the whole board shimmers organically without running hundreds of simultaneous
 * SVG animations.
 */
function GlitterDust({
  seed = 0,
  tint = '#FFFFFF',
  animated = true,
  points,
}: {
  seed?: number;
  tint?: string;
  animated?: boolean;
  points: Array<[number, number, number]>;
}) {
  return (
    <g className="pointer-events-none">
      {points.map(([x, y, r], idx) => {
        const shouldAnimate = animated && idx === 0;
        const d = `${((seed * 0.37 + idx * 0.73) % 2.4).toFixed(2)}s`;
        return (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r={r}
            fill={idx % 2 === 0 ? '#FFFFFF' : tint}
            style={shouldAnimate ? { animationDelay: d } : undefined}
            className={shouldAnimate ? 'anim-gem-dust' : 'opacity-70'}
          />
        );
      })}
    </g>
  );
}

/**
 * Adorable, plump, child-friendly faceted toy crystals inspired by the
 * Cristal Boom cover art — unmistakable silhouettes (colorblind-friendly),
 * rich high-contrast shading (so every piece pops, including juicy orange
 * `Laranja`), glossy candy reflections, twinkling stars, and glitter dust.
 */
export const GemIcon = memo(function GemIcon({
  color,
  special = 'none',
  className = 'w-full h-full',
  glitterSeed = 0,
  animated = true,
}: GemIconProps) {
  const uid = useId().replace(/:/g, '');
  const baseDelay = `${((glitterSeed * 0.41) % 2.8).toFixed(2)}s`;
  const secondDelay = `${(((glitterSeed + 5) * 0.53) % 2.8).toFixed(2)}s`;
  const row = Math.floor(glitterSeed / 8);
  const col = glitterSeed % 8;
  const scatterSlot = (row * 3 + col * 5) % 8;
  const animatePrimaryGlint = animated && (special !== 'none' || scatterSlot === 0 || scatterSlot === 3);
  const animateSecondaryGlint = animated && special !== 'none';
  const animateDust = animated && (special !== 'none' || scatterSlot === 1);

  if (special === 'prisma') {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-label="Prisma Solar"
      >
        <defs>
          <radialGradient id={`${uid}-pc`} cx="45%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#FEF08A" />
            <stop offset="72%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#6D28D9" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#FEF08A" fillOpacity="0.24" />
        <circle cx="32" cy="32" r="27" fill="#FEF08A" fillOpacity="0.3" />
        <g
          className={animated ? 'anim-prisma-spin' : ''}
          style={{ transformOrigin: '32px 32px' }}
        >
          <polygon
            points="32,2 38,18 55,10 46,27 62,32 46,38 55,54 38,46 32,62 26,46 9,54 18,38 2,32 18,27 9,10 26,18"
            fill={`url(#${uid}-pc)`}
            stroke="#3B0764"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon points="32,2 38,18 32,32 26,18" fill="#F43F5E" fillOpacity="0.92" />
          <polygon points="55,10 46,27 32,32 38,18" fill="#22C55E" fillOpacity="0.92" />
          <polygon points="62,32 46,38 32,32 46,27" fill="#38BDF8" fillOpacity="0.94" />
          <polygon points="55,54 38,46 32,32 46,38" fill="#A855F7" fillOpacity="0.92" />
          <polygon points="32,62 26,46 32,32 38,46" fill="#FB923C" fillOpacity="0.9" />
          <polygon points="9,54 18,38 32,32 26,46" fill="#0EA5E9" fillOpacity="0.92" />
          <polygon points="2,32 18,27 32,32 18,38" fill="#10B981" fillOpacity="0.92" />
          <polygon points="9,10 26,18 32,32 18,27" fill="#FDE047" fillOpacity="0.95" />
        </g>
        <circle cx="32" cy="32" r="12" fill="#FFFFFF" stroke="#92400E" strokeWidth="2.4" />
        <circle cx="28" cy="28" r="4.5" fill="#FEF08A" />
        <StarGlint cx={18} cy={15} size={6} delay="0.1s" animated={animated} />
        <StarGlint cx={48} cy={49} size={5.2} delay="1.1s" animated={animated} />
        <GlitterDust
          seed={glitterSeed}
          tint="#FEF08A"
          animated={animated}
          points={[
            [49, 17, 1.8],
            [14, 46, 1.6],
            [32, 9, 1.5],
          ]}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} ${special === 'bomb' && animated ? 'anim-bomb-pulse' : ''}`}
      aria-hidden="true"
    >
      <defs>
        {color === 'rubi' && (
          <radialGradient id={`${uid}-g`} cx="35%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#FBCFE8" />
            <stop offset="28%" stopColor="#F43F5E" />
            <stop offset="70%" stopColor="#BE123C" />
            <stop offset="100%" stopColor="#4C0519" />
          </radialGradient>
        )}
        {color === 'esmeralda' && (
          <radialGradient id={`${uid}-g`} cx="35%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#BBF7D0" />
            <stop offset="28%" stopColor="#22C55E" />
            <stop offset="70%" stopColor="#047857" />
            <stop offset="100%" stopColor="#022C22" />
          </radialGradient>
        )}
        {color === 'safira' && (
          <radialGradient id={`${uid}-g`} cx="35%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="28%" stopColor="#2563EB" />
            <stop offset="70%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
        )}
        {color === 'topazio' && (
          <radialGradient id={`${uid}-g`} cx="35%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#FEF9C3" />
            <stop offset="30%" stopColor="#FACC15" />
            <stop offset="72%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#78350F" />
          </radialGradient>
        )}
        {color === 'ametista' && (
          <radialGradient id={`${uid}-g`} cx="35%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="30%" stopColor="#A855F7" />
            <stop offset="72%" stopColor="#7E22CE" />
            <stop offset="100%" stopColor="#2E1065" />
          </radialGradient>
        )}
        {color === 'perola' && (
          <radialGradient id={`${uid}-g`} cx="35%" cy="24%" r="78%">
            <stop offset="0%" stopColor="#FFEDD5" />
            <stop offset="26%" stopColor="#FB923C" />
            <stop offset="68%" stopColor="#EA580C" />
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
            fill="rgba(253, 224, 71, 0.28)"
            stroke={`url(#${uid}-gold)`}
            strokeWidth="3.4"
          />
          <circle
            cx="32"
            cy="32"
            r="25"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeDasharray="3.5 3.5"
          />
        </g>
      )}

      {/* 1. Rubi — Plump Glossy Toy Heart Crystal (Coração!) */}
      {color === 'rubi' && (
        <g>
          <path
            d="M32 56 C32 56 7 40 7 22.5 C7 13.5 14 7.5 22 7.5 C26.8 7.5 30.3 10.2 32 13.8 C33.7 10.2 37.2 7.5 42 7.5 C50 7.5 57 13.5 57 22.5 C57 40 32 56 32 56 Z"
            fill={`url(#${uid}-g)`}
            stroke="#500724"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Faceted inner heart gleam */}
          <path
            d="M32 47 C32 47 14 35.5 14 23 C14 17.5 18 14 22.5 14 C26.5 14 30 16.5 32 20.5 C34 16.5 37.5 14 41.5 14 C46 14 50 17.5 50 23 C50 35.5 32 47 32 47 Z"
            fill="#FFFFFF"
            fillOpacity="0.16"
            stroke="#FECDD3"
            strokeOpacity="0.72"
            strokeWidth="1.3"
          />
          {/* Candy specular highlight */}
          <ellipse
            cx="21"
            cy="19"
            rx="6.2"
            ry="3.6"
            transform="rotate(-32 21 19)"
            fill="#FFFFFF"
            fillOpacity="0.78"
          />
          <circle cx="17" cy="26" r="2.2" fill="#FFFFFF" fillOpacity="0.65" />
          {/* Cute dark shade on bottom-right curve */}
          <path
            d="M52 29 Q47 42 32 53 Q41 44 47 34 Z"
            fill="#4C0519"
            fillOpacity="0.28"
          />
          <GlitterDust
            seed={glitterSeed}
            tint="#FBCFE8"
            animated={animateDust}
            points={[
              [43, 21, 1.8],
              [26, 36, 1.5],
              [39, 34, 1.3],
            ]}
          />
          <StarGlint cx={44} cy={17} size={5.8} delay={baseDelay} animated={animatePrimaryGlint} />
          <StarGlint cx={21} cy={32} size={3.6} delay={secondDelay} color="#FFE4E6" animated={animateSecondaryGlint} />
        </g>
      )}

      {/* 2. Esmeralda — Chubby Cover-Art Diamond Crystal (Diamante Verde!) */}
      {color === 'esmeralda' && (
        <g>
          <polygon
            points="17,10 47,10 58,24 32,57 6,24"
            fill={`url(#${uid}-g)`}
            stroke="#022C22"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Glossy crown table */}
          <polygon points="21,13 43,13 48,23 16,23" fill="#FFFFFF" fillOpacity="0.34" />
          {/* Center light ridge */}
          <polygon points="16,23 32,57 48,23" fill="#FFFFFF" fillOpacity="0.14" />
          {/* Left bright facet */}
          <polygon points="6,24 16,23 32,57" fill="#BBF7D0" fillOpacity="0.25" />
          {/* Right deep facet */}
          <polygon points="48,23 58,24 32,57" fill="#022C22" fillOpacity="0.3" />
          {/* Crisp crystal facet lines */}
          <path
            d="M6 24 L58 24 M17 10 L16 23 L32 57 M47 10 L48 23 L32 57 M26 10 L26 23 M38 10 L38 23"
            fill="none"
            stroke="#D1FAE5"
            strokeOpacity="0.58"
            strokeWidth="1.2"
          />
          <ellipse cx="22" cy="17" rx="5.5" ry="2.6" transform="rotate(-14 22 17)" fill="#FFFFFF" fillOpacity="0.72" />
          <GlitterDust
            seed={glitterSeed}
            tint="#BBF7D0"
            animated={animateDust}
            points={[
              [42, 31, 1.8],
              [22, 33, 1.5],
              [33, 44, 1.4],
            ]}
          />
          <StarGlint cx={19} cy={16} size={6} delay={baseDelay} animated={animatePrimaryGlint} />
          <StarGlint cx={46} cy={27} size={4} delay={secondDelay} color="#DCFCE7" animated={animateSecondaryGlint} />
        </g>
      )}

      {/* 3. Safira — Plump Candy Teardrop Crystal (Gotinha Azul!) */}
      {color === 'safira' && (
        <g>
          <path
            d="M32 5 C32 5 55 26 55 40 C55 52.5 44.8 59 32 59 C19.2 59 9 52.5 9 40 C9 26 32 5 32 5 Z"
            fill={`url(#${uid}-g)`}
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Inner glossy cushion droplet */}
          <path
            d="M32 13 C32 13 46.5 29 46.5 39.5 C46.5 47.8 40 52 32 52 C24 52 17.5 47.8 17.5 39.5 C17.5 29 32 13 32 13 Z"
            fill="#FFFFFF"
            fillOpacity="0.16"
            stroke="#BAE6FD"
            strokeOpacity="0.72"
            strokeWidth="1.3"
          />
          {/* Glossy curved reflection */}
          <path
            d="M27 18 C20 27 17 34 18 41 C20 40 23 36 25 32 Z"
            fill="#FFFFFF"
            fillOpacity="0.78"
          />
          <circle cx="21" cy="44" r="2.3" fill="#FFFFFF" fillOpacity="0.6" />
          <path
            d="M19 48 Q32 58 47 46 Q38 55 32 55 Q25 55 19 48 Z"
            fill="#0F172A"
            fillOpacity="0.32"
          />
          <GlitterDust
            seed={glitterSeed}
            tint="#BAE6FD"
            animated={animateDust}
            points={[
              [42, 34, 1.8],
              [33, 25, 1.4],
              [35, 45, 1.5],
            ]}
          />
          <StarGlint cx={40} cy={27} size={5.8} delay={baseDelay} animated={animatePrimaryGlint} />
          <StarGlint cx={25} cy={38} size={3.6} delay={secondDelay} color="#E0F2FE" animated={animateSecondaryGlint} />
        </g>
      )}

      {/* 4. Topázio — Chubby Rounded 5-Point Star Crystal (Estrela Dourada!) */}
      {color === 'topazio' && (
        <g>
          <path
            d="M32 5 L39.5 21.5 L57.5 23.5 L44.2 35.8 L48 53.5 L32 44.5 L16 53.5 L19.8 35.8 L6.5 23.5 L24.5 21.5 Z"
            fill={`url(#${uid}-g)`}
            stroke="#713F12"
            strokeWidth="3.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {/* Inner glowing star facet */}
          <path
            d="M32 14 L37.2 25.5 L49.5 26.8 L40.4 35.2 L43 47.2 L32 41 L21 47.2 L23.6 35.2 L14.5 26.8 L26.8 25.5 Z"
            fill="#FFFFFF"
            fillOpacity="0.22"
            stroke="#FEF9C3"
            strokeOpacity="0.82"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <polygon points="32,14 26.8,25.5 14.5,26.8 32,32" fill="#FFFFFF" fillOpacity="0.54" />
          <ellipse cx="26" cy="24" rx="4.2" ry="2.2" transform="rotate(-24 26 24)" fill="#FFFFFF" fillOpacity="0.8" />
          <GlitterDust
            seed={glitterSeed}
            tint="#FEF9C3"
            animated={animateDust}
            points={[
              [42, 31, 1.8],
              [22, 41, 1.5],
              [39, 43, 1.3],
            ]}
          />
          <StarGlint cx={32} cy={14} size={6} delay={baseDelay} animated={animatePrimaryGlint} />
          <StarGlint cx={47} cy={26} size={3.6} delay={secondDelay} color="#FEF9C3" animated={animateSecondaryGlint} />
        </g>
      )}

      {/* 5. Ametista — Cute Plump Candy Flower Crystal (Florzinha Roxa!) */}
      {color === 'ametista' && (
        <g>
          {/* 5 plump rounded crystal petals */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="11.2"
              ry="13"
              transform={`rotate(${deg} 32 32)`}
              fill={`url(#${uid}-g)`}
              stroke="#2E1065"
              strokeWidth="2.6"
            />
          ))}
          {/* Re-fill plump inner body smoothly so outline wraps outer petals */}
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={`in-${deg}`}
              cx="32"
              cy="18"
              rx="9.4"
              ry="11"
              transform={`rotate(${deg} 32 32)`}
              fill={`url(#${uid}-g)`}
            />
          ))}
          {/* Glowing faceted lavender center jewel */}
          <circle
            cx="32"
            cy="32"
            r="11.5"
            fill="#F5D0FE"
            stroke="#581C87"
            strokeWidth="2.1"
          />
          <circle cx="32" cy="32" r="7.5" fill="#FFFFFF" fillOpacity="0.65" />
          <ellipse cx="29" cy="28.5" rx="3.8" ry="2.2" transform="rotate(-24 29 28.5)" fill="#FFFFFF" />
          <GlitterDust
            seed={glitterSeed}
            tint="#F5D0FE"
            animated={animateDust}
            points={[
              [21, 16, 1.7],
              [48, 28, 1.6],
              [25, 48, 1.5],
            ]}
          />
          <StarGlint cx={22} cy={19} size={5.6} delay={baseDelay} animated={animatePrimaryGlint} />
          <StarGlint cx={43} cy={43} size={3.8} delay={secondDelay} color="#F5D0FE" animated={animateSecondaryGlint} />
        </g>
      )}

      {/* 6. Laranja (key: perola) — Juicy Shaded Citrus Candy Orb (Bolinha Brilhante!) */}
      {color === 'perola' && (
        <g>
          <circle
            cx="32"
            cy="32"
            r="24"
            fill={`url(#${uid}-g)`}
            stroke="#5A1E05"
            strokeWidth="2.9"
          />
          {/* Inner glossy candy cushion + playful citrus star sparkle facet */}
          <circle
            cx="32"
            cy="32"
            r="17.5"
            fill="#FFFFFF"
            fillOpacity="0.14"
            stroke="#FED7AA"
            strokeOpacity="0.7"
            strokeWidth="1.3"
          />
          {/* Playful white cute candy swirl gleam */}
          <path
            d="M22 25 C22 18 32 16 36 21"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M17 45 Q32 58 49 43 Q39 54 32 54 Q24 54 17 45 Z" fill="#431407" fillOpacity="0.34" />
          <ellipse
            cx="22.5"
            cy="19.5"
            rx="8.2"
            ry="4.8"
            transform="rotate(-32 22.5 19.5)"
            fill="#FFFFFF"
            fillOpacity="0.78"
          />
          <circle cx="17" cy="27" r="2.2" fill="#FFFFFF" fillOpacity="0.6" />
          <GlitterDust
            seed={glitterSeed}
            tint="#FFEDD5"
            animated={animateDust}
            points={[
              [42, 41, 1.9],
              [44, 24, 1.5],
              [26, 44, 1.5],
            ]}
          />
          <StarGlint cx={43} cy={19} size={5.8} delay={baseDelay} animated={animatePrimaryGlint} />
          <StarGlint cx={24} cy={38} size={3.6} delay={secondDelay} color="#FFEDD5" animated={animateSecondaryGlint} />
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
            strokeWidth="2"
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
          <line x1="20" y1="32" x2="44" y2="32" stroke="#FFFFFF" strokeWidth="1.9" strokeDasharray="3.5 3" />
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
            strokeWidth="2"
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
          <line x1="32" y1="20" x2="32" y2="44" stroke="#FFFFFF" strokeWidth="1.9" strokeDasharray="3.5 3" />
        </g>
      )}

      {/* Special overlay: Bomb core starburst */}
      {special === 'bomb' && (
        <g>
          <polygon
            points="32,18 35.8,28.2 46,32 35.8,35.8 32,46 28.2,35.8 18,32 28.2,28.2"
            fill="#FFFFFF"
            stroke="#78350F"
            strokeWidth="1.8"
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
      <defs>
        <linearGradient id="vitral-icon-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="7"
        fill="url(#vitral-icon-bg)"
        stroke="#FFFFFF"
        strokeWidth="2.6"
      />
      <rect
        x="6"
        y="6"
        width="20"
        height="20"
        rx="4"
        fill="none"
        stroke="#0284C7"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />
      <path d="M5 13 L13 5 M5 20 L20 5 M19 27 L27 19" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <polygon points="23,5 24.4,7.6 27,9 24.4,10.4 23,13 21.6,10.4 19,9 21.6,7.6" fill="#FFFFFF" />
    </svg>
  );
}
