import { Check, Crown, Gift, Lock, Play, Star } from 'lucide-react';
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

/**
 * Illustrated storybook treasure chest overflowing with colorful crystals
 * for milestone levels (20, 40, 60, ...).
 */
function CrystalChestIcon({
  unlocked,
  claimed,
  className = 'h-14 w-14 sm:h-16 sm:w-16',
}: {
  unlocked: boolean;
  claimed: boolean;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-wood`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#C2410C' : '#78350F'} />
          <stop offset="55%" stopColor={unlocked ? '#9A3412' : '#57280C'} />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <linearGradient id={`${uid}-lid`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={unlocked ? '#EA580C' : '#92400E'} />
          <stop offset="100%" stopColor={unlocked ? '#7C2D12' : '#451A03'} />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Soft warm glow halo behind overflowing crystals */}
      {unlocked && (
        <circle cx="40" cy="36" r="28" fill={claimed ? '#6EE7B7' : '#FEF08A'} fillOpacity="0.26" />
      )}

      {/* Open lid raised behind the crystal pile */}
      <path
        d="M14 34 C14 20 26 15 40 15 C54 15 66 20 66 34 L62 40 L18 40 Z"
        fill={`url(#${uid}-lid)`}
        stroke="#451A03"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Gold lid straps */}
      <rect x="23" y="17" width="6" height="22" rx="2" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.2" />
      <rect x="51" y="17" width="6" height="22" rx="2" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.2" />
      {/* Dark chest interior recess */}
      <rect x="17" y="34" width="46" height="12" rx="3" fill="#291205" stroke="#451A03" strokeWidth="1.6" />

      {/* Overflowing sparkling crystals! */}
      {/* Left purple amethyst crystal */}
      <polygon
        points="23,41 27,25 34,27 33,41"
        fill={unlocked ? '#C084FC' : '#7E22CE'}
        stroke="#3B0764"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon points="27,25 30,32 25,38 23,41" fill="#F3E8FF" fillOpacity="0.55" />

      {/* Back-right sapphire crystal */}
      <polygon
        points="47,41 51,22 59,28 56,41"
        fill={unlocked ? '#38BDF8' : '#1D4ED8'}
        stroke="#0F172A"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon points="51,22 53,31 48,37" fill="#E0F2FE" fillOpacity="0.58" />

      {/* Tall center ruby crystal */}
      <polygon
        points="34,42 40,18 48,26 46,42"
        fill={unlocked ? '#FB7185' : '#BE123C'}
        stroke="#4C0519"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon points="40,18 42,30 35,38" fill="#FFE4E6" fillOpacity="0.62" />

      {/* Front-left emerald diamond */}
      <polygon
        points="29,34 36,30 41,38 33,43"
        fill={unlocked ? '#34D399' : '#047857'}
        stroke="#022C22"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Front-right golden topaz gem */}
      <polygon
        points="42,34 49,30 55,37 47,43"
        fill={unlocked ? '#FDE047' : '#CA8A04'}
        stroke="#713F12"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Rounded treasure chest bottom body */}
      <path
        d="M14 40 H66 L63 63 C62.5 66 59.8 68 56.5 68 H23.5 C20.2 68 17.5 66 17 63 Z"
        fill={`url(#${uid}-wood)`}
        stroke="#451A03"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Subtle wooden plank seam */}
      <line x1="16.5" y1="53" x2="63.5" y2="53" stroke="#451A03" strokeOpacity="0.55" strokeWidth="1.8" />

      {/* Gold rim & corner brackets */}
      <rect x="13" y="38" width="54" height="6.5" rx="3" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.5" />
      <rect x="22" y="42" width="6.5" height="25.5" rx="2" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.3" />
      <rect x="51.5" y="42" width="6.5" height="25.5" rx="2" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.3" />

      {/* Front brass lock plate */}
      <rect x="33.5" y="41" width="13" height="14" rx="4" fill={`url(#${uid}-gold)`} stroke="#78350F" strokeWidth="1.6" />
      {claimed ? (
        <path
          d="M36.8 48 L39.2 50.6 L43.4 45.4"
          fill="none"
          stroke="#065F46"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <>
          <circle cx="40" cy="46.6" r="2.2" fill="#451A03" />
          <path d="M38.8 48 H41.2 L41.8 52 H38.2 Z" fill="#451A03" />
        </>
      )}

      {/* Crisp twinkling sparkle stars over crystals */}
      {unlocked && (
        <>
          <polygon points="40,9 41.6,13 45.6,14.6 41.6,16.2 40,20.2 38.4,16.2 34.4,14.6 38.4,13" fill="#FFFFFF" />
          <polygon points="22,22 23.1,24.6 25.8,25.8 23.1,26.9 22,29.6 20.9,26.9 18.2,25.8 20.9,24.6" fill="#FEF08A" />
          <polygon points="59,20 60,22.4 62.4,23.4 60,24.4 59,26.8 58,24.4 55.6,23.4 58,22.4" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

/**
 * Festive full-width storybook ribbon banner spanning the seam where one map ends
 * and the next world begins.
 */
const WorldTransitionRibbon = memo(function WorldTransitionRibbon({
  nextGroupIdx,
  nextWorld,
}: {
  nextGroupIdx: number;
  nextWorld: WorldConfig;
}) {
  const seamTop = groupTopPx(nextGroupIdx) + WORLD_H;
  const startLevel = nextGroupIdx * GROUP_SIZE + 1;
  const endLevel = startLevel + GROUP_SIZE - 1;

  return (
    <div
      aria-hidden="true"
      style={{ top: `${seamTop}px` }}
      className="pointer-events-none absolute inset-x-0 z-30 -translate-y-1/2 flex flex-col items-center"
    >
      {/* Full-width ornate festive band with gold stitching & diamond studs */}
      <div className="relative flex w-full items-center justify-center">
        <div
          className="h-5 w-full border-y-[2.5px] border-[#FEF08A] shadow-[0_6px_18px_rgba(15,23,62,0.38)]"
          style={{
            background: `linear-gradient(90deg, ${nextWorld.roadGlow} 0%, #FACC15 20%, #FFFFFF 50%, #FACC15 80%, ${nextWorld.roadGlow} 100%)`,
          }}
        >
          <div className="h-full w-full opacity-55 [background-image:repeating-linear-gradient(45deg,rgba(255,255,255,0.65)_0px,rgba(255,255,255,0.65)_8px,transparent_8px,transparent_18px)]" />
        </div>

        {/* Center swallowtail storybook scroll crest */}
        <div className="absolute flex items-center justify-center">
          {/* Left swallowtail ribbon fold */}
          <svg
            viewBox="0 0 36 44"
            className="-mr-2 h-11 w-9 shrink-0"
            aria-hidden="true"
          >
            <polygon points="0,4 36,4 36,40 0,40 12,22" fill="#B45309" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="28,36 36,36 36,44" fill="#78350F" />
          </svg>

          {/* Main decorative center nameplate */}
          <div
            className={`relative z-10 flex items-center gap-2.5 rounded-[14px] border-[3px] border-[#FEF08A] px-5 py-1.5 shadow-[0_8px_20px_rgba(0,0,0,0.42)] ${nextWorld.badgeBg}`}
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
              <polygon points="10,1 18,10 10,19 2,10" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="1.2" />
            </svg>
            <div className="flex flex-col items-center text-center leading-tight">
              <span className="font-display text-sm sm:text-base font-bold text-[#FFFBEB] whitespace-nowrap">
                Mapa {nextGroupIdx + 1} · {nextWorld.name}
              </span>
              <span className="font-mono-num text-[10px] sm:text-[11px] font-semibold text-[#FEF08A] whitespace-nowrap">
                Níveis {startLevel}–{endLevel}
              </span>
            </div>
            <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
              <polygon points="10,1 18,10 10,19 2,10" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="1.2" />
            </svg>
          </div>

          {/* Right swallowtail ribbon fold */}
          <svg
            viewBox="0 0 36 44"
            className="-ml-2 h-11 w-9 shrink-0"
            aria-hidden="true"
          >
            <polygon points="36,4 0,4 0,40 36,40 24,22" fill="#B45309" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="8,36 0,36 0,44" fill="#78350F" />
          </svg>
        </div>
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

      {/* Continuous ascending sinuous SVG road */}
      <svg
        viewBox={`0 0 ${MAP_W} ${WORLD_H}`}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Entry bridge from previous world below */}
        {hasPrevWorld && (
          <g>
            <path
              d={buildCurvedPath(START_X, WORLD_H + 10, points[0].x, points[0].y)}
              fill="none"
              stroke="rgba(25, 35, 30, 0.34)"
              strokeWidth={26}
              strokeLinecap="round"
            />
            {points[0].level <= progress.maxUnlockedLevel && (
              <path
                d={buildCurvedPath(START_X, WORLD_H + 10, points[0].x, points[0].y)}
                fill="none"
                stroke={world.roadGlow}
                strokeWidth={16}
                strokeLinecap="round"
              />
            )}
            <path
              d={buildCurvedPath(START_X, WORLD_H + 10, points[0].x, points[0].y)}
              fill="none"
              stroke={
                points[0].level <= progress.maxUnlockedLevel
                  ? world.roadSolid
                  : 'rgba(255,255,255,0.82)'
              }
              strokeWidth={points[0].level <= progress.maxUnlockedLevel ? 8 : 6}
              strokeDasharray={
                points[0].level <= progress.maxUnlockedLevel ? undefined : '10 14'
              }
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Internal road segments between the 20 nodes */}
        {points.slice(0, -1).map((pt, idx) => {
          const next = points[idx + 1];
          const d = buildCurvedPath(pt.x, pt.y, next.x, next.y);
          const unlocked = next.level <= progress.maxUnlockedLevel;
          return (
            <g key={pt.level}>
              <path
                d={d}
                fill="none"
                stroke="rgba(25, 35, 30, 0.34)"
                strokeWidth={26}
                strokeLinecap="round"
              />
              {unlocked && (
                <path
                  d={d}
                  fill="none"
                  stroke={world.roadGlow}
                  strokeWidth={16}
                  strokeLinecap="round"
                />
              )}
              <path
                d={d}
                fill="none"
                stroke={unlocked ? world.roadSolid : 'rgba(255,255,255,0.84)'}
                strokeWidth={unlocked ? 8 : 6}
                strokeDasharray={unlocked ? undefined : '10 14'}
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Exit bridge to next world above */}
        {hasNextWorld && (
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
            {endLevel + 1 <= progress.maxUnlockedLevel && (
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
            )}
            <path
              d={buildCurvedPath(
                points[points.length - 1].x,
                points[points.length - 1].y,
                END_X,
                -10,
              )}
              fill="none"
              stroke={
                endLevel + 1 <= progress.maxUnlockedLevel
                  ? world.roadSolid
                  : 'rgba(255,255,255,0.84)'
              }
              strokeWidth={endLevel + 1 <= progress.maxUnlockedLevel ? 8 : 6}
              strokeDasharray={
                endLevel + 1 <= progress.maxUnlockedLevel ? undefined : '10 14'
              }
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

              <span
                className={`relative flex items-center justify-center rounded-full border-[3px] transition-transform duration-150 ${
                  unlocked ? 'group-hover:scale-110 group-active:scale-95' : ''
                } ${
                  isMilestone
                    ? 'h-[80px] w-[80px] sm:h-[90px] sm:w-[90px]'
                    : 'h-14 w-14 sm:h-16 sm:w-16'
                } ${
                  isCurrent && !isMilestone && progress.effectsEnabled
                    ? 'anim-world-node-pulse'
                    : ''
                } ${
                  isMilestone && unlocked
                    ? 'border-[#FFFBEB] bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#B45309] text-[#2A1402] shadow-[0_0_32px_rgba(253,224,71,0.8),0_10px_22px_rgba(0,0,0,0.35)]'
                    : isMilestone
                      ? 'border-[#FEF08A]/90 bg-gradient-to-b from-[#78350F] to-[#451A03] text-[#FEF9C3] shadow-[0_8px_18px_rgba(0,0,0,0.38)]'
                      : isCurrent
                        ? 'border-[#FFFFFF] bg-gradient-to-b from-[#FDE047] via-[#FACC15] to-[#D97706] text-[#2A1402] shadow-[0_0_24px_rgba(253,224,71,0.75),0_8px_20px_rgba(0,0,0,0.35)]'
                        : completed
                          ? 'border-[#FFFFFF] bg-gradient-to-b from-[#34D399] to-[#059669] text-white shadow-[0_7px_16px_rgba(0,0,0,0.32)]'
                          : unlocked
                            ? 'border-[#FFFFFF] bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white shadow-[0_7px_16px_rgba(0,0,0,0.32)]'
                            : 'border-white/80 bg-[#334155]/88 text-white/85 shadow-[0_6px_14px_rgba(0,0,0,0.28)]'
                }`}
              >
                {isMilestone && !isMascotSpot && (
                  <Crown
                    className={`absolute -top-3.5 h-6 w-6 drop-shadow ${
                      unlocked
                        ? 'fill-[#FEF08A] text-[#92400E]'
                        : 'fill-[#FDE68A]/55 text-[#FEF9C3]'
                    }`}
                  />
                )}

                {isMascotSpot ? (
                  <>
                    {isMilestone && (
                      <CrystalChestIcon
                        unlocked={unlocked}
                        claimed={claimed}
                        className="h-14 w-14 sm:h-16 sm:w-16 opacity-60"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 select-none ${
                        isMilestone
                          ? 'h-[80px] w-[80px] sm:h-[100px] sm:w-[100px]'
                          : 'h-[72px] w-[72px] sm:h-[90px] sm:w-[90px]'
                      }`}
                    >
                      <WorldCharacter
                        character={activeMascot}
                        animated={progress.effectsEnabled}
                        className="h-full w-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.48)]"
                      />
                    </span>
                    {!isMilestone && (
                      <span className="font-mono-num absolute -bottom-2.5 left-1/2 z-30 -translate-x-1/2 rounded-full border-2 border-white bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] px-2.5 py-0.5 text-xs sm:text-sm font-extrabold leading-none text-[#2A1402] shadow-[0_4px_10px_rgba(0,0,0,0.42)] whitespace-nowrap">
                        {pt.level}
                      </span>
                    )}
                  </>
                ) : isMilestone ? (
                  <CrystalChestIcon
                    unlocked={unlocked}
                    claimed={claimed}
                    className="h-16 w-16 sm:h-[72px] sm:w-[72px]"
                  />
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
