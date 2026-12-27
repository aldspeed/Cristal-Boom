import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  BoosterKey,
  Boosters,
  DEFAULT_BOOSTERS,
  SavedProgress,
} from '../game/types';

export type AuthProviderKind = 'google' | 'facebook';

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string;
  provider: AuthProviderKind;
  highScore: number;
  maxUnlockedLevel: number;
  totalStars: number;
}

export function detectProvider(user: User): AuthProviderKind {
  const hasFb = user.providerData.some((p) =>
    p.providerId.toLowerCase().includes('facebook'),
  );
  return hasFb ? 'facebook' : 'google';
}

export function computeTotalStars(levelStars: Record<number, number>): number {
  return Object.values(levelStars).reduce(
    (sum, s) => sum + (Number.isFinite(s) ? Math.min(3, Math.max(0, Math.floor(s))) : 0),
    0,
  );
}

function sanitizeLevelStars(raw: unknown): Record<number, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<number, number> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const lvl = Number(k);
    if (
      Number.isInteger(lvl) &&
      lvl >= 1 &&
      lvl <= 5000 &&
      typeof v === 'number' &&
      Number.isFinite(v)
    ) {
      out[lvl] = Math.min(3, Math.max(0, Math.floor(v)));
    }
  }
  return out;
}

function sanitizeInventory(raw: unknown): Boosters {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_BOOSTERS };
  const src = raw as Partial<Record<BoosterKey, unknown>>;
  const clamp = (v: unknown, fb: number) =>
    typeof v === 'number' && Number.isFinite(v)
      ? Math.min(9999, Math.max(0, Math.floor(v)))
      : fb;
  return {
    hand: clamp(src.hand, DEFAULT_BOOSTERS.hand),
    bomb: clamp(src.bomb, DEFAULT_BOOSTERS.bomb),
    hammer: clamp(src.hammer, DEFAULT_BOOSTERS.hammer),
    prism: clamp(src.prism, DEFAULT_BOOSTERS.prism),
    extraMoves: clamp(src.extraMoves, DEFAULT_BOOSTERS.extraMoves),
    shuffle: clamp(src.shuffle, DEFAULT_BOOSTERS.shuffle),
    hint: clamp(src.hint, DEFAULT_BOOSTERS.hint),
  };
}

/**
 * Merges local and cloud progression so players keep their furthest levels,
 * best star counts, highest scores, and claimed milestone chests.
 */
export function mergeProgress(
  local: SavedProgress,
  cloud: Partial<SavedProgress> | null,
): SavedProgress {
  if (!cloud) return local;
  const mergedStars: Record<number, number> = { ...local.levelStars };
  const cloudStars = sanitizeLevelStars(cloud.levelStars);
  for (const [k, v] of Object.entries(cloudStars)) {
    const lvl = Number(k);
    mergedStars[lvl] = Math.max(mergedStars[lvl] ?? 0, v);
  }
  const claimedSet = new Set<number>([
    ...local.claimedMilestones,
    ...(Array.isArray(cloud.claimedMilestones)
      ? cloud.claimedMilestones.filter((n): n is number => typeof n === 'number')
      : []),
  ]);
  const cloudInv = cloud.inventory ? sanitizeInventory(cloud.inventory) : null;
  const maxLevel = Math.max(
    local.maxUnlockedLevel,
    typeof cloud.maxUnlockedLevel === 'number' ? cloud.maxUnlockedLevel : 1,
  );
  // Prefer cloud inventory if cloud has equal or higher progression, else local
  const useCloudInv =
    cloudInv &&
    (typeof cloud.maxUnlockedLevel === 'number'
      ? cloud.maxUnlockedLevel >= local.maxUnlockedLevel
      : false);

  return {
    highScore: Math.max(
      local.highScore,
      typeof cloud.highScore === 'number' ? cloud.highScore : 0,
    ),
    maxUnlockedLevel: maxLevel,
    levelStars: mergedStars,
    claimedMilestones: Array.from(claimedSet).slice(0, 200),
    inventory: useCloudInv ? cloudInv : { ...local.inventory },
    lives: local.lives,
    lastLifeRegenAt: local.lastLifeRegenAt,
    muted: local.muted,
    musicEnabled: local.musicEnabled,
    volume: local.volume,
    effectsEnabled: local.effectsEnabled,
    characterId: local.characterId,
    customName: local.customName,
  };
}

