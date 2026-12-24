import { Check, Lock, Map as MapIcon, RotateCcw, Star } from 'lucide-react';
import { getBonusUnlockLevel, isBonusUnlocked } from '../game/levels';
import {
  BoosterKey,
  Boosters,
  CharacterId,
  GEM_META,
  LevelConfig,
  ObjectiveProgress,
} from '../game/types';
import { BONUS_META, BONUS_ORDER, BonusIcon } from './BonusIcons';
import { GemIcon, IceIcon } from './GemIcon';
import { WorldCharacter } from './WorldMascots';

interface HudRailLeftProps {
  level: LevelConfig;
  movesLeft: number;
  score: number;
  highScore: number;
  objectives: ObjectiveProgress[];
  starsEarned: number;
  mascot?: Exclude<CharacterId, 'auto'>;
  effectsEnabled?: boolean;
}

export function HudRailLeft({
  level,
  movesLeft,
  score,
  highScore,
  objectives,
  starsEarned,
  mascot = 'raposa',
  effectsEnabled = true,
}: HudRailLeftProps) {
  const maxThreshold = level.starThresholds[2];
  const progressPct = Math.min(100, (score / maxThreshold) * 100);
  const lowMoves = movesLeft <= 5;
  const criticalMoves = movesLeft <= 3;

  return (
    <aside className="game-panel hidden lg:flex w-[236px] shrink-0 flex-col gap-5 rounded-[24px] p-5 backdrop-blur-md">
      {/* Cheering animal companion + Moves counter */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-medium tracking-wide text-[#BAE6FD]">
            Jogadas restantes
          </span>
        <div
          className={`font-mono-num mt-1 text-5xl font-bold leading-none transition-colors ${
            criticalMoves
              ? 'text-[#FDA4AF]'
              : lowMoves
                ? 'text-[#FEF08A]'
                : 'text-[#FFFFFF]'
          }`}
        >
          {movesLeft}
        </div>
        {lowMoves && (
          <p className="mt-1 text-xs font-medium text-[#FECDD3]">
            {movesLeft === 1 ? 'Última jogada' : 'Poucas jogadas'}
          </p>
        )}
        </div>
        <WorldCharacter
          character={mascot}
          animated={effectsEnabled}
          className="h-20 w-20 shrink-0"
        />
      </div>

      <hr className="border-white/15" />

      {/* Score & Star progress */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-[#BAE6FD]">Pontos</span>
          <span className="font-mono-num text-[11px] text-[#E0F2FE]/80">
            Recorde {highScore.toLocaleString('pt-BR')}
          </span>
        </div>
        <div className="font-mono-num mt-1 text-3xl font-bold text-[#FFFFFF]">
          {score.toLocaleString('pt-BR')}
        </div>

        <div className="mt-3">
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#34D399] via-[#FEF08A] to-[#F59E0B] shadow-[0_0_12px_rgba(253,224,71,0.7)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            {[1, 2, 3].map((s) => {
              const lit = starsEarned >= s;
              return (
                <div key={s} className="flex items-center gap-1">
                  <Star
                    className={`h-4 w-4 transition-transform duration-300 ${
                      lit
                        ? 'scale-110 fill-[#FDE047] text-[#FEF9C3] drop-shadow-[0_0_6px_rgba(253,224,71,0.85)]'
                        : 'fill-transparent text-white/30'
                    }`}
                  />
                  <span className="font-mono-num text-[10px] text-[#E0F2FE]/80">
                    {(level.starThresholds[s - 1] / 1000).toFixed(1)}k
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {objectives.length > 0 && (
        <>
          <hr className="border-white/15" />
          <div>
            <span className="text-xs font-medium tracking-wide text-[#BAE6FD]">
              Objetivos
            </span>
            <ul className="mt-3 space-y-2.5">
              {objectives.map((obj, idx) => {
                const done = obj.current >= obj.target;
                const remaining = Math.max(0, obj.target - obj.current);
                return (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                        {obj.type === 'color' && obj.color ? (
                          <GemIcon color={obj.color} className="h-7 w-7" />
                        ) : obj.type === 'ice' ? (
                          <IceIcon className="h-6 w-6" />
                        ) : (
                          <Star className="h-5 w-5 text-[#F4D372]" />
                        )}
                      </span>
                      <span
                        className={`truncate text-sm ${
                          done
                            ? 'text-[#6EE7B7] line-through opacity-80'
                            : 'text-[#EAE5D9]'
                        }`}
                      >
                        {obj.type === 'color' && obj.color
                          ? GEM_META[obj.color].name
                          : obj.type === 'ice'
                            ? 'Vitrais'
                            : 'Meta'}
                      </span>
                    </div>
                    {done ? (
                      <Check className="h-4 w-4 shrink-0 text-[#34D399]" />
                    ) : (
                      <span className="font-mono-num text-sm font-semibold text-[#FAF7F0]">
                        {obj.type === 'score'
                          ? remaining.toLocaleString('pt-BR')
                          : remaining}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </aside>
  );
}

interface HudRailRightProps {
  combo: number;
  boosters: Boosters;
  claimedMilestones: number[];
  maxUnlockedLevel: number;
  activeTool: 'none' | 'hand' | 'hammer';
  isBusy: boolean;
  onUseBooster: (key: BoosterKey) => void;
  onRestart: () => void;
  onOpenMap: () => void;
}

export function HudRailRight({
  combo,
  boosters,
  claimedMilestones,
  maxUnlockedLevel,
  activeTool,
  isBusy,
  onUseBooster,
  onRestart,
  onOpenMap,
}: HudRailRightProps) {
  return (
    <aside className="game-panel hidden lg:flex w-[244px] shrink-0 flex-col gap-4 rounded-[24px] p-4 backdrop-blur-md">
      {/* Live combo readout */}
      <div className="min-h-[46px] px-1">
        <span className="text-xs font-medium tracking-wide text-[#BAE6FD]">
          Sequência
        </span>
        {combo >= 2 ? (
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-[#FEF08A] drop-shadow-[0_0_8px_rgba(253,224,71,0.7)]">
              ×{combo}
            </span>
            <span className="text-xs font-semibold text-[#FDE047]">Cascata!</span>
          </div>
        ) : (
          <p className="mt-1 text-[11px] leading-snug text-[#E0F2FE]/80">
            4 em linha = Listrada · L/T = Bomba · 5 = Prisma Solar
          </p>
        )}
      </div>

      <hr className="border-white/15" />

      {/* Bonus resources */}
      <div className="flex flex-col gap-1.5">
        <span className="px-1 text-xs font-medium tracking-wide text-[#BAE6FD]">
          Recursos bônus
        </span>

        {BONUS_ORDER.map((key) => {
          const meta = BONUS_META[key];
          const unlocked = isBonusUnlocked(key, claimedMilestones, maxUnlockedLevel);
          const unlockLevel = getBonusUnlockLevel(key);
          const count = unlocked ? boosters[key] : 0;
          const isActive = activeTool === key;
          const disabled = isBusy || !unlocked || (count <= 0 && !isActive);

          return (
            <button
              key={key}
              type="button"
              title={
                unlocked
                  ? meta.description
                  : `Desbloqueia ao completar o nível ${unlockLevel}.`
              }
              onClick={() => onUseBooster(key)}
              disabled={disabled}
              className={`flex w-full items-center justify-between rounded-[12px] border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap ${
                isActive
                  ? key === 'hand'
                    ? 'border-[#6EE7B7] bg-[#10B981]/30 text-[#ECFDF5]'
                    : 'border-[#FEF08A] bg-[#F59E0B]/35 text-[#FFFBEB]'
                  : 'border-white/18 bg-white/[0.08] text-[#FFFFFF] hover:border-[#FEF08A]/75 hover:bg-white/[0.16]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                {unlocked ? (
                  <BonusIcon kind={key} className="h-4 w-4 shrink-0" />
                ) : (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-white/60" />
                )}
                <span className="truncate">
                  {isActive ? 'Cancelar' : meta.label}
                </span>
              </span>
              <span className="font-mono-num ml-2 text-xs text-[#C7C1B2]">
                {unlocked ? count : `Nív. ${unlockLevel}`}
              </span>
            </button>
          );
        })}

        {activeTool === 'hand' && (
          <p className="px-1 pt-0.5 text-xs text-[#6EE7B7]">
            Escolha duas peças vizinhas para trocá-las livremente.
          </p>
        )}
        {activeTool === 'hammer' && (
          <p className="px-1 pt-0.5 text-xs text-[#FCD34D]">
            Toque em uma joia para quebrá-la sem gastar jogada.
          </p>
        )}
      </div>

      <hr className="border-white/15" />

      {/* Secondary actions */}
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          onClick={onRestart}
          className="flex items-center gap-1.5 text-xs text-[#C7C1B2] transition-colors hover:text-[#FAF7F0] whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reiniciar
        </button>
        <button
          type="button"
          onClick={onOpenMap}
          className="flex items-center gap-1.5 text-xs text-[#C7C1B2] transition-colors hover:text-[#FAF7F0] whitespace-nowrap"
        >
          <MapIcon className="h-3.5 w-3.5" />
          Fases
        </button>
      </div>
    </aside>
  );
}

interface MobileHudStripProps {
  movesLeft: number;
  score: number;
  objectives: ObjectiveProgress[];
  starsEarned: number;
  combo: number;
}

export function MobileHudTop({
  movesLeft,
  score,
  objectives,
  starsEarned,
  combo,
}: MobileHudStripProps) {
  return (
    <div className="game-panel flex lg:hidden w-full max-w-[min(96vw,74dvh,620px)] items-center justify-between gap-3 rounded-[18px] px-3 py-2 backdrop-blur-md">
      <div className="flex shrink-0 flex-col items-start">
        <span className="text-[10px] font-medium text-[#BAE6FD]">Jogadas</span>
        <span
          className={`font-mono-num text-xl font-bold leading-tight ${
            movesLeft <= 5 ? 'text-[#FDA4AF]' : 'text-[#FFFFFF]'
          }`}
        >
          {movesLeft}
        </span>
      </div>

      {objectives.length > 0 ? (
        <div className="flex items-center gap-3 overflow-x-auto">
          {objectives.map((obj, idx) => {
            const done = obj.current >= obj.target;
            const remaining = Math.max(0, obj.target - obj.current);
            return (
              <div key={idx} className="flex shrink-0 items-center gap-1">
                {obj.type === 'color' && obj.color ? (
                  <GemIcon color={obj.color} className="h-5 w-5" />
                ) : obj.type === 'ice' ? (
                  <IceIcon className="h-5 w-5" />
                ) : (
                  <Star className="h-4 w-4 text-[#F4D372]" />
                )}
                {done ? (
                  <Check className="h-3.5 w-3.5 text-[#34D399]" />
                ) : (
                  <span className="font-mono-num text-xs font-semibold text-[#FAF7F0]">
                    {remaining}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`h-4 w-4 ${
                starsEarned >= s
                  ? 'fill-[#F4D372] text-[#F4D372]'
                  : 'text-white/20'
              }`}
            />
          ))}
        </div>
      )}

      <div className="flex shrink-0 flex-col items-end">
        <span className="text-[10px] font-medium text-[#B9B3A4]">
          {combo >= 2 ? `Combo ×${combo}` : 'Pontos'}
        </span>
        <span className="font-mono-num text-lg font-bold leading-tight text-[#FAF7F0]">
          {score.toLocaleString('pt-BR')}
        </span>
      </div>
    </div>
  );
}

interface MobileBoosterBarProps {
  boosters: Boosters;
  claimedMilestones: number[];
  maxUnlockedLevel: number;
  activeTool: 'none' | 'hand' | 'hammer';
  isBusy: boolean;
  onUseBooster: (key: BoosterKey) => void;
}

export function MobileBoosterBar({
  boosters,
  claimedMilestones,
  maxUnlockedLevel,
  activeTool,
  isBusy,
  onUseBooster,
}: MobileBoosterBarProps) {
  return (
    <div className="flex lg:hidden w-full max-w-[min(96vw,74dvh,620px)] items-center gap-1.5 overflow-x-auto pb-0.5">
      {BONUS_ORDER.map((key) => {
        const meta = BONUS_META[key];
        const unlocked = isBonusUnlocked(key, claimedMilestones, maxUnlockedLevel);
        const unlockLevel = getBonusUnlockLevel(key);
        const count = unlocked ? boosters[key] : 0;
        const isActive = activeTool === key;
        return (
          <button
            key={key}
            type="button"
            title={
              unlocked
                ? meta.description
                : `Desbloqueia no nível ${unlockLevel}.`
            }
            onClick={() => onUseBooster(key)}
            disabled={isBusy || !unlocked || (count <= 0 && !isActive)}
            className={`flex min-h-[48px] min-w-[60px] flex-1 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[12px] border px-2 py-1 text-[10px] font-medium disabled:opacity-40 whitespace-nowrap backdrop-blur-md ${
              isActive
                ? key === 'hand'
                  ? 'border-[#6EE7B7] bg-[#10B981]/35 text-[#ECFDF5]'
                  : 'border-[#FEF08A] bg-[#F59E0B]/35 text-[#FFFBEB]'
                : 'border-white/55 bg-[#12457E]/82 text-[#FFFFFF] shadow-[0_3px_0_rgba(15,23,62,0.35)]'
            }`}
          >
            <div className="flex items-center gap-1">
              {unlocked ? (
                <>
                  <BonusIcon kind={key} className="h-3.5 w-3.5" />
                  <span className="font-mono-num text-[11px] font-semibold">
                    {count}
                  </span>
                </>
              ) : (
                <Lock className="h-3.5 w-3.5 text-white/70" />
              )}
            </div>
            <span className="text-[10px] text-[#C7C1B2]">
              {isActive
                ? 'Sair'
                : unlocked
                  ? meta.shortLabel
                  : `Nív. ${unlockLevel}`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
