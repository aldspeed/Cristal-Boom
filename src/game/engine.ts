import {
  BOARD_SIZE,
  Board,
  CellCoord,
  GEM_COLORS,
  GEM_META,
  GemColor,
  LevelConfig,
  MoveHint,
  ObjectiveProgress,
  SpecialType,
  Tile,
  VisualEffect,
} from './types';

let nextTileId = 1;

function createTile(
  color: GemColor,
  special: SpecialType = 'none',
  dropRows = 0,
  justCreated = false,
): Tile {
  return {
    id: nextTileId++,
    color,
    special,
    dropRows,
    justCreated,
  };
}

function randomColor(colorCount: number): GemColor {
  return GEM_COLORS[Math.floor(Math.random() * Math.min(colorCount, GEM_COLORS.length))];
}

function coordKey(r: number, c: number): string {
  return `${r},${c}`;
}

export function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE;
}

export function areAdjacent(a: CellCoord, b: CellCoord): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) =>
    row.map((cell) => ({
      ice: cell.ice,
      disabled: cell.disabled,
      tile: cell.tile ? { ...cell.tile } : null,
    })),
  );
}

export function swapCells(board: Board, a: CellCoord, b: CellCoord): Board {
  const next = cloneBoard(board);
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const t = next[r][c].tile;
      if (t) {
        t.dropRows = 0;
        t.justCreated = false;
      }
    }
  }
  const temp = next[a.row][a.col].tile;
  next[a.row][a.col].tile = next[b.row][b.col].tile;
  next[b.row][b.col].tile = temp;
  return next;
}

interface RawRun {
  orientation: 'h' | 'v';
  color: GemColor;
  cells: CellCoord[];
}

export interface MatchGroup {
  color: GemColor;
  cells: CellCoord[];
  spawnSpecial: SpecialType;
  maxRun: number;
  hasIntersection: boolean;
}

/**
 * Finds all horizontal and vertical runs of 3+ same-color non-prisma tiles,
 * merges intersecting same-color runs (for L/T Bomb formations), and assigns
 * the resulting special gem type.
 */