export async function loadCloudProgress(
  uid: string,
): Promise<Partial<SavedProgress> | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      highScore: typeof data.highScore === 'number' ? data.highScore : 0,
      maxUnlockedLevel:
        typeof data.maxUnlockedLevel === 'number' ? data.maxUnlockedLevel : 1,
      levelStars: sanitizeLevelStars(data.levelStars),
      claimedMilestones: Array.isArray(data.claimedMilestones)
        ? data.claimedMilestones.filter((n): n is number => typeof n === 'number')
        : [],
      inventory: sanitizeInventory(data.inventory),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncCloudProgress(
  user: User,
  progress: SavedProgress,
): Promise<void> {
  const uid = user.uid;
  const provider = detectProvider(user);
  const totalStars = computeTotalStars(progress.levelStars);

  // Convert numeric keys cleanly for Firestore map
  const levelStarsMap: Record<string, number> = {};
  Object.entries(progress.levelStars).forEach(([k, v]) => {
    if (Number.isInteger(Number(k)) && v > 0) {
      levelStarsMap[k] = Math.min(3, Math.max(1, Math.floor(v)));
    }
  });

  const userPayload = {
    uid,
    highScore: Math.min(100000000, Math.max(0, Math.floor(progress.highScore))),
    maxUnlockedLevel: Math.min(
      5000,
      Math.max(1, Math.floor(progress.maxUnlockedLevel)),
    ),
    totalStars: Math.min(15000, Math.max(0, totalStars)),
    levelStars: levelStarsMap,
    claimedMilestones: progress.claimedMilestones
      .filter((n) => Number.isInteger(n))
      .slice(0, 200),
    inventory: sanitizeInventory(progress.inventory),
    provider,
    updatedAt: serverTimestamp(),
  };

  const displayName = (
    progress.customName.trim() ||
    user.displayName ||
    user.email?.split('@')[0] ||
    'Jogador'
  )
    .trim()
    .slice(0, 60);
  const photoURL = (user.photoURL || '').slice(0, 500);

  const leaderboardPayload = {
    uid,
    displayName: displayName.length > 0 ? displayName : 'Jogador',
    photoURL,
    provider,
    highScore: userPayload.highScore,
    maxUnlockedLevel: userPayload.maxUnlockedLevel,
    totalStars: userPayload.totalStars,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid), userPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }

  try {
    await setDoc(doc(db, 'leaderboard', uid), leaderboardPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leaderboard/${uid}`);
  }
}

function mapLeaderboardDoc(id: string, d: Record<string, unknown>): LeaderboardEntry {
  return {
    uid: String(d.uid || id),
    displayName: String(d.displayName || 'Jogador'),
    photoURL: String(d.photoURL || ''),
    provider: d.provider === 'facebook' ? 'facebook' : 'google',
    highScore: typeof d.highScore === 'number' ? d.highScore : 0,
    maxUnlockedLevel:
      typeof d.maxUnlockedLevel === 'number' ? d.maxUnlockedLevel : 1,
    totalStars: typeof d.totalStars === 'number' ? d.totalStars : 0,
  };
}

async function fetchLeaderboardByProvider(
  provider: AuthProviderKind,
  maxItems = 50,
): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('provider', '==', provider),
      limit(Math.min(100, Math.max(1, maxItems))),
    );
    const snap = await getDocs(q);
    const list: LeaderboardEntry[] = [];
    snap.forEach((docSnap) => {
      list.push(mapLeaderboardDoc(docSnap.id, docSnap.data()));
    });
    return sortLeaderboard(list);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchGoogleLeaderboard(): Promise<LeaderboardEntry[]> {
  return fetchLeaderboardByProvider('google', 50);
}

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  const [googleRes, fbRes] = await Promise.allSettled([
    fetchLeaderboardByProvider('google', 50),
    fetchLeaderboardByProvider('facebook', 50),
  ]);

  if (googleRes.status === 'rejected' && fbRes.status === 'rejected') {
    throw googleRes.reason;
  }

  const map = new Map<string, LeaderboardEntry>();
  if (googleRes.status === 'fulfilled') {
    for (const entry of googleRes.value) map.set(entry.uid, entry);
  }
  if (fbRes.status === 'fulfilled') {
    for (const entry of fbRes.value) map.set(entry.uid, entry);
  }
  return sortLeaderboard(Array.from(map.values()));
}

export async function fetchFacebookAndFriendsLeaderboard(
  uid: string,
): Promise<{ entries: LeaderboardEntry[]; friendIds: string[] }> {
  const friendsPath = `users/${uid}/friends`;
  let friendIds: string[] = [];
  let friendsError: unknown = null;

  try {
    const fSnap = await getDocs(query(collection(db, friendsPath), limit(100)));
    friendIds = fSnap.docs.map((d) => d.id);
  } catch (error) {
    friendsError = error;
    console.warn('[Ranking] Could not list friends subcollection:', error);
  }

  const map = new Map<string, LeaderboardEntry>();

  // 1) Players connected via Facebook
  try {
    const fbEntries = await fetchLeaderboardByProvider('facebook', 50);
    for (const entry of fbEntries) map.set(entry.uid, entry);
  } catch (error) {
    console.warn('[Ranking] Could not list Facebook leaderboard entries:', error);
  }

  // 2) Explicitly added friends + self (direct document reads)
  const idsToFetch = Array.from(new Set([uid, ...friendIds])).slice(0, 30);
  await Promise.all(
    idsToFetch.map(async (fId) => {
      if (map.has(fId)) return;
      try {
        const s = await getDoc(doc(db, 'leaderboard', fId));
        if (s.exists()) {
          map.set(s.id, mapLeaderboardDoc(s.id, s.data()));
        }
      } catch (error) {
        console.warn('[Ranking] Could not read leaderboard entry:', fId, error);
      }
    }),
  );

  // Surface error only if we couldn't load anything at all
  if (map.size === 0 && friendsError) {
    throw friendsError;
  }

  return {
    entries: sortLeaderboard(Array.from(map.values())),
    friendIds,
  };
}

export async function addFriendByUid(
  ownerUid: string,
  friendUidRaw: string,
): Promise<'added' | 'already_added' | 'not_found' | 'self' | 'invalid'> {
  const friendUid = friendUidRaw.trim();
  if (!friendUid || !/^[a-zA-Z0-9_-]{4,128}$/.test(friendUid)) {
    return 'invalid';
  }
  if (friendUid === ownerUid) return 'self';

  try {
    const existingLink = await getDoc(
      doc(db, 'users', ownerUid, 'friends', friendUid),
    );
    if (existingLink.exists()) return 'already_added';
  } catch {
    // Proceed to check profile and create link
  }

  try {
    const profileSnap = await getDoc(doc(db, 'leaderboard', friendUid));
    if (!profileSnap.exists()) return 'not_found';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `leaderboard/${friendUid}`);
  }

  try {
    await setDoc(doc(db, 'users', ownerUid, 'friends', friendUid), {
      friendUid,
      addedAt: serverTimestamp(),
    });
    return 'added';
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `users/${ownerUid}/friends/${friendUid}`,
    );
  }
}

export async function removeFriendByUid(
  ownerUid: string,
  friendUid: string,
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', ownerUid, 'friends', friendUid));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `users/${ownerUid}/friends/${friendUid}`,
    );
  }
}

function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.maxUnlockedLevel !== a.maxUnlockedLevel) {
      return b.maxUnlockedLevel - a.maxUnlockedLevel;
    }
    if (b.totalStars !== a.totalStars) {
      return b.totalStars - a.totalStars;
    }
    return b.highScore - a.highScore;
  });
}
