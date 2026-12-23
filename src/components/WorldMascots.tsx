import { memo, useId } from 'react';
import { CharacterId } from '../game/types';
import { WorldBiomeId } from '../game/worlds';

export const CHARACTER_OPTIONS: Array<{
  id: CharacterId;
  name: string;
}> = [
  { id: 'auto', name: 'Por mundo' },
  { id: 'raposa', name: 'Raposinha' },
  { id: 'panda', name: 'Panda' },
  { id: 'coelho', name: 'Coelhinho' },
  { id: 'gato', name: 'Gatinho' },
  { id: 'pinguim', name: 'Pinguim' },
  { id: 'coruja', name: 'Coruja' },
  { id: 'tartaruga', name: 'Tartaruga' },
  { id: 'gecko', name: 'Lagartinho' },
];

/**
 * Shared glossy storybook eye pair with iris gradient, double catchlights,
 * lower bounce light, soft upper lash arc, and optional gentle blink.
 */
function GlossyEyes({
  uid,
  lx,
  rx,
  y,
  radius = 8.4,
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
      <ellipse cx={cx} cy={y} rx={radius} ry={radius * 1.07} fill="#FFFFFF" stroke={ink} strokeWidth="2.1" />
      <ellipse cx={cx + side * -0.4} cy={y + 0.8} rx={radius * 0.72} ry={radius * 0.8} fill={`url(#${irisId})`} />
      <ellipse cx={cx + side * -0.4} cy={y + 1.1} rx={radius * 0.44} ry={radius * 0.5} fill="#18121E" />
      <ellipse cx={cx - side * 0.2} cy={y + radius * 0.48} rx={radius * 0.34} ry={radius * 0.16} fill="#FFFFFF" fillOpacity="0.45" />
      <circle cx={cx - radius * 0.32} cy={y - radius * 0.36} r={radius * 0.29} fill="#FFFFFF" />
      <circle cx={cx + radius * 0.3} cy={y + radius * 0.16} r={radius * 0.14} fill="#FFFFFF" fillOpacity="0.92" />
      {lash && (
        <path
          d={`M ${cx - radius * 0.92} ${y - radius * 0.35} Q ${cx} ${y - radius * 1.24} ${cx + radius * 0.95} ${y - radius * 0.28}`}
          fill="none"
          stroke={ink}
          strokeWidth="2.5"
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
 * 8 sophisticated, high-definition, adorable storybook-cartoon SVG animal
 * characters with multi-stop gradients, fluffy shading, expressive glossy
 * eyes, rosy blush, tiny paws, and dimensional accessories.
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
  const animCls = animated ? 'anim-world-bob' : '';
  const tailCls = animated ? 'anim-char-tail' : '';
  const baseCls = `${className} ${animCls} drop-shadow-[0_10px_14px_rgba(0,0,0,0.34)] overflow-visible`;

  if (character === 'raposa') {
    const ink = '#5A220B';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fur`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="52%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </radialGradient>
          <radialGradient id={`${uid}-body`} cx="45%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="65%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </radialGradient>
          <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FDE6C4" />
          </linearGradient>
          <linearGradient id={`${uid}-scarf`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="28" ry="6" fill="#000000" fillOpacity="0.18" />

        {/* Fluffy wagging tail */}
        <g className={tailCls}>
          <path
            d="M72 86 C97 86, 111 66, 98 44 C88 47, 83 56, 81 66 C79 62, 74 68, 69 76 Z"
            fill={`url(#${uid}-body)`}
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M98 44 C103 52, 102 62, 92 67 C88 61, 88 53, 98 44 Z"
            fill={`url(#${uid}-cream)`}
          />
          <path d="M90 61 Q95 57 98 52" fill="none" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Little feet */}
        <ellipse cx="47" cy="103" rx="9" ry="5.5" fill="#7C2D12" stroke={ink} strokeWidth="2.2" />
        <ellipse cx="73" cy="103" rx="9" ry="5.5" fill="#7C2D12" stroke={ink} strokeWidth="2.2" />

        {/* Body */}
        <path
          d="M36 86 C35 67, 45 58, 60 58 C75 58, 85 67, 84 86 C83 101, 74 106, 60 106 C46 106, 37 101, 36 86 Z"
          fill={`url(#${uid}-body)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        <ellipse cx="60" cy="88" rx="15" ry="15" fill={`url(#${uid}-cream)`} />

        {/* Emerald adventure scarf */}
        <path
          d="M38 64 Q60 76 82 64 L80 73 Q60 84 40 73 Z"
          fill={`url(#${uid}-scarf)`}
          stroke="#064E3B"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M71 71 L82 88 L73 91 L65 74 Z"
          fill={`url(#${uid}-scarf)`}
          stroke="#064E3B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="60,69 66,75 60,82 54,75" fill="#6EE7B7" stroke="#064E3B" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="58.5" cy="73.5" r="1.5" fill="#FFFFFF" />

        {/* Cute front paws */}
        <ellipse cx="42" cy="83" rx="6.5" ry="8" transform="rotate(14 42 83)" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2" />
        <ellipse cx="78" cy="83" rx="6.5" ry="8" transform="rotate(-14 78 83)" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2" />

        {/* Tall expressive ears */}
        <path d="M35 42 L25 13 Q39 16 50 32 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M35 37 L29 19 Q38 22 44 33 Z" fill="#FDE6C4" />
        <path d="M33 35 L31 23 Q36 25 39 32 Z" fill="#FDA4AF" fillOpacity="0.6" />

        <path d="M85 42 L95 13 Q81 16 70 32 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M85 37 L91 19 Q82 22 76 33 Z" fill="#FDE6C4" />
        <path d="M87 35 L89 23 Q84 25 81 32 Z" fill="#FDA4AF" fillOpacity="0.6" />

        {/* Fluffy rounded fox head */}
        <path
          d="M27 50 C27 33, 41 25, 60 25 C79 25, 93 33, 93 50 C93 64, 78 72, 60 72 C42 72, 27 64, 27 50 Z"
          fill={`url(#${uid}-fur)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        {/* Forehead tuft */}
        <path d="M53 27 Q57 18 62 24 Q66 19 67 27" fill="#FDBA74" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Cream cheeks with soft fur spikes */}
        <path
          d="M27 49 L22 52 L28 56 L24 60 Q39 73 60 71 Q81 73 96 60 L92 56 L98 52 L93 49 Q81 59 60 55 Q39 59 27 49 Z"
          fill={`url(#${uid}-cream)`}
          stroke={ink}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Soft specular top sheen */}
        <ellipse cx="49" cy="32" rx="11" ry="4" fill="#FFFFFF" fillOpacity="0.28" transform="rotate(-12 49 32)" />

        {/* Rosy cheeks */}
        <ellipse cx="38" cy="56" rx="7.5" ry="4.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="82" cy="56" rx="7.5" ry="4.5" fill={`url(#${uid}-blush)`} />

        {/* Glossy amber-emerald eyes */}
        <GlossyEyes uid={uid} lx={46} rx={74} y={48} radius={7.6} irisTop="#D97706" irisBot="#78350F" ink={ink} animated={animated} />

        {/* Cute eyebrows */}
        <path d="M41 37.5 Q46 35 51 37" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        <path d="M69 37 Q74 35 79 37.5" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />

        {/* Shiny little button nose & happy smile */}
        <path d="M55 55 Q60 53 65 55 Q63 60 60 60 Q57 60 55 55 Z" fill="#3B1607" />
        <ellipse cx="58.5" cy="55.6" rx="2" ry="1" fill="#FFFFFF" fillOpacity="0.7" />
        <path d="M54 62.2 Q57 65 60 62.4 Q63 65 66 62.2" fill="none" stroke={ink} strokeWidth="1.9" strokeLinecap="round" />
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
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="29" ry="6" fill="#000000" fillOpacity="0.18" />

        {/* Cute round ears */}
        <circle cx="33" cy="27" r="12.5" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.3" />
        <circle cx="34" cy="28" r="6" fill="#374151" />
        <circle cx="87" cy="27" r="12.5" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.3" />
        <circle cx="86" cy="28" r="6" fill="#374151" />

        {/* Chubby feet with toe pads */}
        <ellipse cx="45" cy="102" rx="10.5" ry="7" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.2" />
        <circle cx="45" cy="103" r="3" fill="#FDA4AF" fillOpacity="0.65" />
        <ellipse cx="75" cy="102" rx="10.5" ry="7" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.2" />
        <circle cx="75" cy="103" r="3" fill="#FDA4AF" fillOpacity="0.65" />

        {/* Round plush body */}
        <ellipse cx="60" cy="83" rx="25" ry="23" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.4" />
        <ellipse cx="60" cy="87" rx="16.5" ry="16" fill={`url(#${uid}-white)`} />

        {/* Cute waving arms */}
        <ellipse cx="35" cy="79" rx="9" ry="12" transform="rotate(28 35 79)" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.2" />
        <ellipse cx="85" cy="79" rx="9" ry="12" transform="rotate(-28 85 79)" fill={`url(#${uid}-dark)`} stroke="#0F172A" strokeWidth="2.2" />

        {/* Little bamboo sprig held in paw */}
        <g transform="translate(83, 55) rotate(14)">
          <line x1="2" y1="30" x2="2" y2="2" stroke="#15803D" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="9" cy="11" rx="7.5" ry="3.2" transform="rotate(-25 9 11)" fill="#4ADE80" stroke="#14532D" strokeWidth="1.4" />
          <ellipse cx="-4" cy="18" rx="6.5" ry="2.8" transform="rotate(22 -4 18)" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
        </g>

        {/* Golden collar & medallion */}
        <path d="M38 66 Q60 77 82 66 L80 73 Q60 83 40 73 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
        <circle cx="60" cy="76" r="6.5" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.8" />
        <circle cx="58.2" cy="74" r="1.7" fill="#FFFFFF" />

        {/* Big adorable head */}
        <ellipse cx="60" cy="48" rx="30" ry="25" fill={`url(#${uid}-white)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="50" cy="31" rx="12" ry="4.5" fill="#FFFFFF" fillOpacity="0.85" />

        {/* Cute soft eye patches */}
        <ellipse cx="44" cy="48" rx="11.5" ry="9.8" transform="rotate(-14 44 48)" fill={`url(#${uid}-dark)`} />
        <ellipse cx="76" cy="48" rx="11.5" ry="9.8" transform="rotate(14 76 48)" fill={`url(#${uid}-dark)`} />

        {/* Glossy sparkling eyes */}
        <GlossyEyes uid={uid} lx={45.5} rx={74.5} y={48} radius={6.8} irisTop="#60A5FA" irisBot="#1E3A8A" ink="#0F172A" animated={animated} lash={false} />

        {/* Rosy cheeks */}
        <ellipse cx="35" cy="58" rx="7" ry="4.4" fill={`url(#${uid}-blush)`} />
        <ellipse cx="85" cy="58" rx="7" ry="4.4" fill={`url(#${uid}-blush)`} />

        {/* Button nose & smile */}
        <ellipse cx="60" cy="56" rx="5.2" ry="3.8" fill="#1F2937" />
        <ellipse cx="58.3" cy="54.8" rx="1.9" ry="1" fill="#FFFFFF" fillOpacity="0.7" />
        <path d="M53.5 62.5 Q56.8 66 60 62.8 Q63.2 66 66.5 62.5" fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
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
          <linearGradient id={`${uid}-dress`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="26" ry="5.8" fill="#000000" fillOpacity="0.16" />

        {/* Fluffy bunny tail peeking out */}
        <circle cx="84" cy="92" r="9" fill="#FFFFFF" stroke={ink} strokeWidth="2" />

        {/* Long plush ears */}
        <g className={tailCls}>
          <ellipse cx="43" cy="24" rx="9.5" ry="22" transform="rotate(-11 43 24)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.3" />
          <ellipse cx="43.5" cy="25" rx="4.8" ry="15" transform="rotate(-11 43.5 25)" fill={`url(#${uid}-ear)`} />
        </g>
        <ellipse cx="77" cy="24" rx="9.5" ry="22" transform="rotate(11 77 24)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.3" />
        <ellipse cx="76.5" cy="25" rx="4.8" ry="15" transform="rotate(11 76.5 25)" fill={`url(#${uid}-ear)`} />

        {/* Little feet */}
        <ellipse cx="47" cy="103" rx="9.5" ry="5.8" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="73" cy="103" rx="9.5" ry="5.8" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.1" />

        {/* Body & cute ribbon cape */}
        <path
          d="M39 87 C38 71, 47 64, 60 64 C73 64, 82 71, 81 87 C80 100, 72 105, 60 105 C48 105, 40 100, 39 87 Z"
          fill={`url(#${uid}-fur)`}
          stroke={ink}
          strokeWidth="2.3"
        />
        <path
          d="M38 70 Q60 80 82 70 L84 89 Q60 95 36 89 Z"
          fill={`url(#${uid}-dress)`}
          stroke={ink}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Little bow at neck */}
        <polygon points="60,72 50,67 51,76" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="60,72 70,67 69,76" fill="#FEF08A" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="60" cy="72" r="3.4" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />

        {/* Paws */}
        <ellipse cx="38" cy="83" rx="6.5" ry="7.8" transform="rotate(18 38 83)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2" />
        <ellipse cx="82" cy="83" rx="6.5" ry="7.8" transform="rotate(-18 82 83)" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2" />

        {/* Plump round head */}
        <ellipse cx="60" cy="51" rx="27.5" ry="23" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="49" cy="34" rx="10" ry="3.8" fill="#FFFFFF" fillOpacity="0.9" />

        {/* Sakura blossom crown on ear base */}
        <g transform="translate(74, 31) rotate(12)">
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

        {/* Rosy cheeks */}
        <ellipse cx="38" cy="59" rx="7.2" ry="4.5" fill={`url(#${uid}-blush)`} />
        <ellipse cx="82" cy="59" rx="7.2" ry="4.5" fill={`url(#${uid}-blush)`} />

        {/* Glossy pink-violet eyes */}
        <GlossyEyes uid={uid} lx={47} rx={73} y={51} radius={7.8} irisTop="#EC4899" irisBot="#701A75" ink={ink} animated={animated} />

        {/* Tiny heart nose & smile */}
        <path d="M56.5 57.5 Q60 55.5 63.5 57.5 L60 61.5 Z" fill="#FB7185" stroke={ink} strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M54.5 63.5 Q57.2 66.2 60 63.8 Q62.8 66.2 65.5 63.5" fill="none" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (character === 'gato') {
    const ink = '#2E1065';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-fur`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#4C1D95" />
          </radialGradient>
          <linearGradient id={`${uid}-cream`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF5FF" />
            <stop offset="100%" stopColor="#DDD6FE" />
          </linearGradient>
          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="27" ry="5.8" fill="#000000" fillOpacity="0.2" />

        {/* Graceful curling tail */}
        <g className={tailCls}>
          <path d="M76 89 C103 86, 108 60, 94 49" fill="none" stroke={ink} strokeWidth="12" strokeLinecap="round" />
          <path d="M76 89 C103 86, 108 60, 94 49" fill="none" stroke="#7C3AED" strokeWidth="7.5" strokeLinecap="round" />
          <circle cx="94" cy="49" r="4.5" fill="#FDE047" />
        </g>

        {/* Paws at base */}
        <ellipse cx="47" cy="103" rx="8.5" ry="5.5" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="73" cy="103" rx="8.5" ry="5.5" fill={`url(#${uid}-cream)`} stroke={ink} strokeWidth="2.1" />

        {/* Body */}
        <path
          d="M39 87 C38 69, 46 61, 60 61 C74 61, 82 69, 81 87 C80 100, 72 105, 60 105 C48 105, 40 100, 39 87 Z"
          fill={`url(#${uid}-fur)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        <ellipse cx="60" cy="88" rx="13.5" ry="14" fill={`url(#${uid}-cream)`} />

        {/* Golden collar & star bell */}
        <path d="M39 67 Q60 76 81 67" fill="none" stroke="#F59E0B" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M39 67 Q60 76 81 67" fill="none" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="60" cy="75.5" r="6.8" fill={`url(#${uid}-gold)`} stroke="#92400E" strokeWidth="1.9" />
        <circle cx="58" cy="73.5" r="1.8" fill="#FFFFFF" />
        <line x1="60" y1="77" x2="60" y2="81" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" />

        {/* Pointed plush cat ears */}
        <path d="M34 44 L26 16 Q42 20 51 33 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M35 39 L31 22 Q41 25 46 34 Z" fill="#F5D0FE" />
        <path d="M86 44 L94 16 Q78 20 69 33 Z" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M85 39 L89 22 Q79 25 74 34 Z" fill="#F5D0FE" />

        {/* Head */}
        <ellipse cx="60" cy="49" rx="28" ry="23" fill={`url(#${uid}-fur)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="48" cy="33" rx="11" ry="4" fill="#FFFFFF" fillOpacity="0.28" transform="rotate(-10 48 33)" />
        {/* Forehead crescent moon mark */}
        <path d="M56 32 A5 5 0 1 0 65 34 A4 4 0 1 1 56 32 Z" fill="#FEF08A" />

        {/* Cheek stripes & blush */}
        <path d="M29 53 L20 51 M29 57 L20 58" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
        <path d="M91 53 L100 51 M91 57 L100 58" stroke="#DDD6FE" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="38" cy="57" rx="7" ry="4.2" fill={`url(#${uid}-blush)`} />
        <ellipse cx="82" cy="57" rx="7" ry="4.2" fill={`url(#${uid}-blush)`} />

        {/* Big glowing golden eyes */}
        <GlossyEyes uid={uid} lx={46.5} rx={73.5} y={49} radius={8.2} irisTop="#FDE047" irisBot="#D97706" ink={ink} animated={animated} />

        {/* Pink triangle nose & cat smile */}
        <polygon points="56.5,56.5 63.5,56.5 60,60.5" fill="#F9A8D4" stroke={ink} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M53.5 62.5 Q56.8 66 60 62.2 Q63.2 66 66.5 62.5" fill="none" stroke="#FAF5FF" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (character === 'pinguim') {
    const ink = '#0F172A';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-coat`} cx="35%" cy="25%" r="78%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="52%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </radialGradient>
          <linearGradient id={`${uid}-belly`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
          <linearGradient id={`${uid}-scarf`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="50%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#DC2626" />
          </linearGradient>
          <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <radialGradient id={`${uid}-blush`}>
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="28" ry="5.8" fill="#000000" fillOpacity="0.18" />

        {/* Cute orange flippers/feet */}
        <ellipse cx="45" cy="103" rx="11" ry="5.8" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="2" />
        <ellipse cx="75" cy="103" rx="11" ry="5.8" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="2" />

        {/* Waving wings */}
        <g className={tailCls}>
          <ellipse cx="26" cy="70" rx="9" ry="18" transform="rotate(24 26 70)" fill={`url(#${uid}-coat)`} stroke={ink} strokeWidth="2.3" />
        </g>
        <ellipse cx="94" cy="70" rx="9" ry="18" transform="rotate(-24 94 70)" fill={`url(#${uid}-coat)`} stroke={ink} strokeWidth="2.3" />

        {/* Plump pear body */}
        <ellipse cx="60" cy="64" rx="31" ry="38" fill={`url(#${uid}-coat)`} stroke={ink} strokeWidth="2.5" />
        {/* Heart-shaped snow face & belly */}
        <path
          d="M60 40 C50 28, 35 34, 36 49 C37 58, 35 66, 36 74 C38 92, 48 98, 60 98 C72 98, 82 92, 84 74 C85 66, 83 58, 84 49 C85 34, 70 28, 60 40 Z"
          fill={`url(#${uid}-belly)`}
        />

        {/* Cozy knitted beanie */}
        <path d="M35 31 C36 14, 84 14, 85 31 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2.2" />
        <rect x="33" y="27" width="54" height="9" rx="4.5" fill="#FEF08A" stroke="#92400E" strokeWidth="2" />
        <circle cx="60" cy="13" r="6.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.8" />

        {/* Rosy cheeks */}
        <ellipse cx="40" cy="54" rx="7" ry="4.4" fill={`url(#${uid}-blush)`} />
        <ellipse cx="80" cy="54" rx="7" ry="4.4" fill={`url(#${uid}-blush)`} />

        {/* Glossy sky eyes */}
        <GlossyEyes uid={uid} lx={47} rx={73} y={46} radius={7.4} irisTop="#38BDF8" irisBot="#1E3A8A" ink={ink} animated={animated} />

        {/* Glossy orange beak */}
        <path d="M51 51 Q60 47 69 51 Q65 61 60 61 Q55 61 51 51 Z" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="57.5" cy="51.8" rx="3" ry="1.3" fill="#FFFFFF" fillOpacity="0.6" />

        {/* Cozy striped scarf */}
        <path d="M32 62 Q60 74 88 62 L85 72 Q60 83 35 72 Z" fill={`url(#${uid}-scarf)`} stroke="#7F1D1D" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M46 68 L45 76 M60 71 L60 79 M74 68 L75 76" stroke="#FEF08A" strokeWidth="3" strokeLinecap="round" />
        <path d="M71 71 L79 91 L68 92 L62 74 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
        <line x1="70" y1="84" x2="77" y2="83" stroke="#FEF08A" strokeWidth="2.6" />
      </svg>
    );
  }

  if (character === 'gecko') {
    const ink = '#134E4A';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-skin`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#5EEAD4" />
            <stop offset="55%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#0F766E" />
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
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="28" ry="5.8" fill="#000000" fillOpacity="0.18" />

        {/* Curled bouncy gecko tail */}
        <g className={tailCls}>
          <path d="M75 91 C99 91, 108 70, 96 58 C88 53, 84 63, 90 66" fill="none" stroke={ink} strokeWidth="13" strokeLinecap="round" />
          <path d="M75 91 C99 91, 108 70, 96 58 C88 53, 84 63, 90 66" fill="none" stroke="#2DD4BF" strokeWidth="8.5" strokeLinecap="round" />
          <circle cx="96" cy="59" r="3.5" fill="#FDE047" />
        </g>

        {/* Cute toes */}
        <ellipse cx="46" cy="103" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="74" cy="103" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />

        {/* Body */}
        <path
          d="M39 87 C38 69, 46 60, 60 60 C74 60, 82 69, 81 87 C80 100, 72 105, 60 105 C48 105, 40 100, 39 87 Z"
          fill={`url(#${uid}-skin)`}
          stroke={ink}
          strokeWidth="2.4"
        />
        <ellipse cx="60" cy="88" rx="14" ry="14.5" fill={`url(#${uid}-belly)`} />

        {/* Glowing crystal gem held in hand */}
        <ellipse cx="38" cy="82" rx="6.8" ry="8" transform="rotate(18 38 82)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2" />
        <polygon points="27,76 34,66 41,76 34,86" fill="#FDE047" stroke="#92400E" strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="34,66 34,86 27,76" fill="#FEF9C3" fillOpacity="0.65" />

        <ellipse cx="82" cy="82" rx="6.8" ry="8" transform="rotate(-18 82 82)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2" />

        {/* Round friendly head */}
        <ellipse cx="60" cy="50" rx="28.5" ry="23" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.4" />
        {/* Playful darker spots */}
        <circle cx="38" cy="40" r="3.4" fill="#0D9488" fillOpacity="0.5" />
        <circle cx="82" cy="41" r="2.8" fill="#0D9488" fillOpacity="0.5" />

        {/* Adventurer explorer hat */}
        <ellipse cx="60" cy="32" rx="34" ry="7.5" fill="#D97706" stroke="#78350F" strokeWidth="2.3" />
        <path d="M38 31 C40 11, 80 11, 82 31 Z" fill={`url(#${uid}-hat)`} stroke="#78350F" strokeWidth="2.3" />
        <rect x="39" y="24" width="42" height="5.8" rx="2" fill="#92400E" />
        <rect x="55" y="23.5" width="10" height="6.8" rx="1.6" fill="#FEF08A" stroke="#78350F" strokeWidth="1.4" />

        {/* Rosy cheeks */}
        <ellipse cx="38" cy="59" rx="7" ry="4" fill={`url(#${uid}-blush)`} />
        <ellipse cx="82" cy="59" rx="7" ry="4" fill={`url(#${uid}-blush)`} />

        {/* Big lively emerald-gold eyes */}
        <GlossyEyes uid={uid} lx={45.5} rx={74.5} y={49} radius={8.6} irisTop="#FACC15" irisBot="#B45309" ink={ink} animated={animated} />

        {/* Big happy smile */}
        <path d="M51 60.5 Q60 68 69 60.5" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (character === 'tartaruga') {
    const ink = '#0C4A6E';
    return (
      <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-skin`} cx="38%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="55%" stopColor="#38BDF8" />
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
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="109" rx="30" ry="6" fill="#000000" fillOpacity="0.18" />

        {/* Shell peeking brightly behind body */}
        <ellipse cx="60" cy="79" rx="34" ry="26" fill={`url(#${uid}-shell)`} stroke={ink} strokeWidth="2.5" />
        <path d="M35 76 Q60 66 85 76" fill="none" stroke="#E0F2FE" strokeOpacity="0.55" strokeWidth="2" />

        {/* Cute flippers */}
        <g className={tailCls}>
          <ellipse cx="26" cy="83" rx="13" ry="7" transform="rotate(-24 26 83)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.2" />
        </g>
        <ellipse cx="94" cy="83" rx="13" ry="7" transform="rotate(24 94 83)" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.2" />
        <ellipse cx="45" cy="102" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />
        <ellipse cx="75" cy="102" rx="9" ry="5.5" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.1" />

        {/* Soft sky belly */}
        <ellipse cx="60" cy="86" rx="18" ry="15" fill={`url(#${uid}-belly)`} stroke={ink} strokeWidth="2" />
        <path d="M46 86 Q60 92 74 86" fill="none" stroke="#7DD3FC" strokeWidth="1.6" />

        {/* Sweet round turtle head */}
        <ellipse cx="60" cy="49" rx="26.5" ry="23" fill={`url(#${uid}-skin)`} stroke={ink} strokeWidth="2.4" />
        <ellipse cx="48" cy="33" rx="10" ry="3.8" fill="#FFFFFF" fillOpacity="0.45" />

        {/* Golden seashell tiara with glowing pearl */}
        <path d="M39 29 Q60 15 81 29" fill="none" stroke="#FEF08A" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="60" cy="21" r="7.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
        <circle cx="57.6" cy="18.6" r="2.2" fill="#E0F2FE" />
        <circle cx="44" cy="28" r="4" fill="#FDE047" stroke="#92400E" strokeWidth="1.3" />
        <circle cx="76" cy="28" r="4" fill="#FDE047" stroke="#92400E" strokeWidth="1.3" />

        {/* Rosy cheeks */}
        <ellipse cx="39" cy="57" rx="7" ry="4.4" fill={`url(#${uid}-blush)`} />
        <ellipse cx="81" cy="57" rx="7" ry="4.4" fill={`url(#${uid}-blush)`} />

        {/* Sparkling ocean eyes */}
        <GlossyEyes uid={uid} lx={47} rx={73} y={49} radius={7.8} irisTop="#22D3EE" irisBot="#0369A1" ink={ink} animated={animated} />

        {/* Happy gentle smile */}
        <path d="M53.5 59 Q60 65 66.5 59" fill="none" stroke={ink} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }

  // Coruja Astral (Sophisticated starry storybook owl)
  const ink = '#3B0764';
  return (
    <svg viewBox="0 0 120 120" className={baseCls} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-plum`} cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="52%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </radialGradient>
        <linearGradient id={`${uid}-belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE9FE" />
        </linearGradient>
        <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id={`${uid}-beak`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <radialGradient id={`${uid}-blush`}>
          <stop offset="0%" stopColor="#F472B6" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="60" cy="109" rx="28" ry="5.8" fill="#000000" fillOpacity="0.2" />

      {/* Cute orange feet */}
      <ellipse cx="48" cy="103" rx="8.5" ry="5.2" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="1.9" />
      <ellipse cx="72" cy="103" rx="8.5" ry="5.2" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="1.9" />

      {/* Layered fluffy wings */}
      <g className={tailCls}>
        <ellipse cx="26" cy="70" rx="10" ry="20" transform="rotate(20 26 70)" fill={`url(#${uid}-wing)`} stroke={ink} strokeWidth="2.3" />
      </g>
      <ellipse cx="94" cy="70" rx="10" ry="20" transform="rotate(-20 94 70)" fill={`url(#${uid}-wing)`} stroke={ink} strokeWidth="2.3" />

      {/* Ear tufts */}
      <path d="M35 39 L24 14 Q42 19 50 31 Z" fill={`url(#${uid}-wing)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M85 39 L96 14 Q78 19 70 31 Z" fill={`url(#${uid}-wing)`} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />

      {/* Plump round owl body */}
      <ellipse cx="60" cy="64" rx="30" ry="37" fill={`url(#${uid}-plum)`} stroke={ink} strokeWidth="2.5" />

      {/* Fluffy belly with scalloped feather markings */}
      <ellipse cx="60" cy="79" rx="19" ry="19" fill={`url(#${uid}-belly)`} />
      <path d="M49 74 Q53 78 57 74 M63 74 Q67 78 71 74 M54 83 Q60 88 66 83" fill="none" stroke="#C4B5FD" strokeWidth="2.1" strokeLinecap="round" />

      {/* Heart-shaped bright face disk */}
      <path
        d="M60 40 C51 28, 32 34, 34 50 C36 62, 48 67, 60 66 C72 67, 84 62, 86 50 C88 34, 69 28, 60 40 Z"
        fill={`url(#${uid}-belly)`}
      />

      {/* Starlight golden diadem & glowing gem */}
      <path d="M34 32 Q60 19 86 32" fill="none" stroke="#FDE047" strokeWidth="4.2" strokeLinecap="round" />
      <polygon points="60,14 66,24 60,33 54,24" fill="#FEF08A" stroke="#B45309" strokeWidth="1.9" strokeLinejoin="round" />
      <polygon points="60,14 60,33 54,24" fill="#FFFFFF" fillOpacity="0.6" />

      {/* Rosy cheeks */}
      <ellipse cx="39" cy="57" rx="6.8" ry="4.2" fill={`url(#${uid}-blush)`} />
      <ellipse cx="81" cy="57" rx="6.8" ry="4.2" fill={`url(#${uid}-blush)`} />

      {/* Big sparkling astral eyes */}
      <GlossyEyes uid={uid} lx={45.5} rx={74.5} y={48} radius={9.2} irisTop="#A78BFA" irisBot="#3B0764" ink={ink} animated={animated} />

      {/* Cute little golden beak */}
      <polygon points="55,54.5 65,54.5 60,62.5" fill={`url(#${uid}-beak)`} stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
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
