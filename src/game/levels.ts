import {
  BOARD_SIZE,
  BoardShapeId,
  BONUS_UNLOCK_ORDER,
  BoosterKey,
  Boosters,
  GEM_COLORS,
  GROUP_SIZE,
  LevelConfig,
  LevelObjective,
  MilestoneRewardResult,
  STARTER_BONUSES,
  TOTAL_LEVELS,
} from './types';

const BOARD_SHAPES: Record<BoardShapeId, string[]> = {
  classic: [
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
  ],
  octagon: [
    '01111110',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '01111110',
  ],
  diamond: [
    '00111100',
    '01111110',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '01111110',
    '00111100',
  ],
  cross: [
    '00111100',
    '00111100',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '00111100',
    '00111100',
  ],
  donut: [
    '11111111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
    '11111111',
    '11111111',
    '11111111',
  ],
  hourglass: [
    '11111111',
    '11111111',
    '01111110',
    '00111100',
    '00111100',
    '01111110',
    '11111111',
    '11111111',
  ],
  arch: [
    '01111110',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
    '11100111',
  ],
  twin: [
    '11100111',
    '11100111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11100111',
    '11100111',
  ],
  crown: [
    '11011011',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '01111110',
    '01111110',
  ],
  heart: [
    '01100110',
    '11111111',
    '11111111',
    '11111111',
    '11111111',
    '01111110',
    '00111100',
    '00011000',
  ],
};

const LEVEL_SHAPE_ROTATION: BoardShapeId[] = [
  'classic',
  'octagon',
  'diamond',
  'donut',
  'cross',
  'heart',
  'hourglass',
  'arch',
  'twin',
  'crown',
];

const MILESTONE_SHAPES: BoardShapeId[] = [
  'crown',
  'diamond',
  'heart',
  'cross',
  'octagon',
  'donut',
  'arch',
  'twin',
];

function getBoardShapeForLevel(level: number, groupIdx: number, milestone: boolean): BoardShapeId {
  if (level === 1) return 'classic';
  if (level === 2) return 'octagon';
  if (level === 3) return 'diamond';
  if (level === 4) return 'donut';
  if (level === 5) return 'cross';
  if (level === 6) return 'heart';
  if (level === 7) return 'hourglass';
  if (level === 8) return 'arch';
  if (level === 9) return 'twin';
  if (level === 10) return 'crown';
  if (milestone) {
    return MILESTONE_SHAPES[groupIdx % MILESTONE_SHAPES.length];
  }
  return LEVEL_SHAPE_ROTATION[(level - 1 + groupIdx * 3) % LEVEL_SHAPE_ROTATION.length];
}

export function buildBoardMask(shape: BoardShapeId): boolean[][] {
  const rows = BOARD_SHAPES[shape];
  return Array.from({ length: BOARD_SIZE }, (_, r) =>
    Array.from({ length: BOARD_SIZE }, (_, c) => rows[r]?.[c] === '1'),
  );
}

function applyMaskToIce(iceMap: number[][], mask: boolean[][]): number[][] {
  return Array.from({ length: BOARD_SIZE }, (_, r) =>
    Array.from({ length: BOARD_SIZE }, (_, c) => (mask[r][c] ? iceMap[r][c] : 0)),
  );
}

function emptyIce(): number[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => 0),
  );
}

function makeIce(coords: Array<[number, number, number?]>): number[][] {
  const map = emptyIce();
  for (const [r, c, layers = 1] of coords) {
    if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      map[r][c] = layers;
    }
  }
  return map;
}

function rectIce(
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  layers = 1,
): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) coords.push([r, c, layers]);
  }
  return makeIce(coords);
}

function diamondIce(layers = 1): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const dist = Math.abs(r - 3.5) + Math.abs(c - 3.5);
      if (dist <= 2.5) {
        coords.push([r, c, dist <= 1.2 ? Math.min(2, layers + 1) : layers]);
      }
    }
  }
  return makeIce(coords);
}

function crossIce(layers = 1): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let i = 1; i <= 6; i++) {
    coords.push([3, i, i === 3 || i === 4 ? Math.min(2, layers + 1) : layers]);
    coords.push([4, i, i === 3 || i === 4 ? Math.min(2, layers + 1) : layers]);
    coords.push([i, 3, layers]);
    coords.push([i, 4, layers]);
  }
  return makeIce(coords);
}

function cornersIce(layers = 1): number[][] {
  const coords: Array<[number, number, number]> = [];
  const corners = [
    [1, 1], [1, 2], [2, 1],
    [1, 5], [1, 6], [2, 6],
    [5, 1], [6, 1], [6, 2],
    [5, 6], [6, 5], [6, 6],
  ];
  for (const [r, c] of corners) coords.push([r, c, layers]);
  return makeIce(coords);
}

function ringIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      if (r === 1 || r === 6 || c === 1 || c === 6) {
        const isCorner = (r === 1 || r === 6) && (c === 1 || c === 6);
        coords.push([r, c, isCorner ? 2 : 1]);
      }
    }
  }
  return makeIce(coords);
}

function checkerIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 2; r <= 5; r++) {
    for (let c = 1; c <= 6; c++) {
      if ((r + c) % 2 === 0) {
        coords.push([r, c, r === 3 || r === 4 ? 2 : 1]);
      }
    }
  }
  return makeIce(coords);
}

function twinPillarsIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 1; r <= 6; r++) {
    coords.push([r, 2, r >= 3 && r <= 4 ? 2 : 1]);
    coords.push([r, 5, r >= 3 && r <= 4 ? 2 : 1]);
  }
  return makeIce(coords);
}

function frameDoubleIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 2; r <= 5; r++) {
    for (let c = 2; c <= 5; c++) {
      coords.push([r, c, r >= 3 && r <= 4 && c >= 3 && c <= 4 ? 2 : 1]);
    }
  }
  return makeIce(coords);
}

function crownMilestoneIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      const border = r === 1 || r === 6 || c === 1 || c === 6;
      const center = r >= 3 && r <= 4 && c >= 3 && c <= 4;
      if (border) coords.push([r, c, 1]);
      else if (center) coords.push([r, c, 2]);
    }
  }
  return makeIce(coords);
}

function diagonalIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let i = 1; i <= 6; i++) {
    coords.push([i, i, i === 3 || i === 4 ? 2 : 1]);
    coords.push([i, 7 - i, i === 3 || i === 4 ? 2 : 1]);
  }
  return makeIce(coords);
}

function countIce(map: number[][]): number {
  let total = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) total += map[r][c];
  }
  return total;
}

const TITLES = [
  'Primeiro Corte',
  'Vitral Central',
  'Trama Dourada',
  'Quatro Cantos',
  'Diamante de Gelo',
  'Coroa Real',
  'Cruz de Cristal',
  'Mosaico Real',
  'Colunas Gêmeas',
  'Anel do Artesão',
  'Relíquia Facetada',
  'Câmara Lapidada',
  'Selo Esmeralda',
  'Prisma Antigo',
  'Altar de Safira',
  'Escada de Luz',
  'Vértice de Rubi',
  'Trono de Topázio',
  'Salão da Pérola',
  'Grande Lapidação',
];

export function isMilestoneLevel(level: number): boolean {
  return level > 0 && level % GROUP_SIZE === 0;
}

export function getGroupIndex(level: number): number {
  return Math.max(0, Math.floor((Math.min(TOTAL_LEVELS, level) - 1) / GROUP_SIZE));
}

const LOCKED_BONUS_ORDER: BoosterKey[] = BONUS_UNLOCK_ORDER.filter(
  (k) => !STARTER_BONUSES.includes(k),
);

export function getBonusUnlockLevel(key: BoosterKey): number {
  if (STARTER_BONUSES.includes(key)) return 0;
  const idx = LOCKED_BONUS_ORDER.indexOf(key);
  return idx >= 0 ? (idx + 1) * GROUP_SIZE : GROUP_SIZE;
}

export function isBonusUnlocked(
  key: BoosterKey,
  claimedMilestones: number[],
  maxUnlockedLevel: number,
): boolean {
  if (STARTER_BONUSES.includes(key)) return true;
  const unlockLevel = getBonusUnlockLevel(key);
  return (
    claimedMilestones.includes(unlockLevel) || maxUnlockedLevel > unlockLevel
  );
}

export function getMilestoneUnlockBonus(level: number): BoosterKey | null {
  const tier = Math.max(1, Math.floor(level / GROUP_SIZE));
  if (tier >= 1 && tier <= LOCKED_BONUS_ORDER.length) {
    return LOCKED_BONUS_ORDER[tier - 1];
  }
  return null;
}

export function getMilestoneReward(level: number): Partial<Boosters> {
  const unlockBonus = getMilestoneUnlockBonus(level);
  if (unlockBonus) {
    return { [unlockBonus]: 3 };
  }
  return {};
}

export function rollMilestoneReward(level: number): MilestoneRewardResult {
  const tier = Math.max(1, Math.floor(level / GROUP_SIZE));
  const unlockBonus = getMilestoneUnlockBonus(level);
  if (unlockBonus) {
    return {
      reward: { [unlockBonus]: 3 },
      unlockedBonus: unlockBonus,
      isRandom: false,
    };
  }

  // All bonuses unlocked: award random bonuses every world milestone
  const rolls = tier >= 20 ? 6 : tier >= 12 ? 5 : 4;
  const reward: Partial<Boosters> = {};
  for (let i = 0; i < rolls; i++) {
    const key =
      BONUS_UNLOCK_ORDER[Math.floor(Math.random() * BONUS_UNLOCK_ORDER.length)];
    reward[key] = (reward[key] ?? 0) + 1;
  }
  return {
    reward,
    unlockedBonus: null,
    isRandom: true,
  };
}

