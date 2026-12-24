import { memo, useId, useState } from 'react';
import { CharacterId } from '../game/types';
import { WorldBiomeId } from '../game/worlds';

export const CHARACTER_OPTIONS: Array<{
  id: CharacterId;
  name: string;
}> = [
  { id: 'auto', name: 'Por mundo' },
  { id: 'raposa', name: 'Raposinha' },
  { id: 'coala', name: 'Coala' },
  { id: 'coruja', name: 'Coruja' },
  { id: 'panda', name: 'Panda' },
  { id: 'coelho', name: 'Coelhinho' },
  { id: 'gato', name: 'Gatinho' },
  { id: 'pinguim', name: 'Pinguim' },
  { id: 'tartaruga', name: 'Tartaruga' },
  { id: 'gecko', name: 'Lagartinho' },
];

const MASCOT_SPRITE_URLS: Partial<
  Record<Exclude<CharacterId, 'auto'>, { src: string; alt: string }>
> = {
  raposa: {
    src: '/src/assets/images/mascot_raposa_sprite.png',
    alt: 'Raposinha com cristal verde',
  },
  coala: {
    src: '/src/assets/images/mascot_coala_sprite.png',
    alt: 'Coala com cristal azul',
  },
  coruja: {
    src: '/src/assets/images/mascot_coruja_sprite.png',
    alt: 'Coruja roxa com cristal amarelo',
  },
  panda: {
    src: '/src/assets/images/mascot_panda_sprite.png',
    alt: 'Panda com cristal vermelho',
  },
  coelho: {
    src: '/src/assets/images/mascot_coelho_sprite.png',
    alt: 'Coelhinho com cristal rosa de coração',
  },
};

/**
 * Faceted glowing diamond crystal held by each baby mascot — inspired directly
 * by the Cristal Boom cover art (green, blue, yellow, pink, ruby, amethyst).
 */
function HeldCrystal({
  uid,
  cx,
  cy,
  scale = 1,
  top,
  mid,
  bot,
  stroke,
  sparkle = true,
}: {
  uid: string;
  cx: number;
  cy: number;
  scale?: number;
  top: string;
  mid: string;
  bot: string;
  stroke: string;
  sparkle?: boolean;
}) {
  const gradId = `${uid}-hgem`;
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="52%" stopColor={mid} />
          <stop offset="100%" stopColor={bot} />
        </linearGradient>
      </defs>
      {/* Soft luminous halo */}
      <circle cx="0" cy="0" r="17" fill={mid} fillOpacity="0.28" />
      {/* Crown & pavilion silhouette */}
      <polygon
        points="-10,-12 10,-12 17,-3 0,15 -17,-3"
        fill={`url(#${gradId})`}
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Glossy crown table facet */}
      <polygon points="-7,-11 7,-11 10,-3 -10,-3" fill="#FFFFFF" fillOpacity="0.52" />
      {/* Left light facet */}
      <polygon points="-17,-3 -10,-3 0,15" fill="#FFFFFF" fillOpacity="0.24" />
      {/* Right deeper facet */}
      <polygon points="10,-3 17,-3 0,15" fill="#000000" fillOpacity="0.18" />
      {/* Center bright ridge */}
      <polygon points="-10,-3 10,-3 0,15" fill="#FFFFFF" fillOpacity="0.12" />
      <line x1="-17" y1="-3" x2="17" y2="-3" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" />
      <line x1="-10" y1="-3" x2="0" y2="15" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="0.9" />
      <line x1="10" y1="-3" x2="0" y2="15" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="0.9" />
      {/* Crisp star glint */}
      {sparkle && (
        <path
          d="M-8,-10 L-7,-7 L-4,-6 L-7,-5 L-8,-2 L-9,-5 L-12,-6 L-9,-7 Z"
          fill="#FFFFFF"
        />
      )}
    </g>
  );
}

/**
 * Shared joyful open smiling baby mouth with pink tongue.
 */
function HappyMouth({
  cx,
  cy,
  ink,
  width = 12,
  height = 8.5,
}: {
  cx: number;
  cy: number;
  ink: string;
  width?: number;
  height?: number;
}) {
  const hw = width / 2;
  return (
    <g>
      <path
        d={`M ${cx - hw} ${cy} Q ${cx} ${cy + height * 1.45} ${cx + hw} ${cy} Q ${cx} ${cy + height * 0.25} ${cx - hw} ${cy} Z`}
        fill="#581C2E"
        stroke={ink}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <ellipse cx={cx} cy={cy + height * 0.68} rx={hw * 0.56} ry={height * 0.34} fill="#FB7185" />
    </g>
  );
}

/**
 * Shared glossy storybook eye pair with rich iris gradient, double catchlights,
 * lower bounce light, soft upper lash arc, and optional gentle blink.
 */