export function findMatchGroups(board: Board): MatchGroup[] {
  const runs: RawRun[] = [];

  // Horizontal runs
  for (let r = 0; r < BOARD_SIZE; r++) {
    let c = 0;
    while (c < BOARD_SIZE) {
      const tile = board[r][c].tile;
      if (!tile || tile.special === 'prisma') {
        c++;
        continue;
      }
      const color = tile.color;
      let end = c + 1;
      while (end < BOARD_SIZE) {
        const next = board[r][end].tile;
        if (!next || next.special === 'prisma' || next.color !== color) break;
        end++;
      }
      if (end - c >= 3) {
        const cells: CellCoord[] = [];
        for (let k = c; k < end; k++) cells.push({ row: r, col: k });
        runs.push({ orientation: 'h', color, cells });
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < BOARD_SIZE; c++) {
    let r = 0;
    while (r < BOARD_SIZE) {
      const tile = board[r][c].tile;
      if (!tile || tile.special === 'prisma') {
        r++;
        continue;
      }
      const color = tile.color;
      let end = r + 1;
      while (end < BOARD_SIZE) {
        const next = board[end][c].tile;
        if (!next || next.special === 'prisma' || next.color !== color) break;
        end++;
      }
      if (end - r >= 3) {
        const cells: CellCoord[] = [];
        for (let k = r; k < end; k++) cells.push({ row: k, col: c });
        runs.push({ orientation: 'v', color, cells });
      }
      r = end;
    }
  }

  if (runs.length === 0) return [];

  // Merge intersecting runs of the same color via union-find
  const parent = runs.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };

  for (let i = 0; i < runs.length; i++) {
    const setI = new Set(runs[i].cells.map((p) => coordKey(p.row, p.col)));
    for (let j = i + 1; j < runs.length; j++) {
      if (runs[i].color !== runs[j].color) continue;
      const intersects = runs[j].cells.some((p) => setI.has(coordKey(p.row, p.col)));
      if (intersects) union(i, j);
    }
  }

  const clusterMap = new Map<number, RawRun[]>();
  runs.forEach((run, idx) => {
    const root = find(idx);
    const list = clusterMap.get(root) ?? [];
    list.push(run);
    clusterMap.set(root, list);
  });

  const groups: MatchGroup[] = [];
  for (const cluster of clusterMap.values()) {
    const unique = new Map<string, CellCoord>();
    let maxRun = 0;
    let hasH = false;
    let hasV = false;
    let longestOrientation: 'h' | 'v' = 'h';

    for (const run of cluster) {
      if (run.orientation === 'h') hasH = true;
      if (run.orientation === 'v') hasV = true;
      if (run.cells.length > maxRun) {
        maxRun = run.cells.length;
        longestOrientation = run.orientation;
      }
      for (const p of run.cells) {
        unique.set(coordKey(p.row, p.col), p);
      }
    }

    const hasIntersection = hasH && hasV;
    let spawnSpecial: SpecialType = 'none';
    if (maxRun >= 5) {
      spawnSpecial = 'prisma';
    } else if (hasIntersection) {
      spawnSpecial = 'bomb';
    } else if (maxRun === 4) {
      // Orientation perpendicular/aligned with run for clear intuition
      spawnSpecial = longestOrientation === 'h' ? 'striped-h' : 'striped-v';
    }

    groups.push({
      color: cluster[0].color,
      cells: Array.from(unique.values()),
      spawnSpecial,
      maxRun,
      hasIntersection,
    });
  }

  return groups;
}

export interface ResolutionResult {
  boardAfterClear: Board;
  clearedCoords: CellCoord[];
  createdSpecials: Array<{ coord: CellCoord; color: GemColor; special: SpecialType }>;
  collectedColors: Partial<Record<GemColor, number>>;
  iceBroken: number;
  scoreDelta: number;
  effects: VisualEffect[];
  soundFlags: {
    laser: boolean;
    bomb: boolean;
    prisma: boolean;
    ice: boolean;
    specialCreated: boolean;
  };
  screenShake: boolean;
  bannerText?: string;
}

/**
 * Resolves a set of matched groups, recursively chaining any triggered special gems.
 */
export function resolveMatches(
  board: Board,
  groups: MatchGroup[],
  combo: number,
  preferredCoords: CellCoord[] = [],
): ResolutionResult {
  const next = cloneBoard(board);
  const toClear = new Set<string>();
  const specialSpawns = new Map<string, { color: GemColor; special: SpecialType }>();
  const effects: VisualEffect[] = [];
  const soundFlags = {
    laser: false,
    bomb: false,
    prisma: false,
    ice: false,
    specialCreated: false,
  };

  // Pick spawn coordinates for new special gems
  for (const g of groups) {
    if (g.spawnSpecial === 'none') continue;
    let anchor = g.cells.find((c) =>
      preferredCoords.some((p) => p.row === c.row && p.col === c.col),
    );
    if (!anchor) {
      anchor = g.cells[Math.floor(g.cells.length / 2)];
    }
    specialSpawns.set(coordKey(anchor.row, anchor.col), {
      color: g.color,
      special: g.spawnSpecial,
    });
    soundFlags.specialCreated = true;
  }

  for (const g of groups) {
    for (const c of g.cells) {
      toClear.add(coordKey(c.row, c.col));
    }
  }

  // BFS chain detonation for any special gems inside toClear
  const processedSpecials = new Set<string>();
  const queue = Array.from(toClear);

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (processedSpecials.has(key)) continue;
    const [r, c] = key.split(',').map(Number);
    const tile = next[r][c].tile;
    if (!tile || tile.special === 'none') continue;

    processedSpecials.add(key);

    if (tile.special === 'striped-h') {
      soundFlags.laser = true;
      effects.push({
        kind: 'beam-h',
        row: r,
        color: GEM_META[tile.color].glow,
        thickness: 1,
      });
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (next[r][col].disabled) continue;
        const k = coordKey(r, col);
        if (!toClear.has(k)) {
          toClear.add(k);
          queue.push(k);
        }
      }
    } else if (tile.special === 'striped-v') {
      soundFlags.laser = true;
      effects.push({
        kind: 'beam-v',
        col: c,
        color: GEM_META[tile.color].glow,
        thickness: 1,
      });
      for (let row = 0; row < BOARD_SIZE; row++) {
        if (next[row][c].disabled) continue;
        const k = coordKey(row, c);
        if (!toClear.has(k)) {
          toClear.add(k);
          queue.push(k);
        }
      }
    } else if (tile.special === 'bomb') {
      soundFlags.bomb = true;
      effects.push({
        kind: 'shockwave',
        row: r,
        col: c,
        radiusCells: 1.9,
        color: GEM_META[tile.color].glow,
      });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (inBounds(nr, nc) && !next[nr][nc].disabled) {
            const k = coordKey(nr, nc);
            if (!toClear.has(k)) {
              toClear.add(k);
              queue.push(k);
            }
          }
        }
      }
    } else if (tile.special === 'prisma') {
      soundFlags.prisma = true;
      const targetColor = tile.color;
      for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
          const t = next[row][col].tile;
          if (t && t.color === targetColor) {
            const k = coordKey(row, col);
            effects.push({
              kind: 'lightning',
              from: { row: r, col: c },
              to: { row, col },
              color: GEM_META[targetColor].glow,
            });
            if (!toClear.has(k)) {
              toClear.add(k);
              queue.push(k);
            }
          }
        }
      }
    }
  }

  return finalizeClear(
    next,
    toClear,
    specialSpawns,
    combo,
    effects,
    soundFlags,
  );
}