function smallDiamondIce(): number[][] {
  return makeIce([
    [2, 3, 1], [2, 4, 1],
    [3, 2, 1], [3, 3, 1], [3, 4, 1], [3, 5, 1],
    [4, 2, 1], [4, 3, 1], [4, 4, 1], [4, 5, 1],
    [5, 3, 1], [5, 4, 1],
  ]);
}

function gentleCrossIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let i = 2; i <= 5; i++) {
    coords.push([3, i, 1]);
    coords.push([4, i, 1]);
    coords.push([i, 3, 1]);
    coords.push([i, 4, 1]);
  }
  return makeIce(coords);
}

function ringSingleIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 1; r <= 6; r++) {
    for (let c = 1; c <= 6; c++) {
      if (r === 1 || r === 6 || c === 1 || c === 6) {
        coords.push([r, c, 1]);
      }
    }
  }
  return makeIce(coords);
}

function frameSingleIce(): number[][] {
  const coords: Array<[number, number, number]> = [];
  for (let r = 2; r <= 5; r++) {
    for (let c = 2; c <= 5; c++) {
      coords.push([r, c, 1]);
    }
  }
  return makeIce(coords);
}

export function getLevelConfig(rawLevel: number): LevelConfig {
  const level = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(rawLevel)));
  const milestone = isMilestoneLevel(level);
  const groupIdx = getGroupIndex(level);
  const posInGroup = ((level - 1) % GROUP_SIZE) + 1;

  // Hand-tuned welcoming opening levels (very easy & fun) with immediate shape variety
  if (level === 1) {
    const shape: BoardShapeId = 'classic';
    const boardMask = buildBoardMask(shape);
    return {
      level: 1,
      title: 'Primeiro Corte',
      moves: 26,
      colorCount: 4,
      starThresholds: [900, 1700, 2600],
      objectives: [
        { type: 'color', color: 'rubi', target: 10 },
        { type: 'color', color: 'esmeralda', target: 10 },
      ],
      iceMap: emptyIce(),
      boardMask,
      shape,
      isMilestone: false,
    };
  }
  if (level === 2) {
    const shape: BoardShapeId = 'octagon';
    const boardMask = buildBoardMask(shape);
    const iceMap = applyMaskToIce(rectIce(3, 3, 4, 4, 1), boardMask);
    return {
      level: 2,
      title: 'Vitral Central',
      moves: 26,
      colorCount: 4,
      starThresholds: [1000, 1850, 2800],
      objectives: [{ type: 'ice', target: countIce(iceMap) }],
      iceMap,
      boardMask,
      shape,
      isMilestone: false,
    };
  }
  if (level === 3) {
    const shape: BoardShapeId = 'diamond';
    const boardMask = buildBoardMask(shape);
    return {
      level: 3,
      title: 'Trama Dourada',
      moves: 26,
      colorCount: 4,
      starThresholds: [1100, 2000, 3000],
      objectives: [
        { type: 'color', color: 'topazio', target: 12 },
        { type: 'color', color: 'safira', target: 12 },
      ],
      iceMap: emptyIce(),
      boardMask,
      shape,
      isMilestone: false,
    };
  }

  // Smooth multi-tier progression from level 4 to 1000:
  // Tier 0 (1–20): Bem facinho (4–5 colors, no double ice, generous moves)
  // Tier 1 (21–40): Fácil (5 colors, light single-layer ice)
  // Tier 2 (41–100): Médio-leve (5–6 colors, classic patterns)
  // Tier 3 (101–200): Intermediário (mostly 6 colors, double-layer patterns)
  // Tier 4 (201–500): Desafiador (6 colors, denser ice + dual objectives)
  // Tier 5 (501–1000): Mestre (6 colors, tight tactical moves & rich ice)
  const tier =
    level <= 20
      ? 0
      : level <= 40
        ? 1
        : level <= 100
          ? 2
          : level <= 200
            ? 3
            : level <= 500
              ? 4
              : 5;

  const patternsByTier: Array<Array<() => number[][]>> = [
    [
      () => emptyIce(),
      () => rectIce(3, 2, 4, 5, 1),
      () => rectIce(2, 3, 5, 4, 1),
      () => emptyIce(),
      () => smallDiamondIce(),
    ],
    [
      () => emptyIce(),
      () => smallDiamondIce(),
      () => cornersIce(1),
      () => gentleCrossIce(),
      () => frameSingleIce(),
    ],
    [
      () => emptyIce(),
      () => cornersIce(1),
      () => diamondIce(1),
      () => crossIce(1),
      () => ringSingleIce(),
      () => twinPillarsIce(),
    ],
    [
      () => cornersIce(1),
      () => diamondIce(1),
      () => crossIce(1),
      () => checkerIce(),
      () => twinPillarsIce(),
      () => ringIce(),
      () => frameDoubleIce(),
      () => diagonalIce(),
    ],
    [
      () => diamondIce(1),
      () => crossIce(1),
      () => checkerIce(),
      () => twinPillarsIce(),
      () => ringIce(),
      () => frameDoubleIce(),
      () => diagonalIce(),
    ],
    [
      () => checkerIce(),
      () => twinPillarsIce(),
      () => ringIce(),
      () => frameDoubleIce(),
      () => diagonalIce(),
      () => crownMilestoneIce(),
    ],
  ];

  const shape = getBoardShapeForLevel(level, groupIdx, milestone);
  const boardMask = buildBoardMask(shape);
  const tierPatterns = patternsByTier[tier];
  const rawIceMap = milestone
    ? tier === 0
      ? smallDiamondIce()
      : tier === 1
        ? frameSingleIce()
        : crownMilestoneIce()
    : tierPatterns[(level * 3 + groupIdx * 2) % tierPatterns.length]();
  const iceMap = applyMaskToIce(rawIceMap, boardMask);

  const iceCount = countIce(iceMap);

  const colorCount =
    tier === 0
      ? level <= 6
        ? 4
        : 5
      : tier === 1
        ? level % 5 === 0
          ? 6
          : 5
        : tier === 2
          ? level % 3 === 0
            ? 5
            : 6
          : tier === 3
            ? level % 5 === 0
              ? 5
              : 6
            : 6;

  const primaryColor = GEM_COLORS[(level * 2 + groupIdx) % colorCount];
  const secondaryColor = GEM_COLORS[(level * 2 + groupIdx + 2) % colorCount];

  // Difficulty scale 0 → 1 across levels 1..1000
  const scaled = Math.min(1, (level - 1) / 999);
  const earlyScaled = Math.min(1, level / 120);

  const objectives: LevelObjective[] = [];
  if (milestone) {
    objectives.push({ type: 'ice', target: iceCount });
    if (tier >= 1) {
      objectives.push({
        type: 'color',
        color: primaryColor,
        target: Math.round(12 + earlyScaled * 12 + scaled * 16),
      });
    }
  } else if (tier === 0) {
    // Keep World 1 delightfully easy with single simple objectives
    if (iceCount > 0) {
      objectives.push({ type: 'ice', target: iceCount });
    } else {
      objectives.push({
        type: 'color',
        color: primaryColor,
        target: Math.round(10 + (level / 20) * 6),
      });
      objectives.push({
        type: 'color',
        color: secondaryColor,
        target: Math.round(9 + (level / 20) * 6),
      });
    }
  } else if (iceCount > 0 && ((tier >= 4 && level % 2 === 0) || level % 3 === 0)) {
    objectives.push({ type: 'ice', target: iceCount });
    objectives.push({
      type: 'color',
      color: primaryColor,
      target: Math.round(11 + earlyScaled * 10 + scaled * 14),
    });
  } else if (iceCount > 0) {
    objectives.push({ type: 'ice', target: iceCount });
  } else {
    objectives.push({
      type: 'color',
      color: primaryColor,
      target: Math.round(14 + earlyScaled * 10 + scaled * 16),
    });
    objectives.push({
      type: 'color',
      color: secondaryColor,
      target: Math.round(13 + earlyScaled * 10 + scaled * 15),
    });
  }

  // Generous moves early, gradually tighter on higher worlds while remaining fair
  const moves = milestone
    ? Math.max(24, 30 - tier)
    : tier === 0
      ? Math.max(24, 28 - Math.floor(posInGroup / 6))
      : tier === 1
        ? Math.max(22, 26 - (posInGroup % 3))
        : tier === 2
          ? Math.max(21, 25 - (posInGroup % 4))
          : tier === 3
            ? Math.max(20, 24 - (posInGroup % 4))
            : tier === 4
              ? Math.max(19, 23 - (posInGroup % 4))
              : Math.max(18, 22 - (posInGroup % 4));

  const baseStar = Math.round(
    1100 + Math.min(level, 100) * 14 + Math.max(0, level - 100) * 5 + (milestone ? 500 + tier * 250 : 0),
  );
  const title =
    level === TOTAL_LEVELS
      ? 'Coroa dos Mil Níveis'
      : milestone
        ? `Marco ${level}`
        : TITLES[(posInGroup - 1) % TITLES.length];

  return {
    level,
    title,
    moves,
    colorCount,
    starThresholds: [
      baseStar,
      Math.round(baseStar * 1.55),
      Math.round(baseStar * 2.15),
    ],
    objectives,
    iceMap,
    boardMask,
    shape,
    isMilestone: milestone,
  };
}
