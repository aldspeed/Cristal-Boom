import {
  Boosters,
  CharacterId,
  DEFAULT_BOOSTERS,
  SavedProgress,
} from './types';

const STORAGE_KEY = 'lapidario_match3_v2';

const VALID_CHARACTERS: CharacterId[] = [
  'auto',
  'raposa',
  'coala',
  'coruja',
  'gecko',
  'tartaruga',
  'panda',
  'coelho',
  'gato',
  'pinguim',
];

const DEFAULT_PROGRESS: SavedProgress = {
  highScore: 0,
  maxUnlockedLevel: 1,
  levelStars: {},
  claimedMilestones: [],
  inventory: { ...DEFAULT_BOOSTERS },
  muted: false,
  musicEnabled: true,
  volume: 0.8,
  effectsEnabled: true,
  characterId: 'auto',
  customName: '',
};

function sanitizeInventory(raw: unknown): Boosters {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BOOSTERS };
  const obj = raw as Partial<Record<keyof Boosters, unknown>>;
  const num = (v: unknown, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0
      ? Math.floor(v)
      : fallback;
  return {
    hand: num(obj.hand, DEFAULT_BOOSTERS.hand),
    bomb: num(obj.bomb, DEFAULT_BOOSTERS.bomb),
    hammer: num(obj.hammer, DEFAULT_BOOSTERS.hammer),
    prism: num(obj.prism, DEFAULT_BOOSTERS.prism),
    extraMoves: num(obj.extraMoves, DEFAULT_BOOSTERS.extraMoves),
    shuffle: num(obj.shuffle, DEFAULT_BOOSTERS.shuffle),
    hint: num(obj.hint, DEFAULT_BOOSTERS.hint),
  };
}

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PROGRESS, inventory: { ...DEFAULT_BOOSTERS } };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS, inventory: { ...DEFAULT_BOOSTERS } };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const charId = VALID_CHARACTERS.includes(parsed.characterId as CharacterId)
      ? (parsed.characterId as CharacterId)
      : 'auto';
    return {
      highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
      maxUnlockedLevel:
        typeof parsed.maxUnlockedLevel === 'number' && parsed.maxUnlockedLevel >= 1
          ? Math.min(1000, parsed.maxUnlockedLevel)
          : 1,
      levelStars:
        parsed.levelStars && typeof parsed.levelStars === 'object'
          ? parsed.levelStars
          : {},
      claimedMilestones: Array.isArray(parsed.claimedMilestones)
        ? parsed.claimedMilestones.filter((n): n is number => typeof n === 'number')
        : [],
      inventory: sanitizeInventory(parsed.inventory),
      muted: Boolean(parsed.muted),
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
      volume:
        typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
          ? Math.max(0, Math.min(1, parsed.volume))
          : 0.8,
      effectsEnabled:
        typeof parsed.effectsEnabled === 'boolean' ? parsed.effectsEnabled : true,
      characterId: charId,
      customName:
        typeof parsed.customName === 'string'
          ? parsed.customName.slice(0, 60)
          : '',
    };
  } catch {
    return { ...DEFAULT_PROGRESS, inventory: { ...DEFAULT_BOOSTERS } };
  }
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}