/**
 * Handles special-to-special swaps (including Prisma + any color gem).
 */
export function resolveSpecialSwap(
  board: Board,
  a: CellCoord,
  b: CellCoord,
  combo: number,
): ResolutionResult | null {
  const tileA = board[a.row][a.col].tile;
  const tileB = board[b.row][b.col].tile;
  if (!tileA || !tileB) return null;

  const isPrismaA = tileA.special === 'prisma';
  const isPrismaB = tileB.special === 'prisma';
  const isSpecialA = tileA.special !== 'none';
  const isSpecialB = tileB.special !== 'none';

  if (!isPrismaA && !isPrismaB && !(isSpecialA && isSpecialB)) {
    return null;
  }

  const next = cloneBoard(board);
  const toClear = new Set<string>([coordKey(a.row, a.col), coordKey(b.row, b.col)]);
  const effects: VisualEffect[] = [];
  const soundFlags = {
    laser: false,
    bomb: false,
    prisma: false,
    ice: false,
    specialCreated: false,
  };
  let bannerText: string | undefined;

  const addCell = (r: number, c: number) => {
    if (inBounds(r, c) && !next[r][c].disabled) toClear.add(coordKey(r, c));
  };

  if (isPrismaA && isPrismaB) {
    // Prisma + Prisma: Clear entire board!
    soundFlags.prisma = true;
    soundFlags.bomb = true;
    bannerText = 'Explosão Solar!';
    effects.push({
      kind: 'shockwave',
      row: b.row,
      col: b.col,
      radiusCells: 6.5,
      color: '#FDE68A',
    });
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        addCell(r, c);
      }
    }
  } else if (isPrismaA || isPrismaB) {
    soundFlags.prisma = true;
    const prismaCoord = isPrismaA ? a : b;
    const otherCoord = isPrismaA ? b : a;
    const otherTile = next[otherCoord.row][otherCoord.col].tile!;
    const targetColor = otherTile.color;
    const convertTo: SpecialType =
      otherTile.special === 'striped-h' ||
      otherTile.special === 'striped-v' ||
      otherTile.special === 'bomb'
        ? otherTile.special
        : 'none';

    if (convertTo !== 'none') {
      bannerText = convertTo === 'bomb' ? 'Chuva de Bombas!' : 'Feixe Prismático!';
    }

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const t = next[r][c].tile;
        if (t && t.color === targetColor) {
          effects.push({
            kind: 'lightning',
            from: prismaCoord,
            to: { row: r, col: c },
            color: GEM_META[targetColor].glow,
          });
          if (convertTo === 'bomb') {
            t.special = 'bomb';
          } else if (convertTo === 'striped-h' || convertTo === 'striped-v') {
            t.special = (r + c) % 2 === 0 ? 'striped-h' : 'striped-v';
          }
          addCell(r, c);
        }
      }
    }
  } else {
    const isStripedA =
      tileA.special === 'striped-h' || tileA.special === 'striped-v';
    const isStripedB =
      tileB.special === 'striped-h' || tileB.special === 'striped-v';
    const isBombA = tileA.special === 'bomb';
    const isBombB = tileB.special === 'bomb';

    if (isStripedA && isStripedB) {
      soundFlags.laser = true;
      bannerText = 'Corte Cruzado!';
      effects.push({
        kind: 'beam-h',
        row: b.row,
        color: '#FDE68A',
        thickness: 1.3,
      });
      effects.push({
        kind: 'beam-v',
        col: b.col,
        color: '#FDE68A',
        thickness: 1.3,
      });
      for (let i = 0; i < BOARD_SIZE; i++) {
        addCell(b.row, i);
        addCell(i, b.col);
      }
    } else if ((isStripedA && isBombB) || (isBombA && isStripedB)) {
      soundFlags.laser = true;
      soundFlags.bomb = true;
      bannerText = 'Corte Triplo!';
      for (let d = -1; d <= 1; d++) {
        if (inBounds(b.row + d, 0)) {
          effects.push({
            kind: 'beam-h',
            row: b.row + d,
            color: '#FCD34D',
            thickness: 1.15,
          });
          for (let c = 0; c < BOARD_SIZE; c++) addCell(b.row + d, c);
        }
        if (inBounds(0, b.col + d)) {
          effects.push({
            kind: 'beam-v',
            col: b.col + d,
            color: '#FCD34D',
            thickness: 1.15,
          });
          for (let r = 0; r < BOARD_SIZE; r++) addCell(r, b.col + d);
        }
      }
    } else if (isBombA && isBombB) {
      soundFlags.bomb = true;
      bannerText = 'Mega Explosão!';
      effects.push({
        kind: 'shockwave',
        row: b.row,
        col: b.col,
        radiusCells: 3.1,
        color: '#FDE68A',
      });
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          addCell(b.row + dr, b.col + dc);
        }
      }
    }
  }

  // Also trigger any other specials caught in the blast radius
  const processed = new Set<string>([coordKey(a.row, a.col), coordKey(b.row, b.col)]);
  const queue = Array.from(toClear);
  while (queue.length > 0) {
    const key = queue.shift()!;
    if (processed.has(key)) continue;
    const [r, c] = key.split(',').map(Number);
    const t = next[r][c].tile;
    if (!t || t.special === 'none') continue;
    processed.add(key);

    if (t.special === 'striped-h') {
      soundFlags.laser = true;
      effects.push({ kind: 'beam-h', row: r, color: GEM_META[t.color].glow });
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (next[r][col].disabled) continue;
        const k = coordKey(r, col);
        if (!toClear.has(k)) {
          toClear.add(k);
          queue.push(k);
        }
      }
    } else if (t.special === 'striped-v') {
      soundFlags.laser = true;
      effects.push({ kind: 'beam-v', col: c, color: GEM_META[t.color].glow });
      for (let row = 0; row < BOARD_SIZE; row++) {
        if (next[row][c].disabled) continue;
        const k = coordKey(row, c);
        if (!toClear.has(k)) {
          toClear.add(k);
          queue.push(k);
        }
      }
    } else if (t.special === 'bomb') {
      soundFlags.bomb = true;
      effects.push({
        kind: 'shockwave',
        row: r,
        col: c,
        radiusCells: 1.9,
        color: GEM_META[t.color].glow,
      });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (inBounds(r + dr, c + dc) && !next[r + dr][c + dc].disabled) {
            const k = coordKey(r + dr, c + dc);
            if (!toClear.has(k)) {
              toClear.add(k);
              queue.push(k);
            }
          }
        }
      }
    }
  }

  return finalizeClear(
    next,
    toClear,
    new Map(),
    combo,
    effects,
    soundFlags,
    bannerText,
  );
}

