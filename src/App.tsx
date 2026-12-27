/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import {
  Home,
  Map as MapIcon,
  Pause,
  Settings,
  Smartphone,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthRankingModal } from './components/AuthRankingModal';
import { GameBoard } from './components/Board';
import { EffectsCanvasHandle } from './components/EffectsCanvas';
import {
  HudRailLeft,
  HudRailRight,
  MobileBoosterBar,
  MobileHudTop,
} from './components/GameHud';
import { LevelMap } from './components/LevelMap';
import { LivesBadge } from './components/LivesBadge';
import {
  ExitConfirmModal,
  GameOverModal,
  NoLivesModal,
  PauseModal,
  RoundSummaryModal,
} from './components/Overlays';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { WorldAmbienceLayer } from './components/WorldMascots';
import {
  auth,
  signInWithFacebookPopup,
  signInWithGooglePopup,
} from './firebase';
import {
  loadCloudProgress,
  mergeProgress,
  syncCloudProgress,
} from './services/cloudSync';
import {
  areAdjacent,
  applyGravityAndRefill,
  createInitialBoard,
  findBestMove,
  findMatchGroups,
  resolveHammerHit,
  resolveMatches,
  resolveRandomBomb,
  resolveRandomPrisma,
  resolveSpecialSwap,
  shuffleBoard,
  swapCells,
} from './game/engine';
import {
  getGroupIndex,
  getLevelConfig,
  isBonusUnlocked,
  isMilestoneLevel,
  rollMilestoneReward,
} from './game/levels';
import {
  computeRegeneratedLives,
  consumeOneLife,
  refundOneLife,
} from './game/lives';
import { sound } from './game/sound';
import { loadProgress, saveProgress } from './game/storage';
import {
  Board,
  BoosterKey,
  Boosters,
  CellCoord,
  FloatingText,
  GameState,
  LevelConfig,
  MAX_LIVES,
  MilestoneRewardResult,
  MoveHint,
  ObjectiveProgress,
  SavedProgress,
  TOTAL_LEVELS,
} from './game/types';
import { getWorldForGroup } from './game/worlds';

function computeStars(score: number, thresholds: [number, number, number]): number {
  if (score >= thresholds[2]) return 3;
  if (score >= thresholds[1]) return 2;
  if (score >= thresholds[0]) return 1;
  return 0;
}

function buildObjectives(config: LevelConfig): ObjectiveProgress[] {
  return config.objectives.map((o) => ({ ...o, current: 0 }));
}

function applyResolutionToObjectives(
  prev: ObjectiveProgress[],
  collectedColors: Partial<Record<string, number>>,
  iceBroken: number,
  nextScore: number,
): ObjectiveProgress[] {
  return prev.map((obj) => {
    if (obj.type === 'color' && obj.color) {
      const gained = collectedColors[obj.color] ?? 0;
      return { ...obj, current: Math.min(obj.target, obj.current + gained) };
    }
    if (obj.type === 'ice') {
      return { ...obj, current: Math.min(obj.target, obj.current + iceBroken) };
    }
    if (obj.type === 'score') {
      return { ...obj, current: Math.min(obj.target, nextScore) };
    }
    return obj;
  });
}

function areObjectivesDone(objs: ObjectiveProgress[]): boolean {
  return objs.length > 0 && objs.every((o) => o.current >= o.target);
}

