import { Check, Gift, Lock, Play, Star } from 'lucide-react';
import {
  PointerEvent as ReactPointerEvent,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  getBonusUnlockLevel,
  getMilestoneUnlockBonus,
  isBonusUnlocked,
} from '../game/levels';
import {
  CharacterId,
  GROUP_SIZE,
  SavedProgress,
  TOTAL_GROUPS,
} from '../game/types';
import { WorldConfig, getWorldForGroup } from '../game/worlds';
import { BONUS_META, BONUS_ORDER, BonusIcon } from './BonusIcons';
import { WorldAmbienceLayer, WorldCharacter } from './WorldMascots';

interface LevelMapProps {
  progress: SavedProgress;
  groupIndex: number;
  onChangeGroup: (nextGroup: number) => void;
  onPlayLevel: (level: number) => void;
}

interface NodePoint {
  level: number;
  x: number;
  y: number;
  isMilestone: boolean;
}

const MAP_W = 600;
const WORLD_H = 1660;
const TOTAL_MAP_H = TOTAL_GROUPS * WORLD_H;
const START_X = 300;
const END_X = 300;
const BOTTOM_NODE_Y = 1520;
const TOP_NODE_Y = 190;

const X_PATTERN = [
  300, 180, 122, 200, 345,
  468, 488, 382, 224, 124,
  138, 286, 444, 486, 400,
  244, 132, 162, 290, 300,
];

function groupTopPx(groupIdx: number): number {
  return (TOTAL_GROUPS - 1 - groupIdx) * WORLD_H;
}

function nodeYInWorld(indexInGroup: number): number {
  const stepY = (BOTTOM_NODE_Y - TOP_NODE_Y) / (GROUP_SIZE - 1);
  return Math.round(BOTTOM_NODE_Y - indexInGroup * stepY);
}

function buildAscendingPoints(groupIdx: number): NodePoint[] {
  const start = groupIdx * GROUP_SIZE + 1;
  const points: NodePoint[] = [];
  for (let i = 0; i < GROUP_SIZE; i++) {
    points.push({
      level: start + i,
      x: i === GROUP_SIZE - 1 ? END_X : X_PATTERN[i],
      y: nodeYInWorld(i),
      isMilestone: i === GROUP_SIZE - 1,
    });
  }
  return points;
}

function buildCurvedPath(
  ax: number,
  ay: number,
  bx: number,
  by: number,
): string {
  const midY = (ay + by) / 2;
  return `M ${ax} ${ay} C ${ax} ${midY}, ${bx} ${midY}, ${bx} ${by}`;
}

const CHEST_OPEN_URL = '/src/assets/images/chest_crystals_open_sprite.png';
const CHEST_LOCKED_URL = '/src/assets/images/chest_crystals_locked_sprite.png';

/**
 * High-definition 3D illustrated storybook treasure chest overflowing with
 * sparkling crystals for milestone levels (20, 40, 60, ...).
 * Renders directly on the road with NO circular badge behind it.
 */