/**
 * Directly smashes a single cell using the Hammer booster.
 */
export function resolveHammerHit(board: Board, target: CellCoord): ResolutionResult {
  const next = cloneBoard(board);
  const toClear = new Set<string>([coordKey(target.row, target.col)]);
  const effects: VisualEffect[] = [];
  const soundFlags = {
    laser: false,
    bomb: false,
    prisma: false,
    ice: false,
    specialCreated: false,
  };

  const t = next[target.row][target.col].tile;
  if (t && t.special !== 'none') {
    const queue = [coordKey(target.row, target.col)];
    const processed = new Set<string>();
    while (queue.length > 0) {
      const k = queue.shift()!;
      if (processed.has(k)) continue;
      const [r, c] = k.split(',').map(Number);
      const tile = next[r][c].tile;
      if (!tile || tile.special === 'none') continue;
      processed.add(k);
      if (tile.special === 'striped-h') {
        soundFlags.laser = true;
        effects.push({ kind: 'beam-h', row: r, color: GEM_META[tile.color].glow });
        for (let col = 0; col < BOARD_SIZE; col++) {
          if (next[r][col].disabled) continue;
          const nk = coordKey(r, col);
          if (!toClear.has(nk)) {
            toClear.add(nk);
            queue.push(nk);
          }
        }
      } else if (tile.special === 'striped-v') {
        soundFlags.laser = true;
        effects.push({ kind: 'beam-v', col: c, color: GEM_META[tile.color].glow });
        for (let row = 0; row < BOARD_SIZE; row++) {
          if (next[row][c].disabled) continue;
          const nk = coordKey(row, c);
          if (!toClear.has(nk)) {
            toClear.add(nk);
            queue.push(nk);
          }
        }
      } else if (tile.special === 'bomb') {
        soundFlags.bomb = true;
        effects.push({
          kind: 'shockwave',
          row: r,
          col: c,
          radiusCells: 1.9,
          color: GEM_META[tile.color].glow,
        });
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (inBounds(r + dr, c + dc) && !next[r + dr][c + dc].disabled) {
              const nk = coordKey(r + dr, c + dc);
              if (!toClear.has(nk)) {
                toClear.add(nk);
                queue.push(nk);
              }
            }
          }
        }
      }
    }
  }

  return finalizeClear(next, toClear, new Map(), 1, effects, soundFlags);
}

