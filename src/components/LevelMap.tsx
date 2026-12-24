import { Check, Crown, Gift, Lock, Play, Star } from 'lucide-react';
import {
  PointerEvent as ReactPointerEvent,
  memo,
  useCallback,
  useEffect,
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
      {/* Embedded storybook wooden signpost right inside the world scenery */}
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
                    <span className="font-mono-num absolute -bottom-2.5 left-1/2 z-30 -translate-x-1/2 rounded-full border-2 border-white bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] px-2.5 py-0.5 text-xs sm:text-sm font-extrabold leading-none text-[#2A1402] shadow-[0_4px_10px_rgba(0,0,0,0.42)] whitespace-nowrap">
                      {pt.level}
                    </span>
                  </>
                ) : unlocked ? (
                  <span
                    className={`font-mono-num font-bold leading-none ${
                      isMilestone
                        ? pt.level >= 1000
                          ? 'text-lg sm:text-xl'
                          : 'text-2xl sm:text-3xl'
                        : pt.level >= 100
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