export default function App() {
  const initialProgress = useMemo(() => loadProgress(), []);
  const [progress, setProgress] = useState<SavedProgress>(initialProgress);
  const [levelNum, setLevelNum] = useState<number>(initialProgress.maxUnlockedLevel);
  const [mapGroup, setMapGroup] = useState<number>(() =>
    getGroupIndex(initialProgress.maxUnlockedLevel),
  );
  const [gameState, setGameState] = useState<GameState>('TITLE');

  const config = useMemo(() => getLevelConfig(levelNum), [levelNum]);

  const [board, setBoard] = useState<Board>(() => createInitialBoard(config));
  const [movesLeft, setMovesLeft] = useState<number>(config.moves);
  const [score, setScore] = useState<number>(0);
  const [movesBonus, setMovesBonus] = useState<number>(0);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [earnedMilestone, setEarnedMilestone] =
    useState<MilestoneRewardResult | null>(null);
  const [objectives, setObjectives] = useState<ObjectiveProgress[]>(() =>
    buildObjectives(config),
  );
  const [combo, setCombo] = useState<number>(0);
  const [activeTool, setActiveTool] = useState<'none' | 'hand' | 'hammer'>('none');
  const [selected, setSelected] = useState<CellCoord | null>(null);
  const [hint, setHint] = useState<MoveHint | null>(null);
  const [clearingKeys, setClearingKeys] = useState<Set<string>>(new Set());
  const [swapAnim, setSwapAnim] = useState<{
    from: CellCoord;
    to: CellCoord;
    invalid: boolean;
  } | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [bombDropCoord, setBombDropCoord] = useState<CellCoord | null>(null);
  const [shake, setShake] = useState<boolean>(false);
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const [bgFailed, setBgFailed] = useState<boolean>(false);

  // Firebase Auth & cloud sync state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'saved' | 'error'>('idle');
  const [socialModal, setSocialModal] = useState<null | 'ranking' | 'account'>(null);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [msToNextLife, setMsToNextLife] = useState<number>(
    () =>
      computeRegeneratedLives(
        initialProgress.lives,
        initialProgress.lastLifeRegenAt,
      ).msToNext,
  );
  const [exitConfirm, setExitConfirm] = useState<null | {
    target: 'map' | 'restart';
  }>(null);
  const [livesModalOpen, setLivesModalOpen] = useState<boolean>(false);

  const effectsRef = useRef<EffectsCanvasHandle | null>(null);
  const timersRef = useRef<number[]>([]);
  const idleTimerRef = useRef<number | null>(null);
  const floatIdRef = useRef<number>(1);
  const runTokenRef = useRef<number>(0);
  const syncTimerRef = useRef<number | null>(null);
  const hydratedUidRef = useRef<string | null>(null);
  const progressRef = useRef<SavedProgress>(progress);
  const boardRef = useRef<Board>(board);
  const isBusyRef = useRef<boolean>(isBusy);
  const gameStateRef = useRef<GameState>(gameState);
  const activeToolRef = useRef<'none' | 'hand' | 'hammer'>(activeTool);
  const selectedRef = useRef<CellCoord | null>(selected);
  const movesLeftRef = useRef<number>(movesLeft);
  const scoreRef = useRef<number>(score);
  const objectivesRef = useRef<ObjectiveProgress[]>(objectives);
  const queuedActionRef = useRef<
    | { kind: 'swap'; from: CellCoord; to: CellCoord; freeHandSwap: boolean }
    | { kind: 'tap'; coord: CellCoord }
    | null
  >(null);
  const flushQueueRef = useRef<() => void>(() => {});

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  useEffect(() => {
    boardRef.current = board;
  }, [board]);
  useEffect(() => {
    isBusyRef.current = isBusy;
  }, [isBusy]);
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);
  useEffect(() => {
    movesLeftRef.current = movesLeft;
  }, [movesLeft]);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    objectivesRef.current = objectives;
  }, [objectives]);

  // Listen to Firebase Auth state & merge local + cloud progress on sign-in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        hydratedUidRef.current = null;
        setSyncState('idle');
        return;
      }
      if (hydratedUidRef.current === user.uid) return;
      hydratedUidRef.current = user.uid;

      void (async () => {
        setSyncState('syncing');
        try {
          const cloud = await loadCloudProgress(user.uid);
          const merged = mergeProgress(progressRef.current, cloud);
          setProgress(merged);
          saveProgress(merged);
          setLevelNum((curr) =>
            curr < merged.maxUnlockedLevel ? merged.maxUnlockedLevel : curr,
          );
          await syncCloudProgress(user, merged);
          setSyncState('saved');
        } catch {
          setSyncState('error');
        }
      })();
    });
    return unsub;
  }, []);

  // Debounced cloud save when progress changes after sign-in
  useEffect(() => {
    if (!authReady || !authUser || hydratedUidRef.current !== authUser.uid) {
      return;
    }
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      setSyncState('syncing');
      void syncCloudProgress(authUser, progress)
        .then(() => setSyncState('saved'))
        .catch(() => setSyncState('error'));
    }, 1200);
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [authReady, authUser, progress]);

  const formatAuthError = useCallback(
    (provider: 'google' | 'facebook', err: unknown): string => {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';
      const rawMsg = err instanceof Error ? err.message : String(err ?? '');
      const label = provider === 'facebook' ? 'Facebook' : 'Google';
      console.error(`[Auth:${label}]`, code || rawMsg, err);

      if (
        code === 'auth/popup-closed-by-user' ||
        rawMsg.includes('popup-closed-by-user')
      ) {
        return 'Janela de login fechada antes de concluir.';
      }
      if (
        code === 'auth/cancelled-popup-request' ||
        rawMsg.includes('cancelled-popup-request')
      ) {
        return 'Outra janela de login já estava aberta. Tente clicar novamente.';
      }
      if (
        code === 'auth/popup-blocked' ||
        rawMsg.includes('popup-blocked')
      ) {
        return 'O navegador bloqueou a janela de login. Permita pop-ups para este site (ou saia da tela cheia) e tente novamente.';
      }
      if (
        code === 'auth/unauthorized-domain' ||
        rawMsg.includes('unauthorized-domain')
      ) {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        return `Domínio não autorizado no Firebase (${host || 'atual'}). Adicione-o em Authentication → Settings → Authorized domains.`;
      }
      if (
        code === 'auth/operation-not-allowed' ||
        code === 'auth/configuration-not-found' ||
        rawMsg.includes('operation-not-allowed') ||
        rawMsg.includes('configuration-not-found')
      ) {
        if (provider === 'facebook') {
          return 'O login com Facebook ainda não está ativado no Firebase. Ative em Console do Firebase → Authentication → Sign-in method → Facebook (com App ID e App Secret da Meta).';
        }
        return 'O login com Google não está ativado no Console do Firebase (Authentication → Sign-in method → Google).';
      }
      if (
        code === 'auth/account-exists-with-different-credential' ||
        rawMsg.includes('account-exists-with-different-credential')
      ) {
        return 'Este e-mail já está conectado com outro provedor. Entre usando a conta original.';
      }
      if (
        code === 'auth/network-request-failed' ||
        rawMsg.includes('network-request-failed')
      ) {
        return 'Sem conexão com o servidor de login. Verifique sua internet e tente novamente.';
      }
      if (
        code === 'auth/web-storage-unsupported' ||
        rawMsg.includes('web-storage-unsupported')
      ) {
        return 'Cookies ou armazenamento do navegador estão bloqueados. Ative-os para conectar sua conta.';
      }
      const suffix = code ? ` (${code})` : '';
      return `Não foi possível entrar com ${label}${suffix}. Se estiver no celular ou em tela cheia, saia da tela cheia e permita pop-ups.`;
    },
    [],
  );

  const handleSignInGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      setAuthError(formatAuthError('google', err));
    } finally {
      setAuthLoading(false);
    }
  }, [formatAuthError]);

  const handleSignInFacebook = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithFacebookPopup();
    } catch (err) {
      setAuthError(formatAuthError('facebook', err));
    } finally {
      setAuthLoading(false);
    }
  }, [formatAuthError]);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setSocialModal(null);
  }, []);

  useEffect(() => {
    sound.setMuted(progress.muted);
    sound.setMusicEnabled(progress.musicEnabled);
    sound.setVolume(progress.volume);
  }, [progress.muted, progress.musicEnabled, progress.volume]);

  // Start upbeat instrumental music automatically on first user gesture & pause when tab hides
  useEffect(() => {
    const startOnGesture = () => {
      sound.startMusic();
    };
    const onVisibility = () => {
      sound.setTabHidden(document.hidden);
    };
    window.addEventListener('pointerdown', startOnGesture, { once: true });
    window.addEventListener('keydown', startOnGesture, { once: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', startOnGesture);
      window.removeEventListener('keydown', startOnGesture);
      document.removeEventListener('visibilitychange', onVisibility);
      sound.stopMusic();
    };
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const wait = useCallback((ms: number) => {
    return new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id);
        resolve();
      }, ms);
      timersRef.current.push(id);
    });
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const persist = useCallback((updater: (prev: SavedProgress) => SavedProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const spendBooster = useCallback(
    (key: BoosterKey, amount = 1) => {
      persist((prev) => ({
        ...prev,
        inventory: {
          ...prev.inventory,
          [key]: Math.max(0, prev.inventory[key] - amount),
        },
      }));
    },
    [persist],
  );

  const pushFloating = useCallback(
    (row: number, col: number, text: string, sub = false, color?: string) => {
      const id = floatIdRef.current++;
      setFloatingTexts((prev) => [...prev, { id, row, col, text, sub, color }]);
      const t = window.setTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
      }, 900);
      timersRef.current.push(t);
    },
    [],
  );

  const showBanner = useCallback((text: string) => {
    setBannerText(text);
    const t = window.setTimeout(() => {
      setBannerText((curr) => (curr === text ? null : curr));
    }, 1250);
    timersRef.current.push(t);
  }, []);

  const triggerShake = useCallback(() => {
    if (!progressRef.current.effectsEnabled) return;
    setShake(false);
    requestAnimationFrame(() => setShake(true));
    const t = window.setTimeout(() => setShake(false), 260);
    timersRef.current.push(t);
  }, []);

  const openLevelMap = useCallback(
    (focusLevel?: number) => {
      runTokenRef.current += 1;
      queuedActionRef.current = null;
      setExitConfirm(null);
      clearTimers();
      effectsRef.current?.clear();
      setActiveTool('none');
      setSelected(null);
      setHint(null);
      setIsBusy(false);
      isBusyRef.current = false;
      setMapGroup(getGroupIndex(focusLevel ?? progress.maxUnlockedLevel));
      setGameState('LEVEL_MAP');
    },
    [clearTimers, progress.maxUnlockedLevel],
  );

  const startLevel = useCallback(
    (targetLevel: number, skipLifeCheck = false) => {
      if (!skipLifeCheck) {
        const regen = computeRegeneratedLives(
          progressRef.current.lives,
          progressRef.current.lastLifeRegenAt,
        );
        if (regen.changed) {
          persist((prev) => ({
            ...prev,
            lives: regen.lives,
            lastLifeRegenAt: regen.lastLifeRegenAt,
          }));
        }
        setMsToNextLife(regen.msToNext);
        if (regen.lives <= 0) {
          setLivesModalOpen(true);
          return false;
        }
      }

      runTokenRef.current += 1;
      queuedActionRef.current = null;
      setExitConfirm(null);
      clearTimers();
      effectsRef.current?.clear();

      const nextCfg = getLevelConfig(targetLevel);
      const initialBoard = createInitialBoard(nextCfg);
      const initialObjs = buildObjectives(nextCfg);
      setLevelNum(targetLevel);
      setMapGroup(getGroupIndex(targetLevel));
      boardRef.current = initialBoard;
      setBoard(initialBoard);
      movesLeftRef.current = nextCfg.moves;
      setMovesLeft(nextCfg.moves);
      scoreRef.current = 0;
      setScore(0);
      setMovesBonus(0);
      setIsNewRecord(false);
      setEarnedMilestone(null);
      objectivesRef.current = initialObjs;
      setObjectives(initialObjs);
      setCombo(0);
      activeToolRef.current = 'none';
      setActiveTool('none');
      selectedRef.current = null;
      setSelected(null);
      setHint(null);
      setClearingKeys(new Set());
      setSwapAnim(null);
      setFloatingTexts([]);
      setBannerText(null);
      setBombDropCoord(null);
      setShake(false);
      isBusyRef.current = false;
      setIsBusy(false);
      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
      return true;
    },
    [clearTimers, persist],
  );

  // Live 1-second countdown & automatic life regeneration (1 life every 20 min)
  useEffect(() => {
    const tick = () => {
      const curr = progressRef.current;
      const regen = computeRegeneratedLives(curr.lives, curr.lastLifeRegenAt);
      setMsToNextLife(regen.msToNext);
      if (regen.changed) {
        persist((prev) => {
          const next = computeRegeneratedLives(prev.lives, prev.lastLifeRegenAt);
          if (!next.changed) return prev;
          return {
            ...prev,
            lives: next.lives,
            lastLifeRegenAt: next.lastLifeRegenAt,
          };
        });
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    const onVis = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [persist, progress.lives, progress.lastLifeRegenAt]);

  // Warn browser tab close/reload during active level
  useEffect(() => {
    if (gameState !== 'PLAYING' && gameState !== 'PAUSED') return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [gameState]);

  const requestExit = useCallback((target: 'map' | 'restart') => {
    setExitConfirm({ target });
  }, []);

  const handleConfirmLeave = useCallback(() => {
    const req = exitConfirm;
    setExitConfirm(null);
    if (!req) return;

    const spent = consumeOneLife(
      progressRef.current.lives,
      progressRef.current.lastLifeRegenAt,
    );
    persist((prev) => ({
      ...prev,
      lives: spent.lives,
      lastLifeRegenAt: spent.lastLifeRegenAt,
    }));
    const nextRegen = computeRegeneratedLives(spent.lives, spent.lastLifeRegenAt);
    setMsToNextLife(nextRegen.msToNext);

    if (req.target === 'restart') {
      if (spent.lives > 0) {
        startLevel(levelNum, true);
      } else {
        openLevelMap(levelNum);
        setLivesModalOpen(true);
      }
    } else {
      openLevelMap(levelNum);
    }
  }, [exitConfirm, levelNum, openLevelMap, persist, startLevel]);

  // Automatic idle hint after 4.5s
  useEffect(() => {
    if (gameState !== 'PLAYING' || isBusy || activeTool !== 'none') {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      return;
    }

    idleTimerRef.current = window.setTimeout(() => {
      const best = findBestMove(board, objectives);
      if (best) setHint(best);
    }, 4500);

    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [board, gameState, isBusy, activeTool, objectives]);

  const finishVictory = useCallback(
    async (
      token: number,
      currentScore: number,
      remainingMoves: number,
      cfg: LevelConfig,
    ) => {
      const bonus = remainingMoves * 120;
      const finalScore = currentScore + bonus;
      const stars = Math.max(1, computeStars(finalScore, cfg.starThresholds));

      if (bonus > 0) {
        showBanner(`+${bonus.toLocaleString('pt-BR')} Bônus!`);
        await wait(650);
        if (runTokenRef.current !== token) return;
      }

      setMovesBonus(bonus);
      setScore(finalScore);
      setIsNewRecord(finalScore > progress.highScore);

      const shouldGrantMilestone =
        isMilestoneLevel(cfg.level) &&
        !progress.claimedMilestones.includes(cfg.level);
      const rolledMilestone = shouldGrantMilestone
        ? rollMilestoneReward(cfg.level)
        : null;
      setEarnedMilestone(rolledMilestone);

      persist((prev) => {
        const nextStars = { ...prev.levelStars };
        nextStars[cfg.level] = Math.max(nextStars[cfg.level] ?? 0, stars);
        const alreadyClaimed = prev.claimedMilestones.includes(cfg.level);
        const grantNow = shouldGrantMilestone && !alreadyClaimed && rolledMilestone;
        const nextInventory: Boosters = { ...prev.inventory };
        if (grantNow) {
          (Object.keys(rolledMilestone.reward) as BoosterKey[]).forEach((k) => {
            nextInventory[k] =
              (nextInventory[k] ?? 0) + (rolledMilestone.reward[k] ?? 0);
          });
        }
        return {
          ...prev,
          highScore: Math.max(prev.highScore, finalScore),
          maxUnlockedLevel: Math.min(
            TOTAL_LEVELS,
            Math.max(prev.maxUnlockedLevel, cfg.level + 1),
          ),
          levelStars: nextStars,
          claimedMilestones: grantNow
            ? [...prev.claimedMilestones, cfg.level]
            : prev.claimedMilestones,
          inventory: nextInventory,
        };
      });

      sound.playVictory();
      setGameState('ROUND_SUMMARY');
    },
    [persist, progress.claimedMilestones, progress.highScore, showBanner, wait],
  );

  const finishDefeat = useCallback(
    (finalScore: number) => {
      persist((prev) => {
        const spent = consumeOneLife(prev.lives, prev.lastLifeRegenAt);
        return {
          ...prev,
          highScore: Math.max(prev.highScore, finalScore),
          lives: spent.lives,
          lastLifeRegenAt: spent.lastLifeRegenAt,
        };
      });
      sound.playGameOver();
      setGameState('GAME_OVER');
    },
    [persist],
  );

  const runCascadeLoop = useCallback(
    async (
      token: number,
      startBoard: Board,
      initialResolution: ReturnType<typeof resolveMatches> | null,
      startingCombo: number,
      startingScore: number,
      startingObjs: ObjectiveProgress[],
      remainingMoves: number,
    ) => {
      let currBoard = startBoard;
      let currScore = startingScore;
      let currObjs = startingObjs;
      let currCombo = startingCombo;
      let pendingRes = initialResolution;

      while (true) {
        if (runTokenRef.current !== token) return;

        let res = pendingRes;
        pendingRes = null;

        if (!res) {
          const groups = findMatchGroups(currBoard);
          if (groups.length === 0) break;
          currCombo += 1;
          res = resolveMatches(currBoard, groups, currCombo);
        }

        sound.playMatch(currCombo);
        if (res.soundFlags.laser) sound.playLaser();
        if (res.soundFlags.bomb) sound.playBomb();
        if (res.soundFlags.prisma) sound.playPrisma();
        if (res.soundFlags.ice) sound.playIceBreak();
        if (res.soundFlags.specialCreated) sound.playSpecialCreate();

        if (res.screenShake) triggerShake();
        if (res.bannerText) showBanner(res.bannerText);

        const clearSet = new Set(
          res.clearedCoords.map((p) => `${p.row},${p.col}`),
        );
        setCombo(currCombo);
        setClearingKeys(clearSet);
        if (progressRef.current.effectsEnabled) {
          effectsRef.current?.spawn(res.effects);
        }

        if (res.clearedCoords.length > 0) {
          const avgR =
            res.clearedCoords.reduce((acc, p) => acc + p.row, 0) /
            res.clearedCoords.length;
          const avgC =
            res.clearedCoords.reduce((acc, p) => acc + p.col, 0) /
            res.clearedCoords.length;
          pushFloating(avgR, avgC, `+${res.scoreDelta}`);
          if (currCombo >= 2) {
            pushFloating(
              Math.max(0.4, avgR - 0.55),
              avgC,
              `Combo ×${currCombo}`,
              true,
              '#F4D372',
            );
          }
        }

        currScore += res.scoreDelta;
        currObjs = applyResolutionToObjectives(
          currObjs,
          res.collectedColors,
          res.iceBroken,
          currScore,
        );
        scoreRef.current = currScore;
        objectivesRef.current = currObjs;
        setScore(currScore);
        setObjectives(currObjs);

        await wait(185);
        if (runTokenRef.current !== token) return;

        setClearingKeys(new Set());
        const dropped = applyGravityAndRefill(res.boardAfterClear, config.colorCount);
        currBoard = dropped;
        boardRef.current = dropped;
        setBoard(dropped);

        let maxDrop = 1;
        for (let r = 0; r < dropped.length; r++) {
          for (let c = 0; c < dropped[r].length; c++) {
            const d = dropped[r][c].tile?.dropRows ?? 0;
            if (d > maxDrop) maxDrop = d;
          }
        }
        await wait(Math.min(235, 118 + maxDrop * 22));
        if (runTokenRef.current !== token) return;
      }

      if (!findBestMove(currBoard, currObjs)) {
        queuedActionRef.current = null;
        showBanner('Embaralhando...');
        sound.playShuffle();
        await wait(300);
        if (runTokenRef.current !== token) return;
        const reshuffled = shuffleBoard(currBoard, config.colorCount);
        currBoard = reshuffled;
        boardRef.current = reshuffled;
        setBoard(reshuffled);
        await wait(180);
        if (runTokenRef.current !== token) return;
      }

      setCombo(0);
      if (areObjectivesDone(currObjs)) {
        queuedActionRef.current = null;
        isBusyRef.current = true;
        setIsBusy(true);
        await finishVictory(token, currScore, remainingMoves, config);
        return;
      }
      if (remainingMoves <= 0) {
        queuedActionRef.current = null;
        isBusyRef.current = false;
        setIsBusy(false);
        finishDefeat(currScore);
        return;
      }

      isBusyRef.current = false;
      setIsBusy(false);
      // Immediately execute any touch/swipe the player made just as the cascade ended
      flushQueueRef.current();
    },
    [config, finishDefeat, finishVictory, pushFloating, showBanner, triggerShake, wait],
  );

  const attemptSwap = useCallback(
    async (from: CellCoord, to: CellCoord, freeHandSwap = false) => {
      if (gameStateRef.current !== 'PLAYING') return;
      if (!areAdjacent(from, to)) return;
      if (isBusyRef.current) {
        // Buffer the player's swap so rapid play never feels dropped
        queuedActionRef.current = { kind: 'swap', from, to, freeHandSwap };
        return;
      }
      const liveBoard = boardRef.current;
      if (
        liveBoard[from.row]?.[from.col]?.disabled ||
        liveBoard[to.row]?.[to.col]?.disabled
      ) {
        return;
      }

      sound.unlock();
      queuedActionRef.current = null;
      setHint(null);
      selectedRef.current = null;
      setSelected(null);
      isBusyRef.current = true;
      setIsBusy(true);

      const token = ++runTokenRef.current;
      const liveScore = scoreRef.current;
      const liveObjs = objectivesRef.current;
      const liveMoves = movesLeftRef.current;

      sound.playSwap();
      setSwapAnim({ from, to, invalid: false });
      await wait(115);
      if (runTokenRef.current !== token) return;

      const swapped = swapCells(liveBoard, from, to);

      // Mãozinha: always succeeds even with no match, costs 1 hand booster and 0 moves!
      if (freeHandSwap) {
        spendBooster('hand', 1);
        activeToolRef.current = 'none';
        setActiveTool('none');
        setSwapAnim(null);
        boardRef.current = swapped;
        setBoard(swapped);
        const specialRes = resolveSpecialSwap(swapped, from, to, 1);
        if (specialRes) {
          await runCascadeLoop(token, swapped, specialRes, 1, liveScore, liveObjs, liveMoves);
          return;
        }
        const groups = findMatchGroups(swapped);
        if (groups.length > 0) {
          const firstRes = resolveMatches(swapped, groups, 1, [from, to]);
          await runCascadeLoop(token, swapped, firstRes, 1, liveScore, liveObjs, liveMoves);
          return;
        }
        pushFloating(
          (from.row + to.row) / 2,
          (from.col + to.col) / 2,
          'Trocado!',
          true,
          '#6EE7B7',
        );
        isBusyRef.current = false;
        setIsBusy(false);
        flushQueueRef.current();
        return;
      }

      const specialRes = resolveSpecialSwap(swapped, from, to, 1);
      if (specialRes) {
        setSwapAnim(null);
        boardRef.current = swapped;
        setBoard(swapped);
        const nextMoves = Math.max(0, liveMoves - 1);
        movesLeftRef.current = nextMoves;
        setMovesLeft(nextMoves);
        await runCascadeLoop(token, swapped, specialRes, 1, liveScore, liveObjs, nextMoves);
        return;
      }

      const groups = findMatchGroups(swapped);
      if (groups.length === 0) {
        sound.playInvalid();
        setSwapAnim({ from, to, invalid: true });
        await wait(130);
        if (runTokenRef.current !== token) return;
        setSwapAnim(null);
        isBusyRef.current = false;
        setIsBusy(false);
        flushQueueRef.current();
        return;
      }

      setSwapAnim(null);
      boardRef.current = swapped;
      setBoard(swapped);
      const nextMoves = Math.max(0, liveMoves - 1);
      movesLeftRef.current = nextMoves;
      setMovesLeft(nextMoves);

      const firstRes = resolveMatches(swapped, groups, 1, [from, to]);
      await runCascadeLoop(token, swapped, firstRes, 1, liveScore, liveObjs, nextMoves);
    },
    [pushFloating, runCascadeLoop, spendBooster, wait],
  );

  const handleHammerCell = useCallback(
    async (coord: CellCoord) => {
      if (isBusyRef.current || progressRef.current.inventory.hammer <= 0) return;
      const liveBoard = boardRef.current;
      if (liveBoard[coord.row]?.[coord.col]?.disabled) return;
      sound.unlock();
      queuedActionRef.current = null;
      activeToolRef.current = 'none';
      setActiveTool('none');
      setHint(null);
      selectedRef.current = null;
      setSelected(null);
      isBusyRef.current = true;
      setIsBusy(true);
      spendBooster('hammer', 1);

      sound.playHammer();
      const token = ++runTokenRef.current;
      const res = resolveHammerHit(liveBoard, coord);
      await runCascadeLoop(
        token,
        liveBoard,
        res,
        1,
        scoreRef.current,
        objectivesRef.current,
        movesLeftRef.current,
      );
    },
    [runCascadeLoop, spendBooster],
  );

  const handleCellTap = useCallback(
    (coord: CellCoord) => {
      if (gameStateRef.current !== 'PLAYING') return;
      const liveBoard = boardRef.current;
      if (liveBoard[coord.row]?.[coord.col]?.disabled) return;
      sound.unlock();

      if (isBusyRef.current) {
        // Buffer tap while board finishes settling so the player never loses a tap
        if (activeToolRef.current === 'none') {
          queuedActionRef.current = { kind: 'tap', coord };
        }
        return;
      }

      if (activeToolRef.current === 'hammer') {
        void handleHammerCell(coord);
        return;
      }

      const isHandMode = activeToolRef.current === 'hand';
      const currSelected = selectedRef.current;

      if (!currSelected) {
        sound.playSelect();
        selectedRef.current = coord;
        setSelected(coord);
        return;
      }

      if (currSelected.row === coord.row && currSelected.col === coord.col) {
        selectedRef.current = null;
        setSelected(null);
        return;
      }

      if (areAdjacent(currSelected, coord)) {
        void attemptSwap(currSelected, coord, isHandMode);
      } else {
        sound.playSelect();
        selectedRef.current = coord;
        setSelected(coord);
      }
    },
    [attemptSwap, handleHammerCell],
  );

  useEffect(() => {
    flushQueueRef.current = () => {
      const next = queuedActionRef.current;
      if (!next) return;
      queuedActionRef.current = null;
      if (isBusyRef.current || gameStateRef.current !== 'PLAYING') return;
      window.requestAnimationFrame(() => {
        if (isBusyRef.current || gameStateRef.current !== 'PLAYING') return;
        if (next.kind === 'swap') {
          void attemptSwap(next.from, next.to, next.freeHandSwap);
        } else {
          handleCellTap(next.coord);
        }
      });
    };
  }, [attemptSwap, handleCellTap]);

  const handleUseBooster = useCallback(
    async (key: BoosterKey) => {
      if (isBusy || gameState !== 'PLAYING') return;
      sound.unlock();

      // Toggle targeting tools
      if (
        !isBonusUnlocked(
          key,
          progress.claimedMilestones,
          progress.maxUnlockedLevel,
        )
      ) {
        return;
      }

      if (key === 'hand' || key === 'hammer') {
        if (activeTool === key) {
          setActiveTool('none');
          setSelected(null);
          return;
        }
        if (progress.inventory[key] <= 0) return;
        sound.playSelect();
        setSelected(null);
        setHint(null);
        setActiveTool(key);
        return;
      }

      if (progress.inventory[key] <= 0) return;
      setActiveTool('none');
      setSelected(null);

      if (key === 'hint') {
        const best = findBestMove(board, objectives);
        if (best) {
          sound.playSelect();
          setHint(best);
          spendBooster('hint', 1);
        }
        return;
      }

      if (key === 'extraMoves') {
        sound.playSpecialCreate();
        spendBooster('extraMoves', 1);
        setMovesLeft((m) => m + 5);
        showBanner('+5 Jogadas!');
        return;
      }

      if (key === 'shuffle') {
        queuedActionRef.current = null;
        isBusyRef.current = true;
        setIsBusy(true);
        setHint(null);
        spendBooster('shuffle', 1);
        const token = ++runTokenRef.current;
        sound.playShuffle();
        showBanner('Tabuleiro embaralhado');
        await wait(190);
        if (runTokenRef.current !== token) return;
        setBoard((prev) => {
          const next = shuffleBoard(prev, config.colorCount);
          boardRef.current = next;
          return next;
        });
        await wait(190);
        if (runTokenRef.current !== token) return;
        isBusyRef.current = false;
        setIsBusy(false);
        flushQueueRef.current();
        return;
      }

      if (key === 'bomb') {
        queuedActionRef.current = null;
        isBusyRef.current = true;
        setIsBusy(true);
        setHint(null);
        spendBooster('bomb', 1);
        const token = ++runTokenRef.current;
        const { target, result } = resolveRandomBomb(board);
        sound.playSelect();
        setBombDropCoord(target);
        await wait(240);
        if (runTokenRef.current !== token) {
          setBombDropCoord(null);
          return;
        }
        setBombDropCoord(null);
        await runCascadeLoop(token, board, result, 1, score, objectives, movesLeft);
        return;
      }

      if (key === 'prism') {
        queuedActionRef.current = null;
        isBusyRef.current = true;
        setIsBusy(true);
        setHint(null);
        spendBooster('prism', 1);
        const token = ++runTokenRef.current;
        const { result } = resolveRandomPrisma(board, objectives);
        await runCascadeLoop(token, board, result, 1, score, objectives, movesLeft);
      }
    },
    [
      activeTool,
      board,
      config.colorCount,
      gameState,
      isBusy,
      movesLeft,
      objectives,
      progress.claimedMilestones,
      progress.inventory,
      progress.maxUnlockedLevel,
      runCascadeLoop,
      score,
      showBanner,
      spendBooster,
      wait,
    ],
  );

  const handleRescueExtraMoves = useCallback(() => {
    if (
      !isBonusUnlocked(
        'extraMoves',
        progress.claimedMilestones,
        progress.maxUnlockedLevel,
      ) ||
      progress.inventory.extraMoves <= 0
    ) {
      return;
    }
    sound.unlock();
    sound.playSpecialCreate();
    persist((prev) => {
      const refunded = refundOneLife(prev.lives, prev.lastLifeRegenAt);
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          extraMoves: Math.max(0, prev.inventory.extraMoves - 1),
        },
        lives: refunded.lives,
        lastLifeRegenAt: refunded.lastLifeRegenAt,
      };
    });
    movesLeftRef.current = 5;
    setMovesLeft(5);
    gameStateRef.current = 'PLAYING';
    setGameState('PLAYING');
    showBanner('+5 Jogadas!');
  }, [
    persist,
    progress.claimedMilestones,
    progress.inventory.extraMoves,
    progress.maxUnlockedLevel,
    showBanner,
  ]);

  const handleToggleMute = useCallback(() => {
    sound.unlock();
    persist((prev) => {
      const nextMuted = !prev.muted;
      sound.setMuted(nextMuted);
      return { ...prev, muted: nextMuted };
    });
  }, [persist]);

  const handleUpdateSettings = useCallback(
    (
      patch: Partial<
        Pick<
          SavedProgress,
          | 'muted'
          | 'musicEnabled'
          | 'volume'
          | 'effectsEnabled'
          | 'characterId'
          | 'customName'
        >
      >,
    ) => {
      sound.unlock();
      if (patch.muted !== undefined) sound.setMuted(patch.muted);
      if (patch.musicEnabled !== undefined) {
        sound.setMusicEnabled(patch.musicEnabled);
        if (patch.musicEnabled) sound.startMusic();
      }
      if (patch.volume !== undefined) sound.setVolume(patch.volume);
      if (patch.effectsEnabled === false) {
        setShake(false);
        effectsRef.current?.clear();
      }
      persist((prev) => ({
        ...prev,
        ...patch,
      }));
    },
    [persist],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (exitConfirm) {
          setExitConfirm(null);
        } else if (livesModalOpen) {
          setLivesModalOpen(false);
        } else if (settingsOpen) {
          setAuthError(null);
          setSettingsOpen(false);
        } else if (socialModal) {
          setAuthError(null);
          setSocialModal(null);
        } else if (activeTool !== 'none') {
          setActiveTool('none');
          setSelected(null);
        } else if (gameState === 'PLAYING') {
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          setGameState('PLAYING');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTool, exitConfirm, gameState, livesModalOpen, settingsOpen, socialModal]);

  const starsEarned = computeStars(score, config.starThresholds);
  const activeWorld = useMemo(
    () => getWorldForGroup(getGroupIndex(config.level)),
    [config.level],
  );
  const activeMascot =
    progress.characterId === 'auto'
      ? activeWorld.defaultMascot
      : progress.characterId;

  useEffect(() => {
    setBgFailed(false);
  }, [activeWorld.bgImage]);

  return (
    <div
      className="relative flex h-dvh w-full flex-col overflow-hidden text-[#FAF7F0]"
      style={{ background: activeWorld.fallbackGradient }}
    >
      {/* Active world's joyful animated cartoon backdrop during gameplay */}
      {gameState !== 'TITLE' && gameState !== 'LEVEL_MAP' && (
        <>
          {!bgFailed ? (
            <img
              src={activeWorld.bgImage}
              alt={activeWorld.name}
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              style={{
                filter:
                  activeWorld.bgFilter === 'none'
                    ? 'brightness(1.04) saturate(1.12)'
                    : `${activeWorld.bgFilter} brightness(1.04) saturate(1.12)`,
              }}
              className="pointer-events-none fixed inset-0 h-full w-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0"
              style={{ background: activeWorld.fallbackGradient }}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08)_0%,rgba(15,23,42,0.28)_100%)]"
          />
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <WorldAmbienceLayer
              biome={activeWorld.id}
              enabled={progress.effectsEnabled}
              compact
            />
          </div>
        </>
      )}

      {/* Opening Title Screen */}
      {gameState === 'TITLE' && (
        <TitleScreen
          progress={progress}
          authUser={authUser}
          onStart={() => {
            sound.unlock();
            sound.playSelect();
            const root = document.documentElement;
            if (!document.fullscreenElement && root.requestFullscreen) {
              root.requestFullscreen().catch(() => {});
            }
            const orientation = screen.orientation as ScreenOrientation & {
              lock?: (o: string) => Promise<void>;
            };
            orientation?.lock?.('portrait').catch(() => {});
            openLevelMap(progress.maxUnlockedLevel);
          }}
          onOpenRanking={() => {
            setAuthError(null);
            setSocialModal('ranking');
          }}
          onOpenAccount={() => {
            setAuthError(null);
            setSocialModal('account');
          }}
          onOpenSettings={() => {
            setAuthError(null);
            setSettingsOpen(true);
          }}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Compact translucent floating corner controls (no top bar or borders) */}
      {gameState !== 'TITLE' && (
        <>
          <div className="pointer-events-none fixed left-[max(0.75rem,env(safe-area-inset-left))] top-[max(0.75rem,env(safe-area-inset-top))] z-30 flex items-center gap-1.5 sm:gap-2">
            {gameState === 'LEVEL_MAP' ? (
              <button
                type="button"
                onClick={() => setGameState('TITLE')}
                aria-label="Início"
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#15243F]/65 text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#1E345A]/80 active:scale-95"
              >
                <Home className="h-4.5 w-4.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    gameState === 'PLAYING' || gameState === 'PAUSED'
                      ? requestExit('map')
                      : openLevelMap(levelNum)
                  }
                  aria-label="Voltar para fases"
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#15243F]/65 text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#1E345A]/80 active:scale-95"
                >
                  <MapIcon className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setGameState('PAUSED')}
                  aria-label="Pausar jogo"
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#15243F]/65 text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#1E345A]/80 active:scale-95"
                >
                  <Pause className="h-4.5 w-4.5" />
                </button>
              </>
            )}
            <LivesBadge
              lives={progress.lives}
              msToNext={msToNextLife}
              onClick={
                gameState === 'LEVEL_MAP'
                  ? () => setLivesModalOpen(true)
                  : undefined
              }
            />
          </div>

          <div className="pointer-events-none fixed right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))] z-30 flex items-center gap-2">
            {gameState === 'LEVEL_MAP' && (
              <button
                type="button"
                onClick={() => setSocialModal('ranking')}
                aria-label="Abrir ranking"
                className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#FDE047]/50 bg-[#15243F]/65 text-[#FEF08A] shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#1E345A]/80 active:scale-95"
              >
                <Trophy className="h-4.5 w-4.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={progress.muted ? 'Ativar som' : 'Silenciar som'}
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#15243F]/65 text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#1E345A]/80 active:scale-95"
            >
              {progress.muted ? (
                <VolumeX className="h-4.5 w-4.5" />
              ) : (
                <Volume2 className="h-4.5 w-4.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setSettingsOpen(true);
              }}
              aria-label="Configurações"
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#15243F]/65 text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#1E345A]/80 active:scale-95"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
          </div>
        </>
      )}

      {/* Main view: Full-bleed Winding Level Path Map OR Active Board */}
      {gameState === 'TITLE' ? null : gameState === 'LEVEL_MAP' ? (
        <LevelMap
          progress={progress}
          groupIndex={mapGroup}
          onChangeGroup={setMapGroup}
          onPlayLevel={(lvl) => {
            const root = document.documentElement;
            if (!document.fullscreenElement && root.requestFullscreen) {
              root.requestFullscreen().catch(() => {});
            }
            const orientation = screen.orientation as ScreenOrientation & {
              lock?: (o: string) => Promise<void>;
            };
            orientation?.lock?.('portrait').catch(() => {});
            startLevel(lvl);
          }}
        />
      ) : (
        <main className="relative z-10 flex flex-1 min-h-0 flex-col lg:flex-row items-center justify-center gap-2.5 sm:gap-4 lg:gap-8 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(3.5rem,calc(env(safe-area-inset-top)+2.85rem))] sm:px-4 lg:pt-4">
          <HudRailLeft
            level={config}
            movesLeft={movesLeft}
            score={score}
            highScore={progress.highScore}
            objectives={objectives}
            starsEarned={starsEarned}
            mascot={activeMascot}
            effectsEnabled={progress.effectsEnabled}
          />

          <MobileHudTop
            movesLeft={movesLeft}
            score={score}
            objectives={objectives}
            starsEarned={starsEarned}
            combo={combo}
          />

          <GameBoard
            board={board}
            selected={selected}
            hint={hint}
            clearingKeys={clearingKeys}
            swapAnim={swapAnim}
            floatingTexts={floatingTexts}
            bannerText={bannerText}
            bombDropCoord={bombDropCoord}
            hammerActive={activeTool === 'hammer'}
            handActive={activeTool === 'hand'}
            isBusy={isBusy || gameState !== 'PLAYING'}
            shake={shake}
            combo={combo}
            mascot={activeMascot}
            effectsEnabled={progress.effectsEnabled}
            effectsRef={effectsRef}
            onCellTap={handleCellTap}
            onSwipe={(from, to) =>
              void attemptSwap(from, to, activeTool === 'hand')
            }
          />

          <HudRailRight
            combo={combo}
            boosters={progress.inventory}
            claimedMilestones={progress.claimedMilestones}
            maxUnlockedLevel={progress.maxUnlockedLevel}
            activeTool={activeTool}
            isBusy={isBusy || gameState !== 'PLAYING'}
            onUseBooster={(key) => void handleUseBooster(key)}
            onRestart={() => requestExit('restart')}
            onOpenMap={() => requestExit('map')}
          />

          <MobileBoosterBar
            boosters={progress.inventory}
            claimedMilestones={progress.claimedMilestones}
            maxUnlockedLevel={progress.maxUnlockedLevel}
            activeTool={activeTool}
            isBusy={isBusy || gameState !== 'PLAYING'}
            onUseBooster={(key) => void handleUseBooster(key)}
          />
        </main>
      )}

      {/* Modals */}
      {gameState === 'PAUSED' && !exitConfirm && (
        <PauseModal
          onResume={() => setGameState('PLAYING')}
          onRestart={() => requestExit('restart')}
          onMap={() => requestExit('map')}
        />
      )}

      {exitConfirm && (
        <ExitConfirmModal
          lives={Math.min(MAX_LIVES, progress.lives)}
          actionLabel={exitConfirm.target === 'restart' ? 'reiniciar' : 'sair'}
          mascot={activeMascot}
          effectsEnabled={progress.effectsEnabled}
          onStay={() => setExitConfirm(null)}
          onConfirmLeave={handleConfirmLeave}
        />
      )}

      {livesModalOpen && (
        <NoLivesModal
          lives={progress.lives}
          msToNext={msToNextLife}
          mascot={activeMascot}
          effectsEnabled={progress.effectsEnabled}
          onClose={() => setLivesModalOpen(false)}
        />
      )}

      {gameState === 'ROUND_SUMMARY' && (
        <RoundSummaryModal
          levelNumber={config.level}
          levelTitle={config.title}
          score={score}
          movesBonus={movesBonus}
          starsEarned={starsEarned}
          isNewRecord={isNewRecord}
          milestoneReward={earnedMilestone?.reward ?? null}
          unlockedBonus={earnedMilestone?.unlockedBonus ?? null}
          isRandomReward={earnedMilestone?.isRandom ?? false}
          mascot={activeMascot}
          effectsEnabled={progress.effectsEnabled}
          onNext={() =>
            levelNum >= TOTAL_LEVELS
              ? openLevelMap(TOTAL_LEVELS)
              : startLevel(levelNum + 1)
          }
          onReplay={() => startLevel(levelNum)}
          onMap={() => openLevelMap(Math.min(TOTAL_LEVELS, levelNum + 1))}
        />
      )}

      {gameState === 'GAME_OVER' && (
        <GameOverModal
          levelNumber={config.level}
          score={score}
          highScore={progress.highScore}
          extraMovesCount={
            isBonusUnlocked(
              'extraMoves',
              progress.claimedMilestones,
              progress.maxUnlockedLevel,
            )
              ? progress.inventory.extraMoves
              : 0
          }
          onUseExtraMoves={handleRescueExtraMoves}
          onRetry={() => startLevel(levelNum)}
          onMap={() => openLevelMap(levelNum)}
        />
      )}

      {socialModal && (
        <AuthRankingModal
          initialTab={socialModal}
          user={authUser}
          authLoading={authLoading}
          authError={authError}
          syncState={syncState}
          onSignInGoogle={() => void handleSignInGoogle()}
          onSignInFacebook={() => void handleSignInFacebook()}
          onSignOut={() => void handleSignOut()}
          onClose={() => {
            setAuthError(null);
            setSocialModal(null);
          }}
        />
      )}
      {settingsOpen && (
        <SettingsModal
          progress={progress}
          user={authUser}
          authLoading={authLoading}
          authError={authError}
          syncState={syncState}
          onUpdateSettings={handleUpdateSettings}
          onSignInGoogle={() => void handleSignInGoogle()}
          onSignInFacebook={() => void handleSignInFacebook()}
          onSignOut={() => void handleSignOut()}
          onClose={() => {
            setAuthError(null);
            setSettingsOpen(false);
          }}
        />
      )}
      {/* Portrait-only rotation overlay for phones/tablets held sideways */}
      <div
        role="alert"
        aria-live="polite"
        className="portrait-lock-overlay fixed inset-0 z-[100] flex-col items-center justify-center gap-5 bg-[linear-gradient(180deg,#0EA5E9_0%,#1E3A8A_55%,#0F172A_100%)] p-6 text-center text-white"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-white/40 bg-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md">
          <Smartphone className="anim-rotate-phone h-12 w-12 text-[#FEF08A]" />
        </div>
        <div className="space-y-2 max-w-xs">
          <h2 className="font-display text-2xl font-bold text-[#FEF08A]">
            Cristal Boom
          </h2>
          <p className="text-sm font-medium text-white/90">
            Gire o aparelho para a vertical para jogar Cristal Boom
          </p>
        </div>
      </div>
    </div>
  );
}
