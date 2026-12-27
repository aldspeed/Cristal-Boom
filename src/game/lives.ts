import { LIFE_REGEN_MS, MAX_LIVES } from './types';

export interface LifeRegenState {
  lives: number;
  lastLifeRegenAt: number | null;
  msToNext: number;
  changed: boolean;
}

/**
 * Calculates how many lives have regenerated since lastLifeRegenAt.
 * Preserves partial elapsed time toward the next life when regenerating fewer
 * than MAX_LIVES.
 */
export function computeRegeneratedLives(
  rawLives: number,
  rawLastRegenAt: number | null,
  now: number = Date.now(),
): LifeRegenState {
  const clamped = Number.isFinite(rawLives)
    ? Math.max(0, Math.min(MAX_LIVES, Math.floor(rawLives)))
    : MAX_LIVES;

  if (clamped >= MAX_LIVES) {
    return {
      lives: MAX_LIVES,
      lastLifeRegenAt: null,
      msToNext: 0,
      changed: rawLastRegenAt !== null || rawLives !== MAX_LIVES,
    };
  }

  // Missing or invalid/future timestamp starts a fresh 20-minute countdown
  if (
    typeof rawLastRegenAt !== 'number' ||
    !Number.isFinite(rawLastRegenAt) ||
    rawLastRegenAt <= 0 ||
    rawLastRegenAt > now
  ) {
    return {
      lives: clamped,
      lastLifeRegenAt: now,
      msToNext: LIFE_REGEN_MS,
      changed: true,
    };
  }

  const elapsed = now - rawLastRegenAt;
  const gained = Math.floor(elapsed / LIFE_REGEN_MS);

  if (gained > 0) {
    const nextLives = Math.min(MAX_LIVES, clamped + gained);
    if (nextLives >= MAX_LIVES) {
      return {
        lives: MAX_LIVES,
        lastLifeRegenAt: null,
        msToNext: 0,
        changed: true,
      };
    }
    const nextAnchor = rawLastRegenAt + gained * LIFE_REGEN_MS;
    return {
      lives: nextLives,
      lastLifeRegenAt: nextAnchor,
      msToNext: Math.max(0, LIFE_REGEN_MS - (now - nextAnchor)),
      changed: true,
    };
  }

  return {
    lives: clamped,
    lastLifeRegenAt: rawLastRegenAt,
    msToNext: Math.max(0, LIFE_REGEN_MS - elapsed),
    changed: rawLives !== clamped,
  };
}

/**
 * Safely deducts 1 life, starting the 20-minute regeneration timer if dropping
 * from MAX_LIVES or keeping the existing timer running if already regenerating.
 */
export function consumeOneLife(
  rawLives: number,
  rawLastRegenAt: number | null,
  now: number = Date.now(),
): { lives: number; lastLifeRegenAt: number | null; consumed: boolean } {
  const current = computeRegeneratedLives(rawLives, rawLastRegenAt, now);
  if (current.lives <= 0) {
    return {
      lives: 0,
      lastLifeRegenAt: current.lastLifeRegenAt,
      consumed: false,
    };
  }
  const nextLives = current.lives - 1;
  const nextAnchor =
    current.lives >= MAX_LIVES ? now : (current.lastLifeRegenAt ?? now);
  return {
    lives: nextLives,
    lastLifeRegenAt: nextAnchor,
    consumed: true,
  };
}

/**
 * Refunds 1 life (e.g. when a player rescues a defeat with +5 moves).
 */
export function refundOneLife(
  rawLives: number,
  rawLastRegenAt: number | null,
  now: number = Date.now(),
): { lives: number; lastLifeRegenAt: number | null } {
  const current = computeRegeneratedLives(rawLives, rawLastRegenAt, now);
  const nextLives = Math.min(MAX_LIVES, current.lives + 1);
  return {
    lives: nextLives,
    lastLifeRegenAt: nextLives >= MAX_LIVES ? null : current.lastLifeRegenAt,
  };
}

export function formatRegenCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