const CrystalChestSprite = memo(function CrystalChestSprite({
  unlocked,
  claimed,
  animated = true,
  className = 'h-[94px] w-[94px] sm:h-[112px] sm:w-[112px]',
}: {
  unlocked: boolean;
  claimed: boolean;
  animated?: boolean;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = unlocked ? CHEST_OPEN_URL : CHEST_LOCKED_URL;

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  return (
    <span className="relative inline-flex flex-col items-center justify-center select-none">
      {/* Subtle grounded contact shadow beneath the chest (no circle behind it!) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 left-1/2 h-3 w-16 sm:w-20 -translate-x-1/2 rounded-full bg-black/40"
      />
      {!imgFailed ? (
        <img
          src={src}
          alt={unlocked ? 'Baú com cristais' : 'Baú trancado com cristais'}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`${className} relative z-10 max-w-none object-contain select-none transition-transform duration-150 ${
            unlocked && !claimed && animated ? 'anim-chest-float' : ''
          } ${!unlocked ? 'brightness-90 saturate-95' : ''}`}
        />
      ) : (
        <Gift
          className={`${className} relative z-10 text-[#FDE047]`}
          aria-hidden="true"
        />
      )}

      {/* Crisp twinkling sparkle glints around unlocked chests */}
      {unlocked && animated && (
        <>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="anim-ribbon-sparkle pointer-events-none absolute -left-1 top-3 z-20 h-5 w-5"
          >
            <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FEF08A" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: '0.8s' }}
            className="anim-ribbon-sparkle pointer-events-none absolute -right-1 top-1 z-20 h-4 w-4"
          >
            <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFFFFF" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: '1.4s' }}
            className="anim-ribbon-sparkle pointer-events-none absolute right-1 bottom-4 z-20 h-3.5 w-3.5"
          >
            <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#BAE6FD" />
          </svg>
        </>
      )}
    </span>
  );
});

type RibbonThemeKind = 'bunting' | 'garden' | 'hearts' | 'starry' | 'candy';

interface RibbonTheme {
  kind: RibbonThemeKind;
  c1: string;
  c2: string;
  c3: string;
  c4: string;
  c5: string;
  crestA: string;
  crestB: string;
  accents: string[];
  plaqueShape: string;
  tailStyle: 'notch' | 'round' | 'swallow';
  wavePath: string;
  backWavePath: string;
}

const RIBBON_THEMES: RibbonTheme[] = [
  {
    kind: 'bunting',
    c1: '#FF6B9D',
    c2: '#FFD93D',
    c3: '#6BCB77',
    c4: '#4D96FF',
    c5: '#B983FF',
    crestA: '#FF4D8D',
    crestB: '#FF9F1C',
    accents: ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#FF85C0', '#9B5DE5'],
    plaqueShape: 'rounded-full',
    tailStyle: 'notch',
    wavePath:
      'M -60 62 C 130 28, 300 94, 480 58 C 660 26, 820 92, 1000 58 C 1180 26, 1340 90, 1500 56',
    backWavePath:
      'M -60 54 C 140 88, 310 28, 500 62 C 680 94, 840 30, 1020 62 C 1200 92, 1360 32, 1500 60',
  },
  {
    kind: 'garden',
    c1: '#34D399',
    c2: '#A3E635',
    c3: '#FDE047',
    c4: '#F472B6',
    c5: '#2DD4BF',
    crestA: '#059669',
    crestB: '#84CC16',
    accents: ['#FF7AA2', '#FFE66D', '#FFFFFF', '#C084FC', '#FB923C', '#38BDF8'],
    plaqueShape: 'rounded-[20px]',
    tailStyle: 'round',
    wavePath:
      'M -60 56 C 110 88, 280 28, 460 62 C 640 94, 820 30, 990 62 C 1170 92, 1330 30, 1500 58',
    backWavePath:
      'M -60 66 C 120 30, 290 90, 480 56 C 660 26, 830 88, 1010 56 C 1190 26, 1350 86, 1500 62',
  },
  {
    kind: 'hearts',
    c1: '#F472B6',
    c2: '#FB7185',
    c3: '#FDE047',
    c4: '#E879F9',
    c5: '#C084FC',
    crestA: '#EC4899',
    crestB: '#A855F7',
    accents: ['#FF5D8F', '#FF85C0', '#FDE047', '#C084FC', '#FFFFFF', '#FB7185'],
    plaqueShape: 'rounded-full',
    tailStyle: 'swallow',
    wavePath:
      'M -60 60 C 125 26, 295 92, 470 58 C 655 24, 815 90, 995 56 C 1175 24, 1335 88, 1500 54',
    backWavePath:
      'M -60 52 C 135 88, 305 26, 490 60 C 675 94, 835 28, 1015 60 C 1195 90, 1355 30, 1500 58',
  },
  {
    kind: 'starry',
    c1: '#22D3EE',
    c2: '#818CF8',
    c3: '#C084FC',
    c4: '#FDE047',
    c5: '#38BDF8',
    crestA: '#0284C7',
    crestB: '#7C3AED',
    accents: ['#FEF08A', '#FFFFFF', '#BAE6FD', '#DDD6FE', '#67E8F9', '#FBCFE8'],
    plaqueShape: 'rounded-[18px]',
    tailStyle: 'notch',
    wavePath:
      'M -60 58 C 120 86, 290 30, 470 60 C 650 92, 815 30, 1000 60 C 1180 90, 1345 30, 1500 58',
    backWavePath:
      'M -60 64 C 130 32, 300 90, 485 56 C 665 24, 830 88, 1015 56 C 1190 26, 1355 86, 1500 56',
  },
  {
    kind: 'candy',
    c1: '#FB923C',
    c2: '#FACC15',
    c3: '#F43F5E',
    c4: '#38BDF8',
    c5: '#4ADE80',
    crestA: '#F97316',
    crestB: '#E11D48',
    accents: ['#FF9F1C', '#4CC9F0', '#FF5D8F', '#80ED99', '#FFE66D', '#C77DFF'],
    plaqueShape: 'rounded-full',
    tailStyle: 'round',
    wavePath:
      'M -60 60 C 140 30, 310 92, 480 60 C 660 28, 820 92, 1000 60 C 1180 28, 1340 90, 1500 58',
    backWavePath:
      'M -60 56 C 140 88, 310 28, 490 60 C 670 92, 830 28, 1010 60 C 1190 92, 1350 30, 1500 58',
  },
];

function RibbonSideCharm({
  kind,
  side,
  theme,
  animated,
}: {
  kind: RibbonThemeKind;
  side: 'left' | 'right';
  theme: RibbonTheme;
  animated: boolean;
}) {
  const pos =
    side === 'left'
      ? 'left-3 md:left-8'
      : 'right-3 md:right-8';
  const delay = side === 'right' ? '0.8s' : '0s';
  const anim = animated ? 'anim-ribbon-cloud' : '';

  if (kind === 'bunting') {
    return (
      <svg
        viewBox="0 0 92 56"
        style={{ animationDelay: delay }}
        className={`hidden sm:block absolute ${pos} top-1/2 -translate-y-1/2 h-11 w-16 ${anim}`}
        aria-hidden="true"
      >
        <path
          d="M20 46 H72 C82 46 88 39 88 30 C88 22 81 16 72 17 C69 8 60 3 50 6 C43 2 32 5 29 14 C18 12 9 19 9 30 C9 39 14 46 20 46 Z"
          fill="#FFFFFF"
          stroke={side === 'left' ? theme.c4 : theme.c1}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="37" cy="28" r="3" fill="#334155" />
        <circle cx="57" cy="28" r="3" fill="#334155" />
        <circle cx="29" cy="34" r="3.6" fill="#FBCFE8" />
        <circle cx="65" cy="34" r="3.6" fill="#FBCFE8" />
        <path d="M41 33 Q47 39 53 33" fill="none" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'garden') {
    const flip = side === 'right' ? 'scale(-1,1) translate(-64,0)' : undefined;
    return (
      <svg
        viewBox="0 0 64 56"
        style={{ animationDelay: delay }}
        className={`hidden sm:block absolute ${pos} top-1/2 -translate-y-1/2 h-11 w-12 ${anim}`}
        aria-hidden="true"
      >
        <g transform={flip}>
          <ellipse cx="20" cy="20" rx="14" ry="11" fill={theme.accents[0]} stroke="#FFFFFF" strokeWidth="2.5" transform="rotate(-20 20 20)" />
          <ellipse cx="44" cy="20" rx="14" ry="11" fill={theme.accents[5]} stroke="#FFFFFF" strokeWidth="2.5" transform="rotate(20 44 20)" />
          <ellipse cx="22" cy="36" rx="10" ry="8" fill={theme.accents[1]} stroke="#FFFFFF" strokeWidth="2.2" transform="rotate(18 22 36)" />
          <ellipse cx="42" cy="36" rx="10" ry="8" fill={theme.accents[3]} stroke="#FFFFFF" strokeWidth="2.2" transform="rotate(-18 42 36)" />
          <rect x="29" y="16" width="6" height="26" rx="3" fill="#451A03" />
          <circle cx="27" cy="11" r="2" fill="#451A03" />
          <circle cx="37" cy="11" r="2" fill="#451A03" />
        </g>
      </svg>
    );
  }

  if (kind === 'hearts') {
    return (
      <svg
        viewBox="0 0 92 54"
        style={{ animationDelay: delay }}
        className={`hidden sm:block absolute ${pos} top-1/2 -translate-y-1/2 h-10 w-16 ${anim}`}
        aria-hidden="true"
      >
        <path d="M12 42 A34 34 0 0 1 80 42" fill="none" stroke="#FF6B9D" strokeWidth="6" strokeLinecap="round" />
        <path d="M19 42 A27 27 0 0 1 73 42" fill="none" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" />
        <path d="M26 42 A20 20 0 0 1 66 42" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
        <circle cx="14" cy="42" r="8" fill="#FFFFFF" stroke="#E879F9" strokeWidth="2" />
        <circle cx="78" cy="42" r="8" fill="#FFFFFF" stroke="#E879F9" strokeWidth="2" />
      </svg>
    );
  }

  if (kind === 'starry') {
    return (
      <svg
        viewBox="0 0 60 60"
        style={{ animationDelay: delay }}
        className={`hidden sm:block absolute ${pos} top-1/2 -translate-y-1/2 h-11 w-11 ${anim}`}
        aria-hidden="true"
      >
        <path
          d="M36 8 A20 20 0 1 0 50 40 A15 15 0 1 1 36 8 Z"
          fill="#FFE66D"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="23" cy="28" r="2.2" fill="#451A03" />
        <path d="M20 35 Q25 38 28 34" fill="none" stroke="#451A03" strokeWidth="2" strokeLinecap="round" />
        <polygon points="45,14 47,19 52,21 47,23 45,28 43,23 38,21 43,19" fill="#FFFFFF" />
      </svg>
    );
  }

  // candy — cute floating balloons
  return (
    <svg
      viewBox="0 0 64 66"
      style={{ animationDelay: delay }}
      className={`hidden sm:block absolute ${pos} top-1/2 -translate-y-1/2 h-12 w-11 ${anim}`}
      aria-hidden="true"
    >
      <path d="M24 38 Q22 50 30 60" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M44 42 Q44 52 38 60" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      <ellipse cx="24" cy="22" rx="14" ry="17" fill={theme.accents[side === 'left' ? 0 : 1]} stroke="#FFFFFF" strokeWidth="2.8" />
      <ellipse cx="44" cy="26" rx="12" ry="15" fill={theme.accents[side === 'left' ? 2 : 3]} stroke="#FFFFFF" strokeWidth="2.6" />
      <circle cx="19" cy="14" r="3.4" fill="#FFFFFF" fillOpacity="0.65" />
      <circle cx="40" cy="19" r="2.8" fill="#FFFFFF" fillOpacity="0.65" />
    </svg>
  );
}

function RibbonTopper({
  kind,
  theme,
  animated,
}: {
  kind: RibbonThemeKind;
  theme: RibbonTheme;
  animated: boolean;
}) {
  const cls = `pointer-events-none absolute -top-5 left-1/2 z-20 h-8 w-8 -translate-x-1/2 ${
    animated ? 'anim-ribbon-star-hop' : ''
  }`;

  if (kind === 'garden') {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <circle
            key={deg}
            cx={20 + 9 * Math.cos((deg * Math.PI) / 180)}
            cy={20 + 9 * Math.sin((deg * Math.PI) / 180)}
            r="6.2"
            fill={deg % 120 === 0 ? '#FF85C0' : '#FFFFFF'}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        ))}
        <circle cx="20" cy="20" r="7.5" fill="#FFE66D" stroke="#F59E0B" strokeWidth="1.8" />
        <circle cx="17.5" cy="19" r="1.4" fill="#451A03" />
        <circle cx="22.5" cy="19" r="1.4" fill="#451A03" />
        <path d="M17.5 22.5 Q20 25 22.5 22.5" fill="none" stroke="#451A03" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'hearts') {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M20 34 C8 25, 4 16, 10 10 C14 6, 19 8, 20 13 C21 8, 26 6, 30 10 C36 16, 32 25, 20 34 Z"
          fill="#FF4D8D"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="14" r="2.6" fill="#FFFFFF" fillOpacity="0.65" />
      </svg>
    );
  }

  if (kind === 'starry') {
    return (
      <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
        <path
          d="M26 5 A15 15 0 1 0 35 28 A11 11 0 1 1 26 5 Z"
          fill="#FEF08A"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <polygon points="31,10 32.5,13.5 36,15 32.5,16.5 31,20 29.5,16.5 26,15 29.5,13.5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (kind === 'candy') {
    return (
      <svg viewBox="0 0 44 36" className={cls} aria-hidden="true">
        <path d="M22 18 L5 7 Q1 18 5 29 Z" fill={theme.accents[2]} stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M22 18 L39 7 Q43 18 39 29 Z" fill={theme.accents[1]} stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
        <circle cx="22" cy="18" r="6.5" fill="#FFFFFF" stroke={theme.crestA} strokeWidth="2.4" />
      </svg>
    );
  }

  // bunting — smiling golden star
  return (
    <svg viewBox="0 0 40 40" className={cls} aria-hidden="true">
      <path
        d="M20 3 L24.6 13.4 L36 14.6 L27.4 22.3 L29.8 33.6 L20 27.6 L10.2 33.6 L12.6 22.3 L4 14.6 L15.4 13.4 Z"
        fill="#FFE66D"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="16.5" cy="18.5" r="1.8" fill="#451A03" />
      <circle cx="23.5" cy="18.5" r="1.8" fill="#451A03" />
      <path d="M17 22.2 Q20 25 23 22.2" fill="none" stroke="#451A03" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Slim, playful, animated storybook festoon banner between worlds.
 * Rotates through 5 distinct visual themes (bunting, garden, hearts, starry, candy).
 */
const WorldTransitionRibbon = memo(function WorldTransitionRibbon({
  nextGroupIdx,
  nextWorld,
  animated = true,
}: {
  nextGroupIdx: number;
  nextWorld: WorldConfig;
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const seamTop = groupTopPx(nextGroupIdx) + WORLD_H;
  const startLevel = nextGroupIdx * GROUP_SIZE + 1;
  const endLevel = startLevel + GROUP_SIZE - 1;
  const theme = RIBBON_THEMES[nextGroupIdx % RIBBON_THEMES.length];

  const beadPositions = [
    { x: 95, y: 49, delay: '0s' },
    { x: 195, y: 63, delay: '0.3s' },
    { x: 295, y: 71, delay: '0.6s' },
    { x: 395, y: 67, delay: '0.15s' },
    { x: 495, y: 54, delay: '0.45s' },
    { x: 945, y: 66, delay: '0.2s' },
    { x: 1045, y: 55, delay: '0.5s' },
    { x: 1145, y: 50, delay: '0.8s' },
    { x: 1245, y: 64, delay: '0.1s' },
    { x: 1345, y: 68, delay: '0.4s' },
  ];

  const floatItems = [
    { x: 135, y: 24, s: 7, delay: '0.1s' },
    { x: 265, y: 22, s: 8, delay: '0.6s' },
    { x: 385, y: 92, s: 7, delay: '1.0s' },
    { x: 465, y: 20, s: 6.5, delay: '0.4s' },
    { x: 975, y: 20, s: 7.5, delay: '0.25s' },
    { x: 1095, y: 92, s: 7, delay: '0.75s' },
    { x: 1205, y: 20, s: 8, delay: '1.2s' },
    { x: 1335, y: 94, s: 7, delay: '0.55s' },
  ];

  const leftTailPath =
    theme.tailStyle === 'round'
      ? 'M 4 12 Q 26 6 44 10 L 44 34 Q 26 38 4 32 Q 0 22 4 12 Z'
      : theme.tailStyle === 'swallow'
        ? 'M 2 6 Q 24 8 44 12 L 44 32 Q 24 36 2 38 L 15 22 Z'
        : 'M 4 10 Q 24 6 44 10 L 44 34 Q 24 38 4 34 L 16 22 Z';

  const rightTailPath =
    theme.tailStyle === 'round'
      ? 'M 40 12 Q 18 6 0 10 L 0 34 Q 18 38 40 32 Q 44 22 40 12 Z'
      : theme.tailStyle === 'swallow'
        ? 'M 42 6 Q 20 8 0 12 L 0 32 Q 20 36 42 38 L 29 22 Z'
        : 'M 40 10 Q 20 6 0 10 L 0 34 Q 20 38 40 34 L 28 22 Z';

  return (
    <div
      aria-hidden="true"
      style={{ top: `${seamTop}px` }}
      className="pointer-events-none absolute inset-x-0 z-30 flex h-[112px] sm:h-[124px] -translate-y-1/2 items-center justify-center overflow-hidden"
    >
      {/* Slim back counter-swaying pastel wave */}
      <svg
        viewBox="0 0 1440 116"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 h-full w-[108%] max-w-none -left-[4%] ${
          animated ? 'anim-ribbon-wave-b' : ''
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-back`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.c5} />
            <stop offset="50%" stopColor={theme.c3} />
            <stop offset="100%" stopColor={theme.c1} />
          </linearGradient>
        </defs>
        <path
          d={theme.backWavePath}
          fill="none"
          stroke={`url(#${uid}-back)`}
          strokeWidth="10"
          strokeOpacity="0.58"
          strokeLinecap="round"
        />
      </svg>

      {/* Main slim waving themed ribbon */}
      <svg
        viewBox="0 0 1440 116"
        preserveAspectRatio="none"
        className={`absolute inset-x-0 h-full w-[108%] max-w-none -left-[4%] ${
          animated ? 'anim-ribbon-wave-a' : ''
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-main`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.c1} />
            <stop offset="25%" stopColor={theme.c2} />
            <stop offset="50%" stopColor={theme.c3} />
            <stop offset="75%" stopColor={theme.c4} />
            <stop offset="100%" stopColor={theme.c5} />
          </linearGradient>
        </defs>

        {/* Soft luminous aura */}
        <path
          d={theme.wavePath}
          fill="none"
          stroke={`url(#${uid}-main)`}
          strokeWidth="28"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />

        {/* Crisp white sticker outline */}
        <path
          d={theme.wavePath}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="22"
          strokeLinecap="round"
        />

        {/* Slim rainbow ribbon body */}
        <path
          d={theme.wavePath}
          fill="none"
          stroke={`url(#${uid}-main)`}
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Theme-specific inner pattern */}
        {theme.kind === 'candy' && (
          <path
            d={theme.wavePath}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeDasharray="10 18"
            strokeOpacity="0.42"
            strokeLinecap="butt"
          />
        )}
        {theme.kind === 'starry' && (
          <path
            d={theme.wavePath}
            fill="none"
            stroke="#FEF9C3"
            strokeWidth="2.5"
            strokeDasharray="4 14"
            strokeLinecap="round"
          />
        )}
        {theme.kind !== 'candy' && theme.kind !== 'starry' && (
          <path
            d={theme.wavePath}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeOpacity="0.38"
            strokeLinecap="round"
            transform="translate(0 -3.5)"
          />
        )}

        {/* Theme-specific hanging charms along the slim wave */}
        {theme.kind === 'bunting' &&
          beadPositions.map((b, i) => (
            <g
              key={i}
              className={animated ? 'anim-ribbon-flag' : undefined}
              style={{ animationDelay: b.delay }}
            >
              <path
                d={`M ${b.x - 10} ${b.y + 4} L ${b.x + 10} ${b.y + 4} Q ${b.x + 2} ${b.y + 24} ${b.x} ${b.y + 25} Q ${b.x - 2} ${b.y + 24} ${b.x - 10} ${b.y + 4} Z`}
                fill={theme.accents[i % theme.accents.length]}
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>
          ))}

        {theme.kind === 'garden' &&
          beadPositions.map((b, i) => (
            <g
              key={i}
              className={animated ? 'anim-ribbon-sparkle' : undefined}
              style={{ animationDelay: b.delay }}
            >
              <circle cx={b.x} cy={b.y} r="7.5" fill={theme.accents[i % theme.accents.length]} stroke="#FFFFFF" strokeWidth="1.8" />
              <circle cx={b.x} cy={b.y} r="3" fill="#FFE66D" />
            </g>
          ))}

        {theme.kind === 'hearts' &&
          beadPositions.map((b, i) => (
            <path
              key={i}
              className={animated ? 'anim-ribbon-flag' : undefined}
              style={{ animationDelay: b.delay }}
              d={`M ${b.x} ${b.y + 18} C ${b.x - 11} ${b.y + 11}, ${b.x - 10} ${b.y + 2}, ${b.x} ${b.y + 8} C ${b.x + 10} ${b.y + 2}, ${b.x + 11} ${b.y + 11}, ${b.x} ${b.y + 18} Z`}
              fill={theme.accents[i % theme.accents.length]}
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          ))}

        {theme.kind === 'starry' &&
          beadPositions.map((b, i) => (
            <polygon
              key={i}
              className={animated ? 'anim-ribbon-sparkle' : undefined}
              style={{ animationDelay: b.delay }}
              points={`${b.x},${b.y - 8} ${b.x + 2.8},${b.y - 2.8} ${b.x + 8},${b.y} ${b.x + 2.8},${b.y + 2.8} ${b.x},${b.y + 8} ${b.x - 2.8},${b.y + 2.8} ${b.x - 8},${b.y} ${b.x - 2.8},${b.y - 2.8}`}
              fill={theme.accents[i % theme.accents.length]}
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          ))}

        {theme.kind === 'candy' &&
          beadPositions.map((b, i) => (
            <g
              key={i}
              className={animated ? 'anim-ribbon-confetti' : undefined}
              style={{ animationDelay: b.delay }}
            >
              <circle cx={b.x} cy={b.y} r="6.5" fill={theme.accents[i % theme.accents.length]} stroke="#FFFFFF" strokeWidth="1.8" />
              <circle cx={b.x - 2} cy={b.y - 2} r="2" fill="#FFFFFF" />
            </g>
          ))}

        {/* Small floating sparkles / dots around the ribbon */}
        {floatItems.map((it, i) => {
          const animClass = animated ? 'anim-ribbon-confetti' : undefined;
          const color = theme.accents[(i + 1) % theme.accents.length];
          if (i % 2 === 0) {
            return (
              <circle
                key={i}
                cx={it.x}
                cy={it.y}
                r={it.s * 0.72}
                fill={color}
                stroke="#FFFFFF"
                strokeWidth="1.5"
                className={animClass}
                style={{ animationDelay: it.delay }}
              />
            );
          }
          const s = it.s;
          const inner = s * 0.36;
          return (
            <polygon
              key={i}
              className={animClass}
              style={{ animationDelay: it.delay }}
              points={`${it.x},${it.y - s} ${it.x + inner},${it.y - inner} ${it.x + s},${it.y} ${it.x + inner},${it.y + inner} ${it.x},${it.y + s} ${it.x - inner},${it.y + inner} ${it.x - s},${it.y} ${it.x - inner},${it.y - inner}`}
              fill="#FFFFFF"
            />
          );
        })}
      </svg>

      {/* Themed animated side charms */}
      <RibbonSideCharm kind={theme.kind} side="left" theme={theme} animated={animated} />
      <RibbonSideCharm kind={theme.kind} side="right" theme={theme} animated={animated} />

      {/* Sweeping glossy shimmer */}
      {animated && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 overflow-hidden">
          <div className="anim-ribbon-shimmer h-full w-36 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </div>
      )}

      {/* Compact bubbly themed plaque with fluttering tails */}
      <div
        className={`relative flex items-center justify-center ${
          animated ? 'anim-ribbon-crest' : ''
        }`}
      >
        <svg
          viewBox="0 0 44 44"
          className={`-mr-3 h-10 w-10 sm:h-11 sm:w-11 shrink-0 ${
            animated ? 'anim-ribbon-tail-left' : ''
          }`}
          aria-hidden="true"
        >
          <path
            d={leftTailPath}
            fill={theme.crestA}
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="22" r="3" fill="#FEF08A" />
        </svg>

        <div className="relative z-10">
          <RibbonTopper kind={theme.kind} theme={theme} animated={animated} />
          <div
            style={{
              background: `linear-gradient(135deg, ${theme.crestA} 0%, ${theme.crestB} 100%)`,
            }}
            className={`relative overflow-hidden ${theme.plaqueShape} border-[3px] border-white px-4 sm:px-6 pt-2 pb-1.5 shadow-[0_5px_0_rgba(15,23,62,0.2),0_10px_18px_rgba(15,23,62,0.28),0_0_16px_rgba(255,230,109,0.5)]`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0.5 h-3 rounded-full bg-gradient-to-b from-white/45 to-transparent"
            />
            <div className="relative flex flex-col items-center text-center leading-tight">
              <span className="font-sans text-[13px] sm:text-[15px] font-extrabold tracking-wide text-white whitespace-nowrap [text-shadow:0_1.5px_0_rgba(0,0,0,0.22)]">
                Mapa {nextGroupIdx + 1} · {nextWorld.name}
              </span>
              <span className="font-mono-num text-[10px] font-extrabold text-[#FEF9C3] whitespace-nowrap">
                Níveis {startLevel}–{endLevel}
              </span>
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 44 44"
          className={`-ml-3 h-10 w-10 sm:h-11 sm:w-11 shrink-0 ${
            animated ? 'anim-ribbon-tail-right' : ''
          }`}
          aria-hidden="true"
        >
          <path
            d={rightTailPath}
            fill={theme.crestB}
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="22" r="3" fill="#FEF08A" />
        </svg>
      </div>
    </div>
  );
});

interface WorldSectionProps {
  groupIdx: number;
  world: WorldConfig;
  progress: SavedProgress;
  activeMascot: Exclude<CharacterId, 'auto'>;
  shouldMountCurrentRef: boolean;
  currentNodeRef: React.MutableRefObject<HTMLButtonElement | null>;
  onNodeClick: (level: number) => void;
}

const WorldSection = memo(function WorldSection({
  groupIdx,
  world,
  progress,
  activeMascot,
  shouldMountCurrentRef,
  currentNodeRef,
  onNodeClick,
}: WorldSectionProps) {
  const [bgFailed, setBgFailed] = useState(false);

  const points = useMemo(() => buildAscendingPoints(groupIdx), [groupIdx]);
  const startLevel = groupIdx * GROUP_SIZE + 1;
  const endLevel = startLevel + GROUP_SIZE - 1;
  const milestoneClaimed = progress.claimedMilestones.includes(endLevel);
  const currentLevel = progress.maxUnlockedLevel;

  const hasMascot = currentLevel >= startLevel && currentLevel <= endLevel;
  const mascotLevel = hasMascot ? currentLevel : -1;

  const hasPrevWorld = groupIdx > 0;
  const hasNextWorld = groupIdx < TOTAL_GROUPS - 1;

  useEffect(() => {
    setBgFailed(false);
  }, [world.bgImage]);

  return (
    <section
      data-group={groupIdx}
      style={{
        top: `${groupTopPx(groupIdx)}px`,
        height: `${WORLD_H}px`,
        background: world.fallbackGradient,
      }}
      className="absolute left-0 right-0 overflow-hidden"
    >
      {/* Joyful illustrated world backdrop */}
      {!bgFailed ? (
        <img
          src={world.bgImage}
          alt={world.name}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          style={{ filter: world.bgFilter }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: world.fallbackGradient }}
        />
      )}

      {/* Soft seamless blend gradients at top & bottom borders between worlds */}
      {hasNextWorld && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/25 to-transparent"
        />
      )}
      {hasPrevWorld && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white/25 to-transparent"
        />
      )}

      {/* Lively animated scenery elements across full screen width */}
      <WorldAmbienceLayer
        biome={world.id}
        enabled={progress.effectsEnabled}
      />

      {/* Centered road & level nodes column (transparent — zero side borders!) */}
      <div className="relative mx-auto h-full w-full max-w-[600px]">
      {/* Embedded storybook wooden signpost right inside the top-most world scenery */}
      {!hasNextWorld && (
        <div className="pointer-events-none absolute left-1/2 top-12 z-20 -translate-x-1/2 text-center">
          <div
            className={`inline-flex flex-col items-center rounded-[18px] border-2 border-[#FEF08A]/90 px-5 py-2 shadow-[0_10px_24px_rgba(0,0,0,0.28)] ${world.badgeBg}`}
          >
            <span className="font-display text-base sm:text-lg font-semibold leading-tight text-[#FFFBEB] whitespace-nowrap">
              {world.name}
            </span>
            <span className="font-mono-num text-[11px] font-medium text-[#FEF08A] whitespace-nowrap">
              Níveis {startLevel}–{endLevel}
            </span>
          </div>
        </div>
      )}

      {/* Continuous ascending sinuous SVG road (traveled path only — no dashed lines ahead) */}
      <svg
        viewBox={`0 0 ${MAP_W} ${WORLD_H}`}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Entry bridge from previous world below (only once traveled) */}
        {hasPrevWorld && points[0].level <= progress.maxUnlockedLevel && (
          <g>
            <path
              d={buildCurvedPath(START_X, WORLD_H + 10, points[0].x, points[0].y)}
              fill="none"
              stroke="rgba(25, 35, 30, 0.34)"
              strokeWidth={26}
              strokeLinecap="round"
            />
            <path
              d={buildCurvedPath(START_X, WORLD_H + 10, points[0].x, points[0].y)}
              fill="none"
              stroke={world.roadGlow}
              strokeWidth={16}
              strokeLinecap="round"
            />
            <path
              d={buildCurvedPath(START_X, WORLD_H + 10, points[0].x, points[0].y)}
              fill="none"
              stroke={world.roadSolid}
              strokeWidth={8}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Internal traveled road segments between unlocked nodes */}
        {points.slice(0, -1).map((pt, idx) => {
          const next = points[idx + 1];
          const unlocked = next.level <= progress.maxUnlockedLevel;
          if (!unlocked) return null;
          const d = buildCurvedPath(pt.x, pt.y, next.x, next.y);
          return (
            <g key={pt.level}>
              <path
                d={d}
                fill="none"
                stroke="rgba(25, 35, 30, 0.34)"
                strokeWidth={26}
                strokeLinecap="round"
              />
              <path
                d={d}
                fill="none"
                stroke={world.roadGlow}
                strokeWidth={16}
                strokeLinecap="round"
              />
              <path
                d={d}
                fill="none"
                stroke={world.roadSolid}
                strokeWidth={8}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Exit bridge to next world above (only once traveled) */}
        {hasNextWorld && endLevel + 1 <= progress.maxUnlockedLevel && (
          <g>
            <path
              d={buildCurvedPath(
                points[points.length - 1].x,
                points[points.length - 1].y,
                END_X,
                -10,
              )}
              fill="none"
              stroke="rgba(25, 35, 30, 0.34)"
              strokeWidth={26}
              strokeLinecap="round"
            />
            <path
              d={buildCurvedPath(
                points[points.length - 1].x,
                points[points.length - 1].y,
                END_X,
                -10,
              )}
              fill="none"
              stroke={world.roadGlow}
              strokeWidth={16}
              strokeLinecap="round"
            />
            <path
              d={buildCurvedPath(
                points[points.length - 1].x,
                points[points.length - 1].y,
                END_X,
                -10,
              )}
              fill="none"
              stroke={world.roadSolid}
              strokeWidth={8}
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>

      {/* Circular numbered level nodes */}
      {points.map((pt) => {
        const unlocked = pt.level <= progress.maxUnlockedLevel;
        const isCurrent = pt.level === progress.maxUnlockedLevel;
        const isMascotSpot = pt.level === mascotLevel;
        const stars = progress.levelStars[pt.level] ?? 0;
        const completed = stars > 0;
        const isMilestone = pt.isMilestone;
        const claimed = isMilestone && milestoneClaimed;

        return (
          <div
            key={pt.level}
            style={{
              left: `${(pt.x / MAP_W) * 100}%`,
              top: `${(pt.y / WORLD_H) * 100}%`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${
              isMascotSpot ? 'z-30' : 'z-20'
            }`}
          >
            <button
              ref={
                shouldMountCurrentRef && isCurrent
                  ? (el) => {
                      currentNodeRef.current = el;
                    }
                  : undefined
              }
              type="button"
              disabled={!unlocked}
              onClick={() => onNodeClick(pt.level)}
              aria-label={
                isMilestone
                  ? `Nível ${pt.level} — marco final com baú de bônus`
                  : `Nível ${pt.level}`
              }
              className={`group relative flex flex-col items-center focus-visible:outline-none ${
                unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              {isMilestone && (
                <span
                  className={`${
                    isMascotSpot ? 'mb-2.5 sm:mb-3' : 'mb-1.5'
                  } relative z-30 flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap shadow-md ${
                    claimed
                      ? 'border-[#6EE7B7] bg-[#065F46]/95 text-[#ECFDF5]'
                      : 'border-[#FEF08A] bg-[#B45309]/95 text-[#FFFBEB]'
                  }`}
                >
                  {claimed ? (
                    <>
                      <Check className="h-3 w-3" />
                      Baú resgatado
                    </>
                  ) : (
                    <>
                      <Gift className="h-3.5 w-3.5" />
                      Baú Bônus
                    </>
                  )}
                </span>
              )}

              {isMilestone ? (
                <span
                  className={`relative flex items-center justify-center transition-transform duration-150 ${
                    unlocked ? 'group-hover:scale-110 group-active:scale-95' : ''
                  }`}
                >
                  <CrystalChestSprite
                    unlocked={unlocked}
                    claimed={claimed}
                    animated={progress.effectsEnabled}
                    className={
                      isMascotSpot
                        ? 'h-[92px] w-[92px] sm:h-[110px] sm:w-[110px]'
                        : 'h-[96px] w-[96px] sm:h-[116px] sm:w-[116px]'
                    }
                  />
                  {isMascotSpot && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-9 right-0 z-20 h-[64px] w-[64px] sm:-top-11 sm:-right-1 sm:h-[78px] sm:w-[78px] select-none"
                    >
                      <WorldCharacter
                        character={activeMascot}
                        animated={progress.effectsEnabled}
                        className="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
                      />
                    </span>
                  )}
                </span>
              ) : (
                <span
                  className={`relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-[3px] transition-transform duration-150 ${
                    unlocked ? 'group-hover:scale-110 group-active:scale-95' : ''
                  } ${
                    isCurrent && progress.effectsEnabled
                      ? 'anim-world-node-pulse'
                      : ''
                  } ${
                    isCurrent
                      ? 'border-[#FFFFFF] bg-gradient-to-b from-[#FDE047] via-[#FACC15] to-[#D97706] text-[#2A1402] shadow-[0_0_24px_rgba(253,224,71,0.75),0_8px_20px_rgba(0,0,0,0.35)]'
                      : completed
                        ? 'border-[#FFFFFF] bg-gradient-to-b from-[#34D399] to-[#059669] text-white shadow-[0_7px_16px_rgba(0,0,0,0.32)]'
                        : unlocked
                          ? 'border-[#FFFFFF] bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white shadow-[0_7px_16px_rgba(0,0,0,0.32)]'
                          : 'border-white/80 bg-[#334155]/88 text-white/85 shadow-[0_6px_14px_rgba(0,0,0,0.28)]'
                  }`}
                >
                  {isMascotSpot ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[72px] w-[72px] sm:h-[90px] sm:w-[90px] -translate-x-1/2 -translate-y-1/2 select-none"
                      >
                        <WorldCharacter
                          character={activeMascot}
                          animated={progress.effectsEnabled}
                          className="h-full w-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.48)]"
                        />
                      </span>
                      <span className="font-mono-num absolute -bottom-2.5 left-1/2 z-30 -translate-x-1/2 rounded-full border-2 border-white bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] px-2.5 py-0.5 text-xs sm:text-sm font-extrabold leading-none text-[#2A1402] shadow-[0_4px_10px_rgba(0,0,0,0.42)] whitespace-nowrap">
                        {pt.level}
                      </span>
                    </>
                  ) : unlocked ? (
                    <span
                      className={`font-mono-num font-bold leading-none ${
                        pt.level >= 100
                          ? 'text-sm sm:text-base'
                          : 'text-lg sm:text-xl'
                      }`}
                    >
                      {pt.level}
                    </span>
                  ) : (
                    <span className="flex flex-col items-center leading-none">
                      <Lock className="h-3 w-3" />
                      <span className="font-mono-num mt-0.5 text-[10px] font-semibold">
                        {pt.level}
                      </span>
                    </span>
                  )}
                </span>
              )}

              {unlocked && !isMilestone && (
                <span
                  className={`${
                    isMascotSpot ? 'mt-4' : 'mt-1'
                  } relative z-20 flex items-center gap-0.5 rounded-full bg-black/55 px-1.5 py-0.5`}
                >
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-3 w-3 ${
                        stars >= s
                          ? 'fill-[#FDE047] text-[#FDE047]'
                          : 'fill-transparent text-white/40'
                      }`}
                    />
                  ))}
                </span>
              )}
            </button>
          </div>
        );
      })}
      </div>
    </section>
  );
});

export function LevelMap({
  progress,
  groupIndex,
  onChangeGroup,
  onPlayLevel,
}: LevelMapProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const currentNodeRef = useRef<HTMLButtonElement | null>(null);
  const hasCenteredRef = useRef(false);

  // Drag-to-scroll refs (mouse click-and-hold + touch drag + inertia momentum)
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    startScrollTop: number;
    lastY: number;
    lastTime: number;
    velocityY: number;
    moved: boolean;
    captured: boolean;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    startScrollTop: 0,
    lastY: 0,
    lastTime: 0,
    velocityY: 0,
    moved: false,
    captured: false,
  });
  const suppressClickRef = useRef(false);
  const inertiaRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const initialGroup = useMemo(() => {
    const g = Math.max(0, Math.min(TOTAL_GROUPS - 1, groupIndex));
    return g;
  }, [groupIndex]);

  const [visibleRange, setVisibleRange] = useState<[number, number]>(() => [
    Math.max(0, initialGroup - 1),
    Math.min(TOTAL_GROUPS - 1, initialGroup + 1),
  ]);
  const [ambientGroup, setAmbientGroup] = useState<number>(initialGroup);
  const [isDragging, setIsDragging] = useState(false);

  const currentLevel = progress.maxUnlockedLevel;
  const currentWorldEnd =
    (Math.min(TOTAL_GROUPS - 1, Math.floor((currentLevel - 1) / GROUP_SIZE)) +
      1) *
    GROUP_SIZE;
  const nextUnlockBonus = useMemo(
    () => getMilestoneUnlockBonus(currentWorldEnd),
    [currentWorldEnd],
  );

  const stopInertia = useCallback(() => {
    if (inertiaRafRef.current !== null) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = null;
    }
  }, []);

  const syncVisibleWorlds = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const st = scroller.scrollTop;
    const vh = scroller.clientHeight || 800;

    // Convert viewport vertical band to group indices (remember: group 0 is bottom!)
    const topGroup = Math.min(
      TOTAL_GROUPS - 1,
      Math.max(0, TOTAL_GROUPS - 1 - Math.floor(st / WORLD_H)),
    );
    const botGroup = Math.min(
      TOTAL_GROUPS - 1,
      Math.max(0, TOTAL_GROUPS - 1 - Math.floor((st + vh) / WORLD_H)),
    );
    const minG = Math.max(0, botGroup - 1);
    const maxG = Math.min(TOTAL_GROUPS - 1, topGroup + 1);

    setVisibleRange((prev) =>
      prev[0] === minG && prev[1] === maxG ? prev : [minG, maxG],
    );

    const midY = st + vh * 0.5;
    const centerGroup = Math.min(
      TOTAL_GROUPS - 1,
      Math.max(0, TOTAL_GROUPS - 1 - Math.floor(midY / WORLD_H)),
    );
    setAmbientGroup((prev) => (prev === centerGroup ? prev : centerGroup));
  }, []);

  // Keep parent group state quietly synced (no bar shown on screen)
  useEffect(() => {
    if (ambientGroup !== groupIndex) {
      onChangeGroup(ambientGroup);
    }
  }, [ambientGroup, groupIndex, onChangeGroup]);

  // Center viewport on the player's current level when opening the map
  useEffect(() => {
    if (hasCenteredRef.current) return;
    const scroller = scrollRef.current;
    if (!scroller) return;
    hasCenteredRef.current = true;

    const lvl = progress.maxUnlockedLevel;
    const targetG = Math.max(
      0,
      Math.min(TOTAL_GROUPS - 1, Math.floor((lvl - 1) / GROUP_SIZE)),
    );
    const idxInGroup = (lvl - 1) % GROUP_SIZE;
    const absY = groupTopPx(targetG) + nodeYInWorld(idxInGroup);
    const targetScroll = Math.max(
      0,
      Math.min(
        TOTAL_MAP_H - scroller.clientHeight,
        absY - scroller.clientHeight * 0.56,
      ),
    );
    scroller.scrollTop = targetScroll;
    syncVisibleWorlds();
  }, [progress.maxUnlockedLevel, syncVisibleWorlds]);

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      syncVisibleWorlds();
    });
  }, [syncVisibleWorlds]);

  useEffect(() => {
    return () => {
      stopInertia();
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [stopInertia]);

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      stopInertia();
      const scroller = scrollRef.current;
      if (!scroller) return;

      suppressClickRef.current = false;
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startY: e.clientY,
        startScrollTop: scroller.scrollTop,
        lastY: e.clientY,
        lastTime: performance.now(),
        velocityY: 0,
        moved: false,
        captured: false,
      };
    },
    [stopInertia],
  );

  const handlePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const scroller = scrollRef.current;
    if (!scroller) return;

    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dy) > 6) {
      d.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      if (!d.captured) {
        try {
          scroller.setPointerCapture(e.pointerId);
          d.captured = true;
        } catch {
          // Ignore if capture unsupported
        }
      }
    }

    if (d.moved) {
      e.preventDefault();
      const now = performance.now();
      const dt = Math.max(1, now - d.lastTime);
      const step = d.lastY - e.clientY;
      d.velocityY = step / dt; // px per ms
      d.lastY = e.clientY;
      d.lastTime = now;
      scroller.scrollTop = d.startScrollTop - dy;
    }
  }, []);

  const handlePointerEnd = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;
      const scroller = scrollRef.current;

      if (d.captured && scroller) {
        try {
          scroller.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }

      const wasMoved = d.moved;
      let velocity = d.velocityY * 16; // px per 16ms frame
      d.active = false;
      d.moved = false;
      d.captured = false;
      setIsDragging(false);

      // Gentle inertia coast after releasing a drag
      if (wasMoved && scroller && Math.abs(velocity) > 1.2) {
        const step = () => {
          scroller.scrollTop += velocity;
          velocity *= 0.94;
          if (Math.abs(velocity) > 0.35) {
            inertiaRafRef.current = window.requestAnimationFrame(step);
          } else {
            inertiaRafRef.current = null;
          }
        };
        inertiaRafRef.current = window.requestAnimationFrame(step);
      }

      // Reset click suppression shortly after pointerup
      if (wasMoved) {
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 50);
      }
    },
    [],
  );

  const handleNodeClick = useCallback(
    (level: number) => {
      if (suppressClickRef.current) return;
      onPlayLevel(level);
    },
    [onPlayLevel],
  );

  const renderedGroups = useMemo(() => {
    const arr: number[] = [];
    for (let g = visibleRange[0]; g <= visibleRange[1]; g++) {
      arr.push(g);
    }
    return arr;
  }, [visibleRange]);

  return (
    <div className="relative z-10 flex flex-1 min-h-0 w-full flex-col overflow-hidden">
      {/* Continuous full-bleed ascending drag-to-scroll world (1 → 1000, zero borders!) */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onWheel={stopInertia}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className={`relative flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          className="relative w-full"
          style={{ height: `${TOTAL_MAP_H}px` }}
        >
          {renderedGroups.map((g) => {
            const w = getWorldForGroup(g);
            const mascotForWorld =
              progress.characterId === 'auto'
                ? w.defaultMascot
                : progress.characterId;
            return (
              <WorldSection
                key={g}
                groupIdx={g}
                world={w}
                progress={progress}
                activeMascot={mascotForWorld}
                shouldMountCurrentRef={
                  currentLevel >= g * GROUP_SIZE + 1 &&
                  currentLevel <= (g + 1) * GROUP_SIZE
                }
                currentNodeRef={currentNodeRef}
                onNodeClick={handleNodeClick}
              />
            );
          })}
          {renderedGroups
            .filter((g) => g > 0)
            .map((g) => (
              <WorldTransitionRibbon
                key={`ribbon-${g}`}
                nextGroupIdx={g}
                nextWorld={getWorldForGroup(g)}
                animated={progress.effectsEnabled}
              />
            ))}
        </div>
      </div>

      {/* Ultra-slim floating bottom dock (safe-area aware, no heavy bar) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:flex-row sm:items-end sm:justify-between sm:px-5">
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto rounded-[14px] border border-white/35 bg-[#15243F]/68 px-2.5 py-1.5 backdrop-blur-md">
          {BONUS_ORDER.map((k) => {
            const unlocked = isBonusUnlocked(
              k,
              progress.claimedMilestones,
              progress.maxUnlockedLevel,
            );
            const unlockLvl = getBonusUnlockLevel(k);
            return (
              <div
                key={k}
                title={
                  unlocked
                    ? `${BONUS_META[k].label}: ${progress.inventory[k]}`
                    : `${BONUS_META[k].label}: desbloqueia no nível ${unlockLvl}`
                }
                className={`flex shrink-0 items-center gap-1 rounded-[8px] px-2 py-1 ${
                  unlocked ? 'bg-black/28' : 'bg-black/20 opacity-50'
                }`}
              >
                {unlocked ? (
                  <>
                    <BonusIcon kind={k} className="h-3.5 w-3.5" />
                    <span className="font-mono-num text-xs font-semibold text-[#F4F1EA]">
                      {progress.inventory[k]}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3 text-white/75" />
                    <span className="font-mono-num text-[10px] font-medium text-white/75">
                      {unlockLvl}
                    </span>
                  </>
                )}
              </div>
            );
          })}
          <span className="hidden xl:inline-flex items-center gap-1 pl-2 text-[11px] text-[#FEF08A] whitespace-nowrap">
            <Gift className="h-3.5 w-3.5" />
            {nextUnlockBonus
              ? `Nív. ${currentWorldEnd}: Desbloqueia +3 ${BONUS_META[nextUnlockBonus].label}`
              : `Nív. ${currentWorldEnd}: Bônus aleatórios!`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onPlayLevel(currentLevel)}
          className="pointer-events-auto brass-btn flex shrink-0 items-center justify-center gap-2 rounded-[16px] px-6 py-3 text-sm sm:text-base font-bold whitespace-nowrap"
        >
          <Play className="h-4 w-4 fill-current" />
          Jogar nível {currentLevel}
        </button>
      </div>
    </div>
  );
}