/**
 * Drops a bomb at a random board position and detonates a 3x3 cluster
 * (recursively triggering any specials inside the blast radius).
 */
export function resolveRandomBomb(board: Board): {
  target: CellCoord;
  result: ResolutionResult;
} {
  const candidates: CellCoord[] = [];
  const innerCandidates: CellCoord[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c].tile) {
        candidates.push({ row: r, col: c });
        if (r >= 1 && r <= BOARD_SIZE - 2 && c >= 1 && c <= BOARD_SIZE - 2) {
          innerCandidates.push({ row: r, col: c });
        }
      }
    }
  }

  const pool = innerCandidates.length > 0 ? innerCandidates : candidates;
  const target =
    pool.length > 0
      ? pool[Math.floor(Math.random() * pool.length)]
      : { row: 3, col: 3 };

  const next = cloneBoard(board);
  const toClear = new Set<string>();
  const effects: VisualEffect[] = [
    {
      kind: 'shockwave',
      row: target.row,
      col: target.col,
      radiusCells: 2.35,
      color: '#FBBF24',
    },
  ];
  const soundFlags = {
    laser: false,
    bomb: true,
    prisma: false,
    ice: false,
    specialCreated: false,
  };

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (
        inBounds(target.row + dr, target.col + dc) &&
        !next[target.row + dr][target.col + dc].disabled
      ) {
        toClear.add(coordKey(target.row + dr, target.col + dc));
      }
    }
  }

  const processed = new Set<string>();
  const queue = Array.from(toClear);
  while (queue.length > 0) {
    const k = queue.shift()!;
    if (processed.has(k)) continue;
    const [r, c] = k.split(',').map(Number);
    const tile = next[r][c].tile;
    if (!tile || tile.special === 'none') continue;
    processed.add(k);
    if (tile.special === 'striped-h') {
      soundFlags.laser = true;
      effects.push({ kind: 'beam-h', row: r, color: GEM_META[tile.color].glow });
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (next[r][col].disabled) continue;
        const nk = coordKey(r, col);
        if (!toClear.has(nk)) {
          toClear.add(nk);
          queue.push(nk);
        }
      }
    } else if (tile.special === 'striped-v') {
      soundFlags.laser = true;
      effects.push({ kind: 'beam-v', col: c, color: GEM_META[tile.color].glow });
      for (let row = 0; row < BOARD_SIZE; row++) {
        if (next[row][c].disabled) continue;
        const nk = coordKey(row, c);
        if (!toClear.has(nk)) {
          toClear.add(nk);
          queue.push(nk);
        }
      }
    } else if (tile.special === 'bomb') {
      effects.push({
        kind: 'shockwave',
        row: r,
        col: c,
        radiusCells: 1.9,
        color: GEM_META[tile.color].glow,
      });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (inBounds(r + dr, c + dc) && !next[r + dr][c + dc].disabled) {
            const nk = coordKey(r + dr, c + dc);
            if (!toClear.has(nk)) {
              toClear.add(nk);
              queue.push(nk);
            }
          }
        }
      }
    }
  }

  return {
    target,
    result: finalizeClear(
      next,
      toClear,
      new Map(),
      1,
      effects,
      soundFlags,
      'Bomba!',
    ),
  };
}

