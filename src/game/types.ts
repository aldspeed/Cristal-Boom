export const BOARD_SIZE = 8;
export const GROUP_SIZE = 20;
export const TOTAL_GROUPS = 50;
export const TOTAL_LEVELS = GROUP_SIZE * TOTAL_GROUPS; // 1000 níveis!

export type CharacterId =
  | 'auto'
  | 'raposa'
  | 'coala'
  | 'coruja'
  | 'gecko'
  | 'tartaruga'
  | 'panda'
  | 'coelho'
  | 'gato'
  | 'pinguim';

export type GemColor =
  | 'rubi'
  | 'esmeralda'
  | 'safira'
  | 'topazio'
  | 'ametista'
  | 'perola';

export const GEM_COLORS: GemColor[] = [
  'rubi',
  'esmeralda',
  'safira',
  'topazio',
  'ametista',
  'perola',
];

export const GEM_META: Record<
  GemColor,
  {
    name: string;
    primary: string;
    glow: string;
    shard: string;
  }
> = {
  rubi: {
    name: 'Rubi',
    primary: '#E11D48',
    glow: '#FB7185',
    shard: '#F43F5E',
  },
  esmeralda: {
    name: 'Esmeralda',
    primary: '#059669',
    glow: '#34D399',
    shard: '#10B981',
  },
  safira: {
    name: 'Safira',
    primary: '#2563EB',
    glow: '#60A5FA',
    shard: '#3B82F6',
  },
  topazio: {
    name: 'Topázio',
    primary: '#EAB308',
    glow: '#FEF08A',
    shard: '#FACC15',
  },
  ametista: {
    name: 'Ametista',
    primary: '#7E22CE',
    glow: '#D8B4FE',
    shard: '#9333EA',
  },
  perola: {
    name: 'Laranja',
    primary: '#EA580C',
    glow: '#FDBA74',
    shard: '#F97316',
  },
};

export type SpecialType = 'none' | 'striped-h' | 'striped-v' | 'bomb' | 'prisma';

export interface CellCoord {
  row: number;
  col: number;
}

export interface Tile {
  id: number;
  color: GemColor;
  special: SpecialType;
  dropRows: number;
  justCreated?: boolean;
}

export type BoardShapeId =
  | 'classic'
  | 'octagon'
  | 'diamond'
  | 'cross'
  | 'donut'
  | 'hourglass'
  | 'arch'
  | 'twin'
  | 'crown'
  | 'heart';

export interface Cell {
  tile: Tile | null;
  ice: number;
  disabled?: boolean;
}

export type Board = Cell[][];

export type GameState =
  | 'TITLE'
  | 'LEVEL_MAP'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type ObjectiveType = 'color' | 'ice' | 'score';

export interface LevelObjective {
  type: ObjectiveType;
  color?: GemColor;
  target: number;
}

export interface ObjectiveProgress extends LevelObjective {
  current: number;
}

export interface LevelConfig {
  level: number;
  title: string;
  moves: number;
  colorCount: number;
  starThresholds: [number, number, number];
  objectives: LevelObjective[];
  iceMap: number[][];
  boardMask: boolean[][];
  shape: BoardShapeId;
  isMilestone: boolean;
}

export interface MoveHint {
  from: CellCoord;
  to: CellCoord;
  priority: number;
}

export type VisualEffect =
  | {
      kind: 'burst';
      row: number;
      col: number;
      color: string;
      count?: number;
      big?: boolean;
    }
  | {
      kind: 'beam-h';
      row: number;
      color: string;
      thickness?: number;
    }
  | {
      kind: 'beam-v';
      col: number;
      color: string;
      thickness?: number;
    }
  | {
      kind: 'shockwave';
      row: number;
      col: number;
      radiusCells: number;
      color: string;
    }
  | {
      kind: 'lightning';
      from: CellCoord;
      to: CellCoord;
      color: string;
    }
  | {
      kind: 'ice-shard';
      row: number;
      col: number;
    };

export interface FloatingText {
  id: number;
  row: number;
  col: number;
  text: string;
  sub?: boolean;
  color?: string;
}

export type BoosterKey =
  | 'hand'
  | 'bomb'
  | 'hammer'
  | 'prism'
  | 'extraMoves'
  | 'shuffle'
  | 'hint';

export type Boosters = Record<BoosterKey, number>;

export const STARTER_BONUSES: BoosterKey[] = ['hint', 'bomb', 'hammer'];

export const BONUS_UNLOCK_ORDER: BoosterKey[] = [
  'hint',
  'bomb',
  'hammer',
  'hand',
  'shuffle',
  'extraMoves',
  'prism',
];

export interface MilestoneRewardResult {
  reward: Partial<Boosters>;
  unlockedBonus: BoosterKey | null;
  isRandom: boolean;
}

export const DEFAULT_BOOSTERS: Boosters = {
  hint: 3,
  bomb: 3,
  hammer: 3,
  hand: 0,
  shuffle: 0,
  extraMoves: 0,
  prism: 0,
};

export const MAX_LIVES = 5;
export const LIFE_REGEN_MS = 20 * 60 * 1000; // 20 minutos para repor 1 vida

export interface SavedProgress {
  highScore: number;
  maxUnlockedLevel: number;
  levelStars: Record<number, number>;
  claimedMilestones: number[];
  inventory: Boosters;
  lives: number;
  lastLifeRegenAt: number | null;
  muted: boolean;
  musicEnabled: boolean;
  volume: number;
  effectsEnabled: boolean;
  characterId: CharacterId;
  customName: string;
}
