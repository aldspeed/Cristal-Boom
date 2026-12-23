import {
  BOARD_SIZE,
  Boosters,
  GEM_COLORS,
  GROUP_SIZE,
  LevelConfig,
  LevelObjective,
  TOTAL_LEVELS,
} from './types';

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

export function getMilestoneReward(level: number): Partial<Boosters> {
  const tier = Math.max(1, Math.floor(level / GROUP_SIZE));
  return {
    hand: tier >= 5 ? 3 : 2,
    bomb: tier >= 4 ? 3 : 2,
    hammer: 2,
    prism: tier >= 2 ? 2 : 1,
    extraMoves: tier >= 3 ? 2 : 1,
    shuffle: 2,
    hint: 2,
  };
}

export function getLevelConfig(rawLevel: number): LevelConfig {
  const level = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(rawLevel)));
  const milestone = isMilestoneLevel(level);
  const groupIdx = getGroupIndex(level);
  const posInGroup = ((level - 1) % GROUP_SIZE) + 1;

  if (level === 1) {
    return {
      level: 1,
      title: 'Primeiro Corte',
      moves: 18,
      colorCount: 5,
      starThresholds: [1200, 2400, 3800],
      objectives: [
        { type: 'color', color: 'rubi', target: 14 },
        { type: 'color', color: 'esmeralda', target: 14 },
      ],
      iceMap: emptyIce(),
      isMilestone: false,
    };
  }
  if (level === 2) {
    const iceMap = rectIce(3, 2, 4, 5, 1);
    return {
      level: 2,
      title: 'Vitral Central',
      moves: 20,
      colorCount: 5,
      starThresholds: [1600, 3000, 4800],
      objectives: [{ type: 'ice', target: countIce(iceMap) }],
      iceMap,
      isMilestone: false,
    };
  }
  if (level === 3) {
    return {
      level: 3,
      title: 'Trama Dourada',
      moves: 22,
      colorCount: 5,
      starThresholds: [2000, 3600, 5400],
      objectives: [
        { type: 'color', color: 'topazio', target: 16 },
        { type: 'color', color: 'safira', target: 16 },
      ],
      iceMap: emptyIce(),
      isMilestone: false,
    };
  }

  const patterns = [
    () => emptyIce(),
    () => cornersIce(1),
    () => diamondIce(1),
    () => crossIce(1),
    () => checkerIce(),
    () => twinPillarsIce(),
    () => ringIce(),
    () => frameDoubleIce(),
    () => diagonalIce(),
  ];

  const iceMap = milestone
    ? crownMilestoneIce()
    : patterns[(level * 3 + groupIdx * 2) % patterns.length]();
  const iceCount = countIce(iceMap);
  const colorCount =
    posInGroup <= 3 && groupIdx === 0 ? 5 : level % 4 === 0 ? 5 : 6;
  const primaryColor = GEM_COLORS[(level * 2 + groupIdx) % colorCount];
  const secondaryColor = GEM_COLORS[(level * 2 + groupIdx + 2) % colorCount];

  // Smooth plateauing difficulty across levels 1..1000 so high levels remain fair and fun
  const scaled = Math.min(1, level / 300);
  const objectives: LevelObjective[] = [];
  if (milestone) {
    objectives.push({ type: 'ice', target: iceCount });
    objectives.push({
      type: 'color',
      color: primaryColor,
      target: Math.round(20 + scaled * 18),
    });
  } else if (iceCount > 0 && level % 3 === 0) {
    objectives.push({ type: 'ice', target: iceCount });
    objectives.push({
      type: 'color',
      color: primaryColor,
      target: Math.round(14 + scaled * 16),
    });
  } else if (iceCount > 0) {
    objectives.push({ type: 'ice', target: iceCount });
  } else {
    objectives.push({
      type: 'color',
      color: primaryColor,
      target: Math.round(16 + scaled * 18),
    });
    objectives.push({
      type: 'color',
      color: secondaryColor,
      target: Math.round(15 + scaled * 17),
    });
  }

  const baseStar = Math.round(1800 + Math.min(level, 400) * 18 + (milestone ? 1200 : 0));
  const title =
    level === TOTAL_LEVELS
      ? 'Coroa dos Mil Níveis'
      : milestone
        ? `Marco ${level}`
        : TITLES[(posInGroup - 1) % TITLES.length];

  return {
    level,
    title,
    moves: milestone
      ? 30 + (groupIdx >= 5 ? 2 : 0)
      : Math.max(20, Math.min(30, 22 + Math.floor(posInGroup / 4))),
    colorCount,
    starThresholds: [
      baseStar,
      Math.round(baseStar * 1.55),
      Math.round(baseStar * 2.15),
    ],
    objectives,
    iceMap,
    isMilestone: milestone,
  };
}