/**
 * Zaps all gems of a chosen color (prioritizing unfulfilled objective color,
 * otherwise the most abundant color on the board) with golden lightning.
 */
export function resolveRandomPrisma(
  board: Board,
  objectives: ObjectiveProgress[] = [],
): { color: GemColor; result: ResolutionResult } {
  const counts = new Map<GemColor, number>();
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const t = board[r][c].tile;
      if (t && t.special !== 'prisma') {
        counts.set(t.color, (counts.get(t.color) ?? 0) + 1);
      }
    }
  }

  const neededObj = objectives.find(
    (o) =>
      o.type === 'color' &&
      o.color &&
      o.current < o.target &&
      (counts.get(o.color) ?? 0) > 0,
  );

  let targetColor: GemColor = 'rubi';
  if (neededObj?.color) {
    targetColor = neededObj.color;
  } else {
    let bestCount = -1;
    for (const [col, n] of counts.entries()) {
      if (n > bestCount) {
        bestCount = n;
        targetColor = col;
      }
    }
  }

  const next = cloneBoard(board);
  const toClear = new Set<string>();
  let center: CellCoord = { row: 3, col: 3 };
  let bestDist = Infinity;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (!next[r][c].disabled) {
        const d = Math.abs(r - 3.5) + Math.abs(c - 3.5);
        if (d < bestDist) {
          bestDist = d;
          center = { row: r, col: c };
        }
      }
    }
  }
  const effects: VisualEffect[] = [
    {
      kind: 'shockwave',
      row: 3.5,
      col: 3.5,
      radiusCells: 4.5,
      color: GEM_META[targetColor].glow,
    },
  ];
  const soundFlags = {
    laser: false,
    bomb: false,
    prisma: true,
    ice: false,
    specialCreated: false,
  };

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const t = next[r][c].tile;
      if (t && t.color === targetColor) {
        toClear.add(coordKey(r, c));
        effects.push({
          kind: 'lightning',
          from: center,
          to: { row: r, col: c },
          color: GEM_META[targetColor].glow,
        });
      }
    }
  }

  return {
    color: targetColor,
    result: finalizeClear(
      next,
      toClear,
      new Map(),
      1,
      effects,
      soundFlags,
      `Raio de ${GEM_META[targetColor].name}!`,
    ),
  };
}

function finalizeClear(
  board: Board,
  toClear: Set<string>,
  specialSpawns: Map<string, { color: GemColor; special: SpecialType }>,
  combo: number,
  effects: VisualEffect[],
  soundFlags: ResolutionResult['soundFlags'],
  bannerText?: string,
): ResolutionResult {
  const clearedCoords: CellCoord[] = [];
  const createdSpecials: ResolutionResult['createdSpecials'] = [];
  const collectedColors: Partial<Record<GemColor, number>> = {};
  let iceBroken = 0;

  for (const key of toClear) {
    const [r, c] = key.split(',').map(Number);
    const cell = board[r][c];
    clearedCoords.push({ row: r, col: c });

    if (cell.tile) {
      if (cell.tile.special !== 'prisma') {
        collectedColors[cell.tile.color] =
          (collectedColors[cell.tile.color] ?? 0) + 1;
      }
      effects.push({
        kind: 'burst',
        row: r,
        col: c,
        color:
          cell.tile.special === 'prisma'
            ? '#FDE68A'
            : GEM_META[cell.tile.color].shard,
        count: cell.tile.special !== 'none' ? 14 : 7,
        big: cell.tile.special !== 'none',
      });
    }

    if (cell.ice > 0) {
      cell.ice -= 1;
      iceBroken += 1;
      soundFlags.ice = true;
      effects.push({ kind: 'ice-shard', row: r, col: c });
    }

    const spawn = specialSpawns.get(key);
    if (spawn) {
      cell.tile = createTile(spawn.color, spawn.special, 0, true);
      createdSpecials.push({
        coord: { row: r, col: c },
        color: spawn.color,
        special: spawn.special,
      });
    } else {
      cell.tile = null;
    }
  }

  const basePoints = clearedCoords.length * 45;
  const iceBonus = iceBroken * 90;
  const comboMult = 1 + (combo - 1) * 0.45;
  const scoreDelta = Math.round((basePoints + iceBonus) * comboMult);
  const screenShake =
    soundFlags.bomb || soundFlags.prisma || clearedCoords.length >= 10 || combo >= 4;

  return {
    boardAfterClear: board,
    clearedCoords,
    createdSpecials,
    collectedColors,
    iceBroken,
    scoreDelta,
    effects,
    soundFlags,
    screenShake,
    bannerText,
  };
}