function GlossyEyes({
  uid,
  lx,
  rx,
  y,
  radius = 9,
  irisTop,
  irisBot,
  ink,
  animated,
  lash = true,
}: {
  uid: string;
  lx: number;
  rx: number;
  y: number;
  radius?: number;
  irisTop: string;
  irisBot: string;
  ink: string;
  animated: boolean;
  lash?: boolean;
}) {
  const irisId = `${uid}-iris`;
  const blinkCls = animated ? 'anim-char-blink' : '';

  const renderEye = (cx: number, side: -1 | 1) => (
    <g className={blinkCls}>
      <ellipse
        cx={cx}
        cy={y}
        rx={radius}
        ry={radius * 1.1}
        fill="#FFFFFF"
        stroke={ink}
        strokeWidth="2.1"
      />
      <ellipse
        cx={cx + side * -0.4}
        cy={y + 0.7}
        rx={radius * 0.78}
        ry={radius * 0.86}
        fill={`url(#${irisId})`}
      />
      <ellipse
        cx={cx + side * -0.4}
        cy={y + 1.0}
        rx={radius * 0.5}
        ry={radius * 0.57}
        fill="#160B1E"
      />
      <ellipse
        cx={cx - side * 0.2}
        cy={y + radius * 0.5}
        rx={radius * 0.38}
        ry={radius * 0.18}
        fill="#FFFFFF"
        fillOpacity="0.52"
      />
      {/* Big kawaii top-left catchlight */}
      <circle cx={cx - radius * 0.34} cy={y - radius * 0.36} r={radius * 0.33} fill="#FFFFFF" />
      <circle cx={cx + radius * 0.32} cy={y + radius * 0.18} r={radius * 0.16} fill="#FFFFFF" fillOpacity="0.95" />
      <circle cx={cx + radius * 0.14} cy={y - radius * 0.5} r={radius * 0.1} fill="#FFFFFF" fillOpacity="0.88" />
      {lash && (
        <path
          d={`M ${cx - radius * 0.96} ${y - radius * 0.36} Q ${cx} ${y - radius * 1.28} ${cx + radius * 0.98} ${y - radius * 0.3}`}
          fill="none"
          stroke={ink}
          strokeWidth="2.7"
          strokeLinecap="round"
        />
      )}
    </g>
  );

  return (
    <g>
      <defs>
        <linearGradient id={irisId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={irisTop} />
          <stop offset="100%" stopColor={irisBot} />
        </linearGradient>
      </defs>
      {renderEye(lx, -1)}
      {renderEye(rx, 1)}
    </g>
  );
}

/**
 * High-definition, joyful chibi animal mascots inspired directly by the
 * Cristal Boom opening cover artwork: each holds a glowing faceted crystal!
 */
export const WorldCharacter = memo(function WorldCharacter({
  character,
  className = 'h-16 w-16',
  animated = true,
}: {
  character: Exclude<CharacterId, 'auto'>;
  className?: string;
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const animCls = animated ? 'anim-world-bob' : '';
  const tailCls = animated ? 'anim-char-tail' : '';
  const baseCls = `${className} ${animCls} drop-shadow-[0_10px_16px_rgba(0,0,0,0.34)] overflow-visible`;

  const sprite = MASCOT_SPRITE_URLS[character];
  if (sprite && failedSrc !== sprite.src) {
    return (
      <img
        src={sprite.src}
        alt={sprite.alt}
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(sprite.src)}
        className={`${className} ${animCls} max-w-none object-contain drop-shadow-[0_8px_14px_rgba(15,23,62,0.42)] select-none`}
      />
    );
  }

  if (character === 'raposa') {
    // Cover-art Raposinha: joyful orange fox with fluffy spiky cream cheeks & bright GREEN gem
    const ink = '#5A220B';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fur`} cx="40%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="22%" stopColor="#FB923C" />
            <stop offset="68%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
          <radialGradient id={`${uid}-body`} cx="45%" cy="28%" r="78%">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="65%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </radialGradient>
          <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFEDD5" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#000000" fillOpacity="0.2" />

        {/* Big bushy orange tail with fluffy white tip */}
        <g className={tailCls}>
          <path
            d="M72 88 C99 90, 114 66, 102 42 C90 46, 82 58, 80 70 C77 67, 72 72, 68 80 Z"
            fill={`url(#${uid}-body)`}
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M102 42 C108 52, 106 65, 93 71 C88 63, 89 52, 102 42 Z"
            fill={`url(#${uid}-cream)`}
          />
          <path
            d="M91 66 L94 61 L99 63 L103 57"
            fill="none"
            stroke="#FED7AA"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Little dark paws/feet */}
        <ellipse cx="46" cy="103" rx="9.5" ry="6" fill="#7C2D12" stroke={ink} strokeWidth="2.2" />
        <ellipse cx="74" cy="103" rx="9.5" ry="6" fill="#7C2D12" stroke={ink} strokeWidth="2.2" />

        {/* Plump sitting body */}
        <path
          d="M36 86 C35 67, 45 59, 60 59 C75 59, 85 67, 84 86 C83 102, 74 106, 60 106 C46 106, 37 102, 36 86 Z"
          fill={`url(#${uid}-body)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        <ellipse cx="60" cy="88" rx="15" ry="15" fill={`url(#${uid}-cream)`} />

        {/* Tall expressive fox ears */}
        <path d="M34 42 L23 11 Q41 15 51 31 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M34 36 L28 18 Q39 21 45 32 Z" fill="#FFF7ED" />
        <path d="M33 34 L31 23 Q37 25 40 31 Z" fill="#FDA4AF" fillOpacity="0.65" />

        <path d="M86 42 L97 11 Q79 15 69 31 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M86 36 L92 18 Q81 21 75 32 Z" fill="#FFF7ED" />
        <path d="M87 34 L89 23 Q83 25 80 31 Z" fill="#FDA4AF" fillOpacity="0.65" />

        {/* Fluffy rounded head */}
        <path
          d="M25 48 C25 29, 41 21, 60 21 C79 21, 95 29, 95 48 C95 63, 79 71, 60 71 C41 71, 25 63, 25 48 Z"
          fill={`url(#${uid}-fur)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        {/* Fluffy forehead fur tuft */}
        <path
          d="M52 24 Q56 14 61 21 Q65 14 68 24"
          fill="#FDBA74"
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Iconic puffy cream cheeks with fur spikes */}
        <path
          d="M25 47 L18 50 L25 55 L20 60 Q36 74 60 71 Q84 74 100 60 L95 55 L102 50 L95 47 Q82 58 60 53 Q38 58 25 47 Z"
          fill={`url(#${uid}-cream)`}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Glossy crown highlight */}
        <ellipse cx="48" cy="29" rx="11" ry="4" fill="#FFFFFF" fillOpacity="0.34" transform="rotate(-12 48 29)" />

        {/* Rosy plush cheeks */}
        <ellipse cx="36" cy="56" rx="8.5" ry="5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="84" cy="56" rx="8.5" ry="5" fill={`url(#${uid}-blush)`} />

        {/* Big warm sparkling chestnut eyes */}
        <GlossyEyes uid={uid} lx={45.5} rx={74.5} y={46} radius={8.6} irisTop="#D97706" irisBot="#451A03" ink={ink} animated={animated} />

        {/* Happy little eyebrows */}
        <path d="M40 34.5 Q46 31.5 52 34.5" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M68 34.5 Q74 31.5 80 34.5" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />

        {/* Shiny dark button nose & joyful open smile */}
        <path d="M55 53.5 Q60 51 65 53.5 Q63 59 60 59 Q57 59 55 53.5 Z" fill="#2E1105" />
        <ellipse cx="58.5" cy="54" rx="2.1" ry="1.1" fill="#FFFFFF" fillOpacity="0.78" />
        <HappyMouth cx={60} cy={60} ink={ink} width={13} height={8.5} />

        {/* Glowing EMERALD GREEN crystal held proudly in both paws */}
        <HeldCrystal
          uid={uid}
          cx={60}
          cy={88}
          scale={1.06}
          top="#BBF7D0"
          mid="#22C55E"
          bot="#15803D"
          stroke="#14532D"
        />
        <ellipse cx="42" cy="87" rx="7.5" ry="7" transform="rotate(14 42 87)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="78" cy="87" rx="7.5" ry="7" transform="rotate(-14 78 87)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
      </svg>
    );
  }

  if (character === 'coala') {
    // Cover-art Coala: fluffy dove-grey baby koala with rosy cheeks & bright BLUE gem
    const ink = '#374151';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fur`} cx="38%" cy="26%" r="76%">
            <stop offset="0%" stopColor="#E5E7EB" />
            <stop offset="56%" stopColor="#B4BAC8" />
            <stop offset="100%" stopColor="#6B7280" />
          </radialGradient>
          <radialGradient id={`${uid}-body`} cx="45%" cy="30%" r="76%">
            <stop offset="0%" stopColor="#D1D5DB" />
            <stop offset="68%" stopColor="#9CA3AF" />
            <stop offset="100%" stopColor="#64748B" />
          </radialGradient>
          <linearGradient id={`${uid}-white`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E5E7EB" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#000000" fillOpacity="0.2" />

        {/* Big fuzzy round koala ears with white fluffy inner tufts */}
        <g className={tailCls}>
          <circle cx="24" cy="36" r="18" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
          <circle cx="25" cy="37" r="11" fill={`url(#${uid}-white)`} />
          <path d="M18 33 L21 30 L24 35 L28 31 L30 37" fill="none" stroke="#CBD5E1" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <circle cx="96" cy="36" r="18" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
        <circle cx="95" cy="37" r="11" fill={`url(#${uid}-white)`} />
        <path d="M90 37 L92 31 L96 35 L99 30 L102 33" fill="none" stroke="#CBD5E1" strokeWidth="1.6" strokeLinecap="round" />

        {/* Cute plump sitting feet */}
        <ellipse cx="45" cy="103" rx="10.5" ry="6.5" fill={`url(#${uid}-body)`} stroke={ink} strokeWidth="2.2" />
        <circle cx="45" cy="103.5" r="3.2" fill="#FDA4AF" fillOpacity="0.65" />
        <ellipse cx="75" cy="103" rx="10.5" ry="6.5" fill={`url(#${uid}-body)`} stroke={ink} strokeWidth="2.2" />
        <circle cx="75" cy="103.5" r="3.2" fill="#FDA4AF" fillOpacity="0.65" />

        {/* Plump round plush body */}
        <ellipse cx="60" cy="85" rx="25" ry="22" fill={`url(#${uid}-body)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="60" cy="88" rx="16" ry="15" fill={`url(#${uid}-white)`} />

        {/* Adorable wide fluffy head */}
        <ellipse cx="60" cy="49" rx="33" ry="26" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="49" cy="30" rx="12" ry="4.5" fill="#FFFFFF" fillOpacity="0.52" transform="rotate(-8 49 30)" />
        {/* Tiny fluffy top tuft */}
        <path d="M55 24 Q60 15 65 24" fill="#D1D5DB" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Rosy cheeks */}
        <ellipse cx="36" cy="56" rx="8.5" ry="4.8" fill={`url(#${uid}-blush)`} />
        <ellipse cx="84" cy="56" rx="8.5" ry="4.8" fill={`url(#${uid}-blush)`} />

        {/* Big glossy dark-brown koala eyes */}
        <GlossyEyes uid={uid} lx={44} rx={76} y={48} radius={8.2} irisTop="#6B4F3B" irisBot="#1F130D" ink="#1F2937" animated={animated} lash={false} />

        {/* Iconic big dark glossy oval koala nose */}
        <ellipse cx="60" cy="54.5" rx="7.2" ry="8.4" fill="#1F2937" stroke="#0F172A" strokeWidth="1.6" />
        <ellipse cx="57.6" cy="50.5" rx="2.6" ry="1.8" fill="#FFFFFF" fillOpacity="0.65" transform="rotate(-18 57.6 50.5)" />

        {/* Joyful open baby smile */}
        <HappyMouth cx={60} cy={63.5} ink="#1F2937" width={13} height={7.8} />

        {/* Glowing SKY-BLUE crystal held lovingly in front */}
        <HeldCrystal
          uid={uid}
          cx={60}
          cy={88}
          scale={1.06}
          top="#E0F2FE"
          mid="#38BDF8"
          bot="#0369A1"
          stroke="#0C4A6E"
        />
        <ellipse cx="42" cy="87" rx="7.5" ry="7" transform="rotate(14 42 87)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="78" cy="87" rx="7.5" ry="7" transform="rotate(-14 78 87)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
      </svg>
    );
  }

  if (character === 'coruja') {
    // Cover-art Coruja: fluffy lavender-purple baby owl with warm peach mask & bright YELLOW gem
    const ink = '#4C1D95';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-plum`} cx="38%" cy="24%" r="76%">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="48%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#6D28D9" />
          </radialGradient>
          <linearGradient id={`${uid}-mask`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7ED" />
            <stop offset="100%" stopColor="#FBCFE8" />
          </linearGradient>
          <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="28" ry="5.5" fill="#000000" fillOpacity="0.2" />

        {/* Cute golden-orange little toes */}
        <g fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="1.8">
          <ellipse cx="44" cy="103" rx="4.2" ry="5.5" />
          <ellipse cx="50" cy="103.5" rx="4.2" ry="5.5" />
          <ellipse cx="70" cy="103.5" rx="4.2" ry="5.5" />
          <ellipse cx="76" cy="103" rx="4.2" ry="5.5" />
        </g>

        {/* Fluffy sweeping feathery ear tufts matching the cover owl */}
        <path
          d="M36 38 L19 13 Q38 18 52 31 Z"
          fill={`url(#${uid}-plum)`}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M31 31 L25 19 Q36 22 44 30 Z" fill="#F9A8D4" fillOpacity="0.58" />

        <path
          d="M84 38 L101 13 Q82 18 68 31 Z"
          fill={`url(#${uid}-plum)`}
          stroke={ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M89 31 L95 19 Q84 22 76 30 Z" fill="#F9A8D4" fillOpacity="0.58" />

        {/* Fluffy rounded plum body */}
        <ellipse cx="60" cy="64" rx="33" ry="38" fill={`url(#${uid}-plum)`} stroke={ink} strokeWidth="2.5" />

        {/* Soft cream belly with delicate feather scallops */}
        <ellipse cx="60" cy="81" rx="20" ry="18" fill={`url(#${uid}-mask)`} />
        <path
          d="M47 75 Q52 79 57 75 M63 75 Q68 79 73 75"
          fill="none"
          stroke="#C4B5FD"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Iconic warm cream-pink heart face mask */}
        <path
          d="M60 36 C50 23, 30 30, 32 49 C34 62, 47 68, 60 66 C73 68, 86 62, 88 49 C90 30, 70 23, 60 36 Z"
          fill={`url(#${uid}-mask)`}
        />

        {/* Glossy purple brow highlight */}
        <ellipse cx="60" cy="29" rx="14" ry="3.8" fill="#FFFFFF" fillOpacity="0.35" />

        {/* Rosy blush cheeks */}
        <ellipse cx="37" cy="56" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="83" cy="56" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />

        {/* Huge sparkling violet-purple eyes */}
        <GlossyEyes uid={uid} lx={45} rx={75} y={47} radius={10} irisTop="#C084FC" irisBot="#3B0764" ink={ink} animated={animated} />

        {/* Cute happy open golden-orange beak */}
        <path d="M54 53.5 Q60 50 66 53.5 L60 63.5 Z" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M56.5 56 Q60 60 63.5 56" fill="#9A3412" />

        {/* Glowing GOLDEN-YELLOW diamond crystal hugged by both wings */}
        <HeldCrystal
          uid={uid}
          cx={60}
          cy={86}
          scale={1.08}
          top="#FEF9C3"
          mid="#FACC15"
          bot="#D97706"
          stroke="#92400E"
        />
        <g className={tailCls}>
          <ellipse cx="36" cy="83" rx="11" ry="16" transform="rotate(-38 36 83)" fill={`url(#${uid}-wing)`} stroke={ink} strokeWidth="2.3" />
        </g>
        <ellipse cx="84" cy="83" rx="11" ry="16" transform="rotate(38 84 83)" fill={`url(#${uid}-wing)`} stroke={ink} strokeWidth="2.3" />
      </svg>
    );
  }

  if (character === 'panda') {
    const ink = '#1F2937';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-white`} cx="40%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </radialGradient>
          <radialGradient id={`${uid}-dark`} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#4B5563" />
            <stop offset="55%" stopColor="#1F2937" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="29" ry="5.5" fill="#000000" fillOpacity="0.18" />

        <circle cx="32" cy="27" r="13" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.3" />
        <circle cx="33" cy="28" r="6" fill="#475569" />
        <circle cx="88" cy="27" r="13" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.3" />
        <circle cx="87" cy="28" r="6" fill="#475569" />

        <ellipse cx="45" cy="103" rx="10.5" ry="6.5" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.2" />
        <circle cx="45" cy="103.5" r="3" fill="#FDA4AF" fillOpacity="0.72" />
        <ellipse cx="75" cy="103" rx="10.5" ry="6.5" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.2" />
        <circle cx="75" cy="103.5" r="3" fill="#FDA4AF" fillOpacity="0.72" />

        <ellipse cx="60" cy="84" rx="25" ry="22" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.4" />
        <ellipse cx="60" cy="88" rx="16.5" ry="15" fill={`url(#${uid}-white)`} />

        <ellipse cx="60" cy="48" rx="31" ry="25" fill={`url(#${uid}-white)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="50" cy="30" rx="12" ry="4.5" fill="#FFFFFF" fillOpacity="0.88" />

        <ellipse cx="43.5" cy="48" rx="11.8" ry="10.2" transform="rotate(-14 43.5 48)" fill={`url(#${uid}-dark)`} />
        <ellipse cx="76.5" cy="48" rx="11.8" ry="10.2" transform="rotate(14 76.5 48)" fill={`url(#${uid}-dark)`} />

        <GlossyEyes uid={uid} lx={45} rx={75} y={48} radius={7.4} irisTop="#60A5FA" irisBot="#1E3A8A" ink="#0F172A" animated={animated} lash={false} />

        <ellipse cx="35" cy="58" rx="7.6" ry="4.6" fill={`url(#${uid}-blush)`} />
        <ellipse cx="85" cy="58" rx="7.6" ry="4.6" fill={`url(#${uid}-blush)`} />

        <ellipse cx="60" cy="55.5" rx="5.6" ry="4.1" fill="#1F2937" />
        <ellipse cx="58.2" cy="54.2" rx="2" ry="1" fill="#FFFFFF" fillOpacity="0.75" />
        <HappyMouth cx={60} cy={62} ink={ink} width={12} height={7.4} />

        <HeldCrystal
          uid={uid}
          cx={60}
          cy={88}
          scale={1.04}
          top="#FECDD3"
          mid="#F43F5E"
          bot="#BE123C"
          stroke="#881337"
        />
        <ellipse cx="42" cy="87" rx="8" ry="7.2" transform="rotate(16 42 87)" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.1" />
        <ellipse cx="78" cy="87" rx="8" ry="7.2" transform="rotate(-16 78 87)" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.1" />
      </svg>
    );
  }

  if (character === 'coelho') {
    const ink = '#831843';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fur`} cx="40%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="68%" stopColor="#FFF1F2" />
            <stop offset="100%" stopColor="#FECDD3" />
          </radialGradient>
          <linearGradient id={`${uid}-ear`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="26" ry="5.5" fill="#000000" fillOpacity="0.16" />
        <circle cx="84" cy="92" r="9" fill="#FFFFFF" stroke={ink} strokeWidth="2" />

        <g className={tailCls}>
          <ellipse cx="42" cy="23" rx="9.8" ry="22" transform="rotate(-11 42 23)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.3" />
          <ellipse cx="42.5" cy="24" rx="5" ry="15" transform="rotate(-11 42.5 24)" fill={`url(#${uid}-ear)`} />
        </g>
        <ellipse cx="78" cy="23" rx="9.8" ry="22" transform="rotate(11 78 23)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.3" />
        <ellipse cx="77.5" cy="24" rx="5" ry="15" transform="rotate(11 77.5 24)" fill={`url(#${uid}-ear)`} />

        <ellipse cx="47" cy="103" rx="9.5" ry="5.8" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="73" cy="103" rx="9.5" ry="5.8" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />

        <path
          d="M38 87 C37 70, 46 62, 60 62 C74 62, 83 70, 82 87 C81 101, 73 105, 60 105 C47 105, 39 101, 38 87 Z"
          fill={`url(#${uid}-fur)`}
          stroke={ink}
          strokeWidth="2.3"
        />

        <ellipse cx="60" cy="50" rx="28.5" ry="23.5" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="49" cy="33" rx="10" ry="3.8" fill="#FFFFFF" fillOpacity="0.92" />

        <g transform="translate(74, 30) rotate(12)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-6"
              rx="4.2"
              ry="5.8"
              transform={`rotate(${deg})`}
              fill="#FB7185"
              stroke={ink}
              strokeWidth="1.2"
            />
          ))}
          <circle cx="0" cy="0" r="3.4" fill="#FEF08A" />
        </g>

        <ellipse cx="37" cy="58" rx="7.6" ry="4.6" fill={`url(#${uid}-blush)`} />
        <ellipse cx="83" cy="58" rx="7.6" ry="4.6" fill={`url(#${uid}-blush)`} />

        <GlossyEyes uid={uid} lx={46.5} rx={73.5} y={49.5} radius={8.4} irisTop="#F472B6" irisBot="#701A75" ink={ink} animated={animated} />

        <path d="M56.5 56 Q60 54 63.5 56 L60 60 Z" fill="#FB7185" stroke={ink} strokeWidth="1.1" strokeLinejoin="round" />
        <HappyMouth cx={60} cy={62.2} ink={ink} width={11.5} height={7.2} />

        <HeldCrystal
          uid={uid}
          cx={60}
          cy={88}
          scale={1.04}
          top="#FCE7F3"
          mid="#F472B6"
          bot="#DB2777"
          stroke="#831843"
        />
        <ellipse cx="42" cy="87" rx="7.5" ry="7" transform="rotate(14 42 87)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="78" cy="87" rx="7.5" ry="7" transform="rotate(-14 78 87)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
      </svg>
    );
  }

  if (character === 'gato') {
    const ink = '#2E1065';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fur`} cx="38%" cy="26%" r="74%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="52%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#5B21B6" />
          </radialGradient>
          <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF5FF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="27" ry="5.5" fill="#000000" fillOpacity="0.2" />

        <g className={tailCls}>
          <path d="M76 89 C103 86, 108 60, 94 49" fill="none" stroke={ink} strokeWidth="12" strokeLinecap="round" />
          <path d="M76 89 C103 86, 108 60, 94 49" fill="none" stroke="#8B5CF6" strokeWidth="7.5" strokeLinecap="round" />
          <circle cx="94" cy="49" r="4.5" fill="#FDE047" />
        </g>

        <ellipse cx="47" cy="103" rx="8.5" ry="5.5" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="73" cy="103" rx="8.5" ry="5.5" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2.1" />

        <path
          d="M38 87 C37 69, 46 61, 60 61 C74 61, 83 69, 82 87 C81 100, 73 105, 60 105 C47 105, 39 100, 38 87 Z"
          fill={`url(#${uid}-fur)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        <ellipse cx="60" cy="88" rx="14" ry="14" fill={`url(#${uid}-cream)`} />

        <path d="M34 44 L25 14 Q42 19 51 32 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M35 39 L30 21 Q41 24 46 33 Z" fill="#F5D0FE" />
        <path d="M86 44 L95 14 Q78 19 69 32 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M85 39 L90 21 Q79 24 74 33 Z" fill="#F5D0FE" />

        <ellipse cx="60" cy="49" rx="28.5" ry="23.5" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="48" cy="32" rx="11" ry="4" fill="#FFFFFF" fillOpacity="0.34" transform="rotate(-10 48 32)" />
        <path d="M56 32 A5 5 0 1 0 65 34 A4 4 0 1 1 56 32 Z" fill="#FEF08A" />

        <path d="M29 53 L20 51 M29 57 L20 58" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
        <path d="M91 53 L100 51 M91 57 L100 58" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="37" cy="57" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="83" cy="57" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />

        <GlossyEyes uid={uid} lx={46} rx={74} y={48} radius={8.6} irisTop="#FDE047" irisBot="#D97706" ink={ink} animated={animated} />

        <polygon points="56.5,56 63.5,56 60,59.5" fill="#F9A8D4" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
        <HappyMouth cx={60} cy={61.8} ink={ink} width={11.5} height={7.2} />

        <HeldCrystal
          uid={uid}
          cx={60}
          cy={88}
          scale={1.04}
          top="#F5D0FE"
          mid="#C084FC"
          bot="#7E22CE"
          stroke="#4C1D95"
        />
        <ellipse cx="42" cy="87" rx="7.5" ry="7" transform="rotate(14 42 87)" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2" />
        <ellipse cx="78" cy="87" rx="7.5" ry="7" transform="rotate(-14 78 87)" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2" />
      </svg>
    );
  }

  if (character === 'pinguim') {
    const ink = '#0F172A';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-coat`} cx="35%" cy="25%" r="78%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="48%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <linearGradient id={`${uid}-belly`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="28" ry="5.5" fill="#000000" fillOpacity="0.18" />

        <ellipse cx="45" cy="103" rx="11" ry="5.8" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="2" />
        <ellipse cx="75" cy="103" rx="11" ry="5.8" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="2" />

        <ellipse cx="60" cy="64" rx="31" ry="38" fill={`url(#${uid}-coat)`} stroke={ink} strokeWidth="2.5" />
        <path
          d="M60 40 C50 28, 34 34, 35 49 C36 58, 35 66, 36 74 C38 92, 48 98, 60 98 C72 98, 82 92, 84 74 C85 66, 84 58, 85 49 C86 34, 70 28, 60 40 Z"
          fill={`url(#${uid}-belly)`}
        />

        <path d="M35 31 C36 13, 84 13, 85 31 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2.2" />
        <rect x="33" y="27" width="54" height="9" rx="4.5" fill="#FEF08A" stroke="#92400E" strokeWidth="2" />
        <circle cx="60" cy="13" r="6.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.8" />

        <ellipse cx="39" cy="54" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="81" cy="54" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />

        <GlossyEyes uid={uid} lx={46.5} rx={73.5} y={46} radius={8.2} irisTop="#38BDF8" irisBot="#1E3A8A" ink={ink} animated={animated} />

        <path d="M51 52 Q60 47.5 69 52 Q65 62 60 62 Q55 62 51 52 Z" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="57.5" cy="52.6" rx="3" ry="1.3" fill="#FFFFFF" fillOpacity="0.65" />

        <HeldCrystal
          uid={uid}
          cx={60}
          cy={86}
          scale={1.06}
          top="#E0F2FE"
          mid="#38BDF8"
          bot="#0284C7"
          stroke="#0C4A6E"
        />
        <g className={tailCls}>
          <ellipse cx="36" cy="82" rx="9" ry="15" transform="rotate(-38 36 82)" fill={`url(#${uid}-coat)`} stroke={ink} strokeWidth="2.3" />
        </g>
        <ellipse cx="84" cy="82" rx="9" ry="15" transform="rotate(38 84 82)" fill={`url(#${uid}-coat)`} stroke={ink} strokeWidth="2.3" />
      </svg>
    );
  }

  if (character === 'gecko') {
    const ink = '#134E4A';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-skin`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#99F6E4" />
            <stop offset="52%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#0D9488" />
          </radialGradient>
          <linearGradient id={`${uid}-belly`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEFCE8" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <linearGradient id={`${uid}-hat`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="110" rx="28" ry="5.5" fill="#000000" fillOpacity="0.18" />

        <g className={tailCls}>
          <path d="M75 91 C99 91, 108 70, 96 58 C88 53, 84 63, 90 66" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M75 91 C99 91, 108 70, 96 58 C88 53, 84 63, 90 66" fill="none" stroke="#2DD4BF" strokeWidth="8.5" strokeLinecap="round" />
          <circle cx="96" cy="59" r="3.5" fill="#FDE047" />
        </g>

        <ellipse cx="46" cy="103" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="74" cy="103" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />

        <path
          d="M39 87 C38 69, 46 60, 60 60 C74 60, 82 69, 81 87 C80 100, 72 105, 60 105 C48 105, 40 100, 39 87 Z"
          fill={`url(#${uid}-skin)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        <ellipse cx="60" cy="88" rx="14" ry="14.5" fill={`url(#${uid}-belly)`} />

        <ellipse cx="60" cy="50" rx="29" ry="23.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.4" />
        <circle cx="38" cy="40" r="3.4" fill="#0D9488" fillOpacity="0.5" />
        <circle cx="82" cy="41" r="2.8" fill="#0D9488" fillOpacity="0.5" />

        <ellipse cx="60" cy="32" rx="34" ry="7.5" fill="#D97706" stroke="#78350F" strokeWidth="2.3" />
        <path d="M38 31 C40 11, 80 11, 82 31 Z" fill={`url(#${uid}-hat)`} stroke="#78350F" strokeWidth="2.3" />
        <rect x="39" y="24" width="42" height="5.8" rx="2" fill="#92400E" />
        <rect x="55" y="23.5" width="10" height="6.8" rx="1.6" fill="#FEF08A" stroke="#78350F" strokeWidth="1.4" />

        <ellipse cx="37" cy="58" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="83" cy="58" rx="7.6" ry="4.5" fill={`url(#${uid}-blush)`} />

        <GlossyEyes uid={uid} lx={45.5} rx={74.5} y={49} radius={9} irisTop="#FACC15" irisBot="#B45309" ink={ink} animated={animated} />
        <HappyMouth cx={60} cy={61} ink={ink} width={14} height={7.8} />

        <HeldCrystal
          uid={uid}
          cx={60}
          cy={88}
          scale={1.04}
          top="#FEF9C3"
          mid="#FB923C"
          bot="#EA580C"
          stroke="#9A3412"
        />
        <ellipse cx="42" cy="87" rx="7" ry="7" transform="rotate(16 42 87)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="78" cy="87" rx="7" ry="7" transform="rotate(-16 78 87)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
      </svg>
    );
  }

  // Tartaruga
  const ink = '#0C4A6E';
  return (
    <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-skin`} cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="52%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </radialGradient>
        <radialGradient id={`${uid}-shell`} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="60%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </radialGradient>
        <linearGradient id={`${uid}-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0F9FF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <radialGradient id={`${uid}-blush`}>
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="60" cy="110" rx="30" ry="5.5" fill="#000000" fillOpacity="0.18" />

      <ellipse cx="60" cy="79" rx="34" ry="26" fill={`url(#${uid}-shell)`} stroke={ink} strokeWidth="2.5" />
      <path d="M35 76 Q60 66 85 76" fill="none" stroke="#E0F2FE" strokeOpacity="0.55" strokeWidth="2" />

      <ellipse cx="45" cy="102" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
      <ellipse cx="75" cy="102" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />

      <ellipse cx="60" cy="86" rx="18" ry="15" fill={`url(#${uid}-belly)`} stroke={ink} strokeWidth="2" />

      <ellipse cx="60" cy="49" rx="27.5" ry="23.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.4" />
      <ellipse cx="48" cy="33" rx="10" ry="3.8" fill="#FFFFFF" fillOpacity="0.48" />

      <path d="M39 29 Q60 15 81 29" fill="none" stroke="#FEF08A" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="60" cy="21" r="7.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
      <circle cx="57.6" cy="18.6" r="2.2" fill="#E0F2FE" />
      <circle cx="44" cy="28" r="4" fill="#FDE047" stroke="#92400E" strokeWidth="1.3" />
      <circle cx="76" cy="28" r="4" fill="#FDE047" stroke="#92400E" strokeWidth="1.3" />

      <ellipse cx="38" cy="57" rx="7.6" ry="4.6" fill={`url(#${uid}-blush)`} />
      <ellipse cx="82" cy="57" rx="7.6" ry="4.6" fill={`url(#${uid}-blush)`} />

      <GlossyEyes uid={uid} lx={46.5} rx={73.5} y={49} radius={8.4} irisTop="#22D3EE" irisBot="#0369A1" ink={ink} animated={animated} />
      <HappyMouth cx={60} cy={60} ink={ink} width={12} height={7.4} />

      <HeldCrystal
        uid={uid}
        cx={60}
        cy={86}
        scale={1.04}
        top="#CCFBF1"
        mid="#2DD4BF"
        bot="#0F766E"
        stroke="#134E4A"
      />
      <g className={tailCls}>
        <ellipse cx="38" cy="84" rx="11" ry="6.8" transform="rotate(-18 38 84)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
      </g>
      <ellipse cx="82" cy="84" rx="11" ry="6.8" transform="rotate(18 82 84)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
    </svg>
  );
});

export const WorldCritter = memo(function WorldCritter({
  biome,
  variant = 0,
}: {
  biome: WorldBiomeId;
  variant?: number;
}) {
  if (biome === 'forest') {
    const colors = ['#38BDF8', '#FDE047', '#F472B6', '#A78BFA'];
    const c = colors[variant % colors.length];
    return (
      <svg
        viewBox="0 0 44 44"
        className="h-10 w-10 anim-world-butterfly drop-shadow-[0_4px_6px_rgba(0,0,0,0.2)]"
        style={{ animationDelay: `${-variant * 1.9}s` }}
        aria-hidden="true"
      >
        <g className="anim-world-flap">
          <ellipse cx="14" cy="18" rx="10" ry="8" fill={c} stroke="#FFFFFF" strokeWidth="1.2" />
          <ellipse cx="30" cy="18" rx="10" ry="8" fill={c} stroke="#FFFFFF" strokeWidth="1.2" />
          <ellipse cx="16" cy="27" rx="6.5" ry="5.5" fill={c} fillOpacity="0.88" stroke="#FFFFFF" strokeWidth="1" />
          <ellipse cx="28" cy="27" rx="6.5" ry="5.5" fill={c} fillOpacity="0.88" stroke="#FFFFFF" strokeWidth="1" />
          <circle cx="13" cy="17" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
          <circle cx="31" cy="17" r="2.2" fill="#FFFFFF" fillOpacity="0.8" />
        </g>
        <rect x="20.6" y="12" width="2.8" height="19" rx="1.4" fill="#3B1607" />
      </svg>
    );
  }

  if (biome === 'sakura') {
    return (
      <svg
        viewBox="0 0 28 28"
        className="h-7 w-7 anim-world-petal drop-shadow-[0_2px_4px_rgba(219,39,119,0.25)]"
        style={{ animationDelay: `${-variant * 1.4}s`, animationDuration: `${7 + (variant % 4)}s` }}
        aria-hidden="true"
      >
        <path
          d="M14 3 C21 6, 25 14, 14 25 C3 14, 7 6, 14 3 Z"
          fill={variant % 2 === 0 ? '#FDA4AF' : '#FBCFE8'}
          stroke="#FFFFFF"
          strokeWidth="1.1"
        />
      </svg>
    );
  }

  if (biome === 'snow') {
    return (
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 anim-world-petal drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]"
        style={{ animationDelay: `${-variant * 1.3}s`, animationDuration: `${8 + (variant % 4)}s` }}
        aria-hidden="true"
      >
        <g stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round">
          <line x1="16" y1="3" x2="16" y2="29" />
          <line x1="3" y1="16" x2="29" y2="16" />
          <line x1="7" y1="7" x2="25" y2="25" />
          <line x1="25" y1="7" x2="7" y2="25" />
        </g>
        <circle cx="16" cy="16" r="3.5" fill="#E0F2FE" />
      </svg>
    );
  }

  if (biome === 'autumn') {
    return (
      <svg
        viewBox="0 0 34 34"
        className="h-8 w-8 anim-world-petal drop-shadow-[0_3px_5px_rgba(124,45,18,0.3)]"
        style={{ animationDelay: `${-variant * 1.6}s`, animationDuration: `${7.5 + (variant % 4)}s` }}
        aria-hidden="true"
      >
        <path
          d="M17 3 L21 12 L31 11 L23 19 L26 29 L17 24 L8 29 L11 19 L3 11 L13 12 Z"
          fill={variant % 3 === 0 ? '#F97316' : variant % 3 === 1 ? '#FACC15' : '#EF4444'}
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (biome === 'canyon') {
    return (
      <svg
        viewBox="0 0 36 48"
        className="h-12 w-9 anim-world-rise drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]"
        style={{ animationDelay: `${-variant * 1.7}s` }}
        aria-hidden="true"
      >
        <rect x="8" y="8" width="20" height="26" rx="8" fill={variant % 2 === 0 ? '#FBBF24' : '#FB7185'} stroke="#FEF9C3" strokeWidth="1.6" />
        <ellipse cx="18" cy="21" rx="6" ry="9" fill="#FEF9C3" fillOpacity="0.92" />
        <rect x="13" y="34" width="10" height="3.5" rx="1.7" fill="#78350F" />
        <line x1="18" y1="37" x2="18" y2="43" stroke="#FEF08A" strokeWidth="1.4" />
      </svg>
    );
  }

  if (biome === 'lagoon') {
    if (variant % 3 !== 2) {
      return (
        <svg viewBox="0 0 36 36" className="h-8 w-8 anim-world-rise" style={{ animationDelay: `${-variant * 1.5}s` }} aria-hidden="true">
          <circle cx="18" cy="18" r="13" fill="#E0F2FE" fillOpacity="0.4" stroke="#FFFFFF" strokeWidth="1.8" />
          <ellipse cx="13" cy="12" rx="4.2" ry="2.4" transform="rotate(-35 13 12)" fill="#FFFFFF" fillOpacity="0.92" />
          <circle cx="24" cy="23" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 48 24" className="h-6 w-12 anim-world-bird" style={{ animationDelay: `${-variant * 3.1}s` }} aria-hidden="true">
        <path d="M3 16 Q13 4 24 14 Q35 4 45 16" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (biome === 'aurora') {
    return (
      <svg viewBox="0 0 32 32" className="h-8 w-8 anim-world-twinkle drop-shadow-[0_0_8px_rgba(255,255,255,0.85)]" style={{ animationDelay: `${-variant * 0.8}s` }} aria-hidden="true">
        <polygon points="16,2 19.5,12.5 30,16 19.5,19.5 16,30 12.5,19.5 2,16 12.5,12.5" fill={variant % 3 === 0 ? '#5EEAD4' : variant % 3 === 1 ? '#FEF08A' : '#F9A8D4'} />
      </svg>
    );
  }

  // Citadel
  if (variant % 2 === 0) {
    return (
      <svg viewBox="0 0 72 40" className="h-10 w-20 anim-world-drift drop-shadow-[0_6px_10px_rgba(76,29,149,0.18)]" style={{ animationDelay: `${-variant * 2}s` }} aria-hidden="true">
        <path d="M16 30 H56 A11 11 0 0 0 56 10 A14 14 0 0 0 31 8 A11 11 0 0 0 16 30 Z" fill="#FFFFFF" fillOpacity="0.88" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 anim-world-twinkle drop-shadow-[0_0_10px_rgba(254,240,138,0.9)]" style={{ animationDelay: `${-variant * 0.8}s` }} aria-hidden="true">
      <polygon points="16,2 19.5,12.5 30,16 19.5,19.5 16,30 12.5,19.5 2,16 12.5,12.5" fill="#FEF08A" />
    </svg>
  );
});

/**
 * Playful floating hot air balloon SVG prop for cheerful sky worlds.
 */
function FloatingBalloon({ colorA, colorB, className = '' }: { colorA: string; colorB: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 88" className={`h-20 w-14 anim-world-balloon drop-shadow-[0_8px_14px_rgba(0,0,0,0.22)] ${className}`} aria-hidden="true">
      <line x1="25" y1="54" x2="27" y2="66" stroke="#78350F" strokeWidth="1.8" />
      <line x1="39" y1="54" x2="37" y2="66" stroke="#78350F" strokeWidth="1.8" />
      <rect x="23" y="65" width="18" height="13" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
      <ellipse cx="32" cy="30" rx="22" ry="26" fill={colorA} stroke="#FFFFFF" strokeWidth="1.8" />
      <ellipse cx="32" cy="30" rx="11" ry="26" fill={colorB} />
      <path d="M12 28 Q32 37 52 28" fill="none" stroke="#FEF08A" strokeWidth="3.5" />
      <ellipse cx="23" cy="18" rx="4.5" ry="9" transform="rotate(-18 23 18)" fill="#FFFFFF" fillOpacity="0.35" />
    </svg>
  );
}

/**
 * Soft puffy passing cartoon cloud.
 */
function PassingCloud({ top, delay, scale = 1 }: { top: string; delay: number; scale?: number }) {
  return (
    <svg
      viewBox="0 0 110 52"
      style={{ top, animationDelay: `-${delay}s`, transform: `scale(${scale})` }}
      className="pointer-events-none absolute left-0 h-12 w-28 anim-world-cloud"
      aria-hidden="true"
    >
      <path
        d="M22 42 H88 A15 15 0 0 0 88 16 A19 19 0 0 0 54 11 A16 16 0 0 0 22 42 Z"
        fill="#FFFFFF"
        fillOpacity="0.82"
      />
    </svg>
  );
}

export function WorldAmbienceLayer({
  biome,
  enabled = true,
}: {
  biome: WorldBiomeId;
  enabled?: boolean;
}) {
  if (!enabled) return null;

  const sparkleColor =
    biome === 'forest'
      ? '#FEF08A'
      : biome === 'canyon'
        ? '#FEF9C3'
        : biome === 'sakura'
          ? '#FCE7F3'
          : biome === 'snow'
            ? '#FFFFFF'
            : biome === 'autumn'
              ? '#FEF08A'
              : biome === 'aurora'
                ? '#67E8F9'
                : biome === 'lagoon'
                  ? '#FFFFFF'
                  : '#FDE68A';

  const critters = [
    { top: '6%', left: '10%', v: 0 },
    { top: '16%', left: '76%', v: 1 },
    { top: '27%', left: '16%', v: 2 },
    { top: '38%', left: '80%', v: 3 },
    { top: '49%', left: '9%', v: 4 },
    { top: '60%', left: '78%', v: 5 },
    { top: '71%', left: '14%', v: 6 },
    { top: '82%', left: '75%', v: 7 },
    { top: '91%', left: '20%', v: 8 },
  ];

  const sparkles = [
    { top: '5%', left: '66%', d: 0 },
    { top: '12%', left: '22%', d: 0.7 },
    { top: '21%', left: '84%', d: 1.3 },
    { top: '31%', left: '42%', d: 0.4 },
    { top: '41%', left: '16%', d: 1.9 },
    { top: '52%', left: '64%', d: 1.1 },
    { top: '61%', left: '34%', d: 2.2 },
    { top: '72%', left: '84%', d: 0.6 },
    { top: '81%', left: '38%', d: 1.6 },
    { top: '89%', left: '70%', d: 0.9 },
    { top: '95%', left: '46%', d: 1.4 },
  ];

  const hasSunbeams =
    biome === 'forest' || biome === 'canyon' || biome === 'lagoon' || biome === 'autumn';
  const hasBalloons = biome === 'forest' || biome === 'autumn';
  const hasShootingStar = biome === 'aurora' || biome === 'citadel' || biome === 'snow';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Gentle joyful sunbeams from upper sky */}
      {hasSunbeams && (
        <div
          className="anim-world-sunbeam absolute -top-12 left-1/4 h-[520px] w-44"
          style={{
            background:
              'linear-gradient(180deg, rgba(254,249,195,0.6) 0%, rgba(254,249,195,0) 100%)',
          }}
        />
      )}

      {/* Drifting fluffy clouds */}
      <PassingCloud top="4%" delay={3} scale={0.95} />
      <PassingCloud top="46%" delay={14} scale={0.78} />

      {/* Playful floating hot-air balloons */}
      {hasBalloons && (
        <div className="absolute right-6 top-[11%]">
          <FloatingBalloon
            colorA={biome === 'forest' ? '#F43F5E' : '#F97316'}
            colorB={biome === 'forest' ? '#38BDF8' : '#FACC15'}
          />
        </div>
      )}

      {/* Whimsical shooting star streaks */}
      {hasShootingStar && (
        <div
          className="anim-world-shoot absolute left-[12%] top-[9%] h-1 w-24 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(254,249,195,0.95) 85%, #FFFFFF 100%)',
            boxShadow: '0 0 12px 2px rgba(254,240,138,0.8)',
          }}
        />
      )}

      {/* Twinkling fairy sparkles */}
      {sparkles.map((s, i) => (
        <span
          key={i}
          style={{
            top: s.top,
            left: s.left,
            backgroundColor: sparkleColor,
            animationDelay: `-${s.d}s`,
            boxShadow: `0 0 12px 3px ${sparkleColor}`,
          }}
          className="anim-world-twinkle absolute h-2.5 w-2.5 rounded-full opacity-85"
        />
      ))}

      {/* Biome-specific lively animated critters / petals / lanterns / bubbles */}
      {critters.map((c, i) => (
        <div key={i} style={{ top: c.top, left: c.left }} className="absolute">
          <WorldCritter biome={biome} variant={c.v} />
        </div>
      ))}
    </div>
  );
}