/**
 * Drops existing tiles down per column and spawns fresh tiles at the top.
 * Records `dropRows` so the UI can run compositor-only fall animations.
 */
export function applyGravityAndRefill(board: Board, colorCount: number): Board {
  const next = cloneBoard(board);

  for (let c = 0; c < BOARD_SIZE; c++) {
    // Collect active (non-disabled) row indices in this column from top to bottom
    const activeRows: number[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (next[r][c].disabled) {
        next[r][c].tile = null;
        continue;
      }
      activeRows.push(r);
      if (next[r][c].tile) {
        next[r][c].tile!.dropRows = 0;
        next[r][c].tile!.justCreated = false;
      }
    }

    // Shift surviving tiles downward across active rows (dropping seamlessly past holes!)
    let writeIdx = activeRows.length - 1;
    for (let i = activeRows.length - 1; i >= 0; i--) {
      const r = activeRows[i];
      const tile = next[r][c].tile;
      if (tile) {
        const destRow = activeRows[writeIdx];
        if (destRow !== r) {
          tile.dropRows = destRow - r;
          next[destRow][c].tile = tile;
          next[r][c].tile = null;
        }
        writeIdx--;
      }
    }

    // Spawn new gems into empty top active rows
    const spawnCount = writeIdx + 1;
    for (let i = writeIdx; i >= 0; i--) {
      const destRow = activeRows[i];
      next[destRow][c].tile = createTile(
        randomColor(colorCount),
        'none',
        Math.min(spawnCount + 1, 6),
        false,
      );
    }
  }

  return next;
}

/**
 * Finds all valid legal moves and scores them for smart hints.
 */
export function findAllValidMoves(
  board: Board,
  objectives: ObjectiveProgress[] = [],
): MoveHint[] {
  const moves: MoveHint[] = [];
  const neededColors = new Set<GemColor>(
    objectives
      .filter((o) => o.type === 'color' && o.color && o.current < o.target)
      .map((o) => o.color!),
  );
  const needsIce = objectives.some((o) => o.type === 'ice' && o.current < o.target);

  const testSwap = (a: CellCoord, b: CellCoord) => {
    const tA = board[a.row][a.col].tile;
    const tB = board[b.row][b.col].tile;
    if (!tA || !tB) return;

    // Any Prisma or Special+Special swap is always valid and high value
    if (
      tA.special === 'prisma' ||
      tB.special === 'prisma' ||
      (tA.special !== 'none' && tB.special !== 'none')
    ) {
      moves.push({
        from: a,
        to: b,
        priority: tA.special === 'prisma' || tB.special === 'prisma' ? 100 : 85,
      });
      return;
    }

    if (tA.color === tB.color) return;

    const swapped = swapCells(board, a, b);
    const groups = findMatchGroups(swapped);
    if (groups.length > 0) {
      let priority = 0;
      for (const g of groups) {
        priority += g.cells.length * 4;
        if (g.spawnSpecial === 'prisma') priority += 40;
        else if (g.spawnSpecial === 'bomb') priority += 26;
        else if (g.spawnSpecial !== 'none') priority += 16;
        if (neededColors.has(g.color)) priority += 10;
        if (needsIce && g.cells.some((p) => board[p.row][p.col].ice > 0)) {
          priority += 14;
        }
      }
      moves.push({ from: a, to: b, priority });
    }
  };

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (c + 1 < BOARD_SIZE) testSwap({ row: r, col: c }, { row: r, col: c + 1 });
      if (r + 1 < BOARD_SIZE) testSwap({ row: r, col: c }, { row: r + 1, col: c });
    }
  }

  moves.sort((x, y) => y.priority - x.priority);
  return moves;
}

export function findBestMove(
  board: Board,
  objectives: ObjectiveProgress[] = [],
): MoveHint | null {
  const moves = findAllValidMoves(board, objectives);
  return moves.length > 0 ? moves[0] : null;
}

/**
 * Creates a fresh 8x8 board with zero initial matches and guaranteed valid moves.
 */
export function createInitialBoard(config: LevelConfig): Board {
  const mask = config.boardMask;
  for (let attempt = 0; attempt < 25; attempt++) {
    const board: Board = Array.from({ length: BOARD_SIZE }, (_, r) =>
      Array.from({ length: BOARD_SIZE }, (_, c) => {
        const active = mask[r]?.[c] ?? true;
        return {
          ice: active ? (config.iceMap[r]?.[c] ?? 0) : 0,
          disabled: !active,
          tile: null as Tile | null,
        };
      }),
    );

    // Populate sequentially to check both horizontal and vertical streaks
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (board[r][c].disabled) continue;
        const forbidden = new Set<GemColor>();
        if (c >= 2) {
          const t1 = board[r][c - 1].tile;
          const t2 = board[r][c - 2].tile;
          if (t1 && t2 && t1.color === t2.color) forbidden.add(t1.color);
        }
        if (r >= 2) {
          const t1 = board[r - 1][c].tile;
          const t2 = board[r - 2][c].tile;
          if (t1 && t2 && t1.color === t2.color) forbidden.add(t1.color);
        }
        const candidates = GEM_COLORS.slice(0, config.colorCount).filter(
          (col) => !forbidden.has(col),
        );
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        board[r][c].tile = createTile(chosen, 'none', 0, false);
      }
    }

    if (findAllValidMoves(board).length >= 2) {
      return board;
    }
  }

  // Fallback safe deterministic board respecting mask holes
  const fallback: Board = Array.from({ length: BOARD_SIZE }, (_, r) =>
    Array.from({ length: BOARD_SIZE }, (_, c) => {
      const active = mask[r]?.[c] ?? true;
      return {
        ice: active ? (config.iceMap[r]?.[c] ?? 0) : 0,
        disabled: !active,
        tile: active
          ? createTile(
              GEM_COLORS[(r * 2 + c) % config.colorCount],
              'none',
              0,
              false,
            )
          : null,
      };
    }),
  );
  return fallback;
}

/**
 * Shuffles normal tiles' colors while keeping ice, holes, and special gems intact.
 * Guarantees zero immediate matches and at least one valid move.
 */
export function shuffleBoard(board: Board, colorCount: number): Board {
  for (let attempt = 0; attempt < 30; attempt++) {
    const next = cloneBoard(board);
    const pool: GemColor[] = [];
    const positions: CellCoord[] = [];

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (next[r][c].disabled) continue;
        const t = next[r][c].tile;
        if (t && t.special === 'none') {
          pool.push(t.color);
          positions.push({ row: r, col: c });
        }
      }
    }

    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    positions.forEach((p, idx) => {
      if (next[p.row][p.col].tile) {
        next[p.row][p.col].tile!.color = pool[idx];
        next[p.row][p.col].tile!.dropRows = 0;
        next[p.row][p.col].tile!.justCreated = true;
      }
    });

    if (
      findMatchGroups(next).length === 0 &&
      findAllValidMoves(next).length > 0
    ) {
      return next;
    }
  }

  // Fallback: regenerate fresh colors preserving ice and board shape
  const regenerated = createInitialBoard({
    level: 1,
    title: '',
    moves: 20,
    colorCount,
    starThresholds: [1000, 2000, 3000],
    objectives: [],
    iceMap: board.map((row) => row.map((cell) => cell.ice)),
    boardMask: board.map((row) => row.map((cell) => !cell.disabled)),
    shape: 'classic',
    isMilestone: false,
  });
  return regenerated;
}

export function countRemainingIce(board: Board): number {
  let total = 0;
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      total += board[r][c].ice;
    }
  }
  return total;
}
