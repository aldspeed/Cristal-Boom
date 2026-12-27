import {
  Clock,
  Gift,
  Heart,
  Map as MapIcon,
  PlusCircle,
  RotateCcw,
  Star,
} from 'lucide-react';
import { formatRegenCountdown } from '../game/lives';
import {
  BoosterKey,
  Boosters,
  CharacterId,
  LIFE_REGEN_MS,
  MAX_LIVES,
} from '../game/types';
import { BONUS_META, BONUS_ORDER, BonusIcon } from './BonusIcons';
import { WorldCharacter } from './WorldMascots';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onMap: () => void;
}

export function PauseModal({ onResume, onRestart, onMap }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[5px]">
      <div className="game-panel w-full max-w-[348px] rounded-[26px] p-6 text-center backdrop-blur-md">
        <h2 className="font-display text-3xl font-semibold text-[#FFFFFF]">
          Pausado
        </h2>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="brass-btn w-full rounded-[11px] py-3 text-sm font-semibold whitespace-nowrap"
          >
            Continuar
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full rounded-[11px] border border-white/12 bg-white/[0.04] py-3 text-sm font-medium text-[#EAE5D9] hover:bg-white/[0.09] whitespace-nowrap"
          >
            Reiniciar
          </button>
          <button
            type="button"
            onClick={onMap}
            className="w-full rounded-[11px] py-2.5 text-sm text-[#A9A395] hover:text-[#FAF7F0] whitespace-nowrap"
          >
            Caminho de fases
          </button>
        </div>
      </div>
    </div>
  );
}

interface RoundSummaryModalProps {
  levelNumber: number;
  levelTitle: string;
  score: number;
  movesBonus: number;
  starsEarned: number;
  isNewRecord: boolean;
  milestoneReward: Partial<Boosters> | null;
  unlockedBonus?: BoosterKey | null;
  isRandomReward?: boolean;
  mascot?: Exclude<CharacterId, 'auto'>;
  effectsEnabled?: boolean;
  onNext: () => void;
  onReplay: () => void;
  onMap: () => void;
}

export function RoundSummaryModal({
  levelNumber,
  levelTitle,
  score,
  movesBonus,
  starsEarned,
  isNewRecord,
  milestoneReward,
  unlockedBonus = null,
  isRandomReward = false,
  mascot = 'raposa',
  effectsEnabled = true,
  onNext,
  onReplay,
  onMap,
}: RoundSummaryModalProps) {
  const rewardKeys = milestoneReward
    ? BONUS_ORDER.filter((k) => (milestoneReward[k] ?? 0) > 0)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/58 p-4 backdrop-blur-[6px]">
      <div className="game-panel w-full max-w-[424px] rounded-[28px] p-7 text-center backdrop-blur-md">
        <div className="-mt-14 mb-1 flex justify-center">
          <WorldCharacter
            character={mascot}
            animated={effectsEnabled}
            className="h-24 w-24"
          />
        </div>
        <p className="text-xs font-semibold tracking-wide text-[#FEF08A]">
          Nível {levelNumber} · {levelTitle}
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#FFFFFF]">
          {milestoneReward ? 'Marco Concluído!' : 'Vitória!'}
        </h2>

        {/* Animated stars */}
        <div className="mt-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((s) => {
            const earned = starsEarned >= s;
            return (
              <Star
                key={s}
                style={{ animationDelay: `${s * 120}ms` }}
                className={`${
                  s === 2 ? '-mt-2 h-12 w-12' : 'h-9 w-9'
                } ${
                  earned
                    ? 'anim-star-pop fill-[#F4D372] text-[#FDE68A] drop-shadow-[0_0_12px_rgba(244,211,114,0.55)]'
                    : 'fill-white/5 text-white/20'
                }`}
              />
            );
          })}
        </div>

        <div className="mt-5 border-y border-white/10 py-3.5">
          <div className="font-mono-num text-4xl font-bold text-[#FAF7F0]">
            {score.toLocaleString('pt-BR')}
          </div>
          <p className="mt-1 text-xs text-[#A9A395]">
            {isNewRecord
              ? 'Novo recorde alcançado'
              : movesBonus > 0
                ? `Inclui +${movesBonus.toLocaleString('pt-BR')} por jogadas restantes`
                : 'Pontuação final'}
          </p>
        </div>

        {/* 20-Level Milestone Bonus Chest Reward */}
        {milestoneReward && rewardKeys.length > 0 && (
          <div className="mt-4 rounded-[14px] border border-[#F4D372]/45 bg-[#2A200E]/65 p-3.5">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#FEF08A]">
              <Gift className="h-4 w-4 text-[#F4D372]" />
              {unlockedBonus
                ? `Novo bônus desbloqueado: ${BONUS_META[unlockedBonus].label}!`
                : isRandomReward
                  ? 'Baú de bônus aleatórios!'
                  : 'Recompensa de recursos bônus'}
            </div>
            <div
              className={`mt-3 grid gap-2 ${
                rewardKeys.length === 1
                  ? 'grid-cols-1 max-w-[140px] mx-auto'
                  : rewardKeys.length === 2
                    ? 'grid-cols-2 max-w-[240px] mx-auto'
                    : 'grid-cols-3 sm:grid-cols-4'
              }`}
            >
              {rewardKeys.map((k) => (
                <div
                  key={k}
                  className="flex flex-col items-center rounded-[9px] border border-white/10 bg-black/30 px-2 py-2"
                >
                  <BonusIcon kind={k} className="h-5 w-5" />
                  <span className="font-mono-num mt-1 text-sm font-bold text-[#FAF7F0]">
                    +{milestoneReward[k]}
                  </span>
                  <span className="text-[10px] text-[#C4BEB0]">
                    {BONUS_META[k].label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onNext}
            className="brass-btn w-full rounded-[11px] py-3.5 text-sm font-semibold whitespace-nowrap"
          >
            Próximo nível
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onReplay}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-[11px] border border-white/12 bg-white/[0.04] py-2.5 text-sm text-[#EAE5D9] hover:bg-white/[0.09] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Repetir
            </button>
            <button
              type="button"
              onClick={onMap}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-[11px] border border-white/12 bg-white/[0.04] py-2.5 text-sm text-[#EAE5D9] hover:bg-white/[0.09] whitespace-nowrap"
            >
              <MapIcon className="h-3.5 w-3.5" />
              Fases
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  levelNumber: number;
  score: number;
  highScore: number;
  extraMovesCount: number;
  onUseExtraMoves: () => void;
  onRetry: () => void;
  onMap: () => void;
}

export function GameOverModal({
  levelNumber,
  score,
  highScore,
  extraMovesCount,
  onUseExtraMoves,
  onRetry,
  onMap,
}: GameOverModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/58 p-4 backdrop-blur-[6px]">
      <div className="game-panel w-full max-w-[388px] rounded-[28px] p-7 text-center backdrop-blur-md">
        <p className="text-xs font-semibold tracking-wide text-[#FDA4AF]">
          Nível {levelNumber}
        </p>
        <h2 className="font-display mt-1 text-3xl font-semibold text-[#FFFFFF]">
          Sem jogadas
        </h2>

        <div className="mt-5 border-y border-white/10 py-4">
          <div className="font-mono-num text-4xl font-bold text-[#FAF7F0]">
            {score.toLocaleString('pt-BR')}
          </div>
          <p className="font-mono-num mt-1 text-xs text-[#A9A395]">
            Recorde · {highScore.toLocaleString('pt-BR')} pts
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {extraMovesCount > 0 && (
            <button
              type="button"
              onClick={onUseExtraMoves}
              className="brass-btn flex w-full items-center justify-center gap-2 rounded-[11px] py-3.5 text-sm font-semibold whitespace-nowrap"
            >
              <PlusCircle className="h-4 w-4" />
              Continuar com +5 jogadas ({extraMovesCount})
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className={`flex w-full items-center justify-center gap-2 rounded-[11px] py-3 text-sm font-semibold whitespace-nowrap ${
              extraMovesCount > 0
                ? 'border border-white/12 bg-white/[0.04] text-[#EAE5D9] hover:bg-white/[0.09]'
                : 'brass-btn'
            }`}
          >
            <RotateCcw className="h-4 w-4" />
            Tentar novamente
          </button>
          <button
            type="button"
            onClick={onMap}
            className="w-full rounded-[11px] py-2.5 text-sm text-[#A9A395] hover:text-[#FAF7F0] whitespace-nowrap"
          >
            Caminho de fases
          </button>
        </div>
      </div>
    </div>
  );
}

type GlossyHeartState = 'full' | 'losing' | 'charging' | 'empty';

function GlossyHeart({
  state,
  idSuffix,
  delayMs = 0,
  className = 'h-9 w-9',
}: {
  state: GlossyHeartState;
  idSuffix: string;
  delayMs?: number;
  className?: string;
}) {
  const gradId = `glossy-heart-${idSuffix}`;
  const isLit = state === 'full';
  const isLosing = state === 'losing';
  const isCharging = state === 'charging';

  const topColor = isLit
    ? '#FF8FAB'
    : isLosing
      ? '#FDA4AF'
      : isCharging
        ? '#FDE047'
        : '#CBD5E1';
  const bottomColor = isLit
    ? '#E11D48'
    : isLosing
      ? '#F43F5E'
      : isCharging
        ? '#F97316'
        : '#64748B';

  const animClass = isLit
    ? 'anim-heart-wave'
    : isLosing
      ? 'anim-heart-lost'
      : isCharging
        ? 'anim-heart-charge'
        : '';

  return (
    <span
      className={`relative inline-flex items-center justify-center ${animClass}`}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <svg
        viewBox="0 0 36 36"
        className={`${className} drop-shadow-[0_4px_8px_rgba(15,23,62,0.34)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={topColor} />
            <stop offset="100%" stopColor={bottomColor} />
          </linearGradient>
        </defs>
        <path
          d="M18 31.2 C7.8 23.8, 3.2 17.6, 3.2 11.7 C3.2 7.1, 6.8 3.6, 11.3 3.6 C14.3 3.6, 16.7 5.2, 18 7.6 C19.3 5.2, 21.7 3.6, 24.7 3.6 C29.2 3.6, 32.8 7.1, 32.8 11.7 C32.8 17.6, 28.2 23.8, 18 31.2 Z"
          fill={`url(#${gradId})`}
          fillOpacity={state === 'empty' ? 0.5 : 1}
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {(isLit || isLosing || isCharging) && (
          <ellipse
            cx="11.2"
            cy="10.4"
            rx="3.1"
            ry="2"
            transform="rotate(-28 11.2 10.4)"
            fill="#FFFFFF"
            fillOpacity="0.72"
          />
        )}
        {isLosing && (
          <path
            d="M18 8 L15.8 13.8 L19.6 17.8 L16.9 23.2 L18.5 29"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
      {isLosing && (
        <span className="anim-badge-float font-mono-num pointer-events-none absolute -top-3 -right-2 rounded-full border-2 border-white bg-[#E11D48] px-1.5 py-0.5 text-[10px] font-black leading-none text-white shadow-md">
          -1
        </span>
      )}
      {isCharging && (
        <span className="anim-badge-float pointer-events-none absolute -top-2.5 -right-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#F59E0B] text-white shadow-md">
          <Clock className="h-3 w-3 stroke-[2.6]" />
        </span>
      )}
    </span>
  );
}

function ModalSparkles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[30px]" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        className="anim-ribbon-sparkle absolute top-4 left-5 h-5 w-5 text-[#FEF08A]"
        fill="currentColor"
      >
        <path d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        style={{ animationDelay: '0.7s' }}
        className="anim-ribbon-sparkle absolute top-7 right-6 h-4 w-4 text-white"
        fill="currentColor"
      >
        <path d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        style={{ animationDelay: '1.2s' }}
        className="anim-ribbon-sparkle absolute bottom-24 left-4 h-3.5 w-3.5 text-[#FDE68A]"
        fill="currentColor"
      >
        <path d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        style={{ animationDelay: '0.4s' }}
        className="anim-ribbon-sparkle absolute bottom-28 right-5 h-4 w-4 text-[#FBCFE8]"
        fill="currentColor"
      >
        <path d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z" />
      </svg>
    </div>
  );
}

interface ExitConfirmModalProps {
  lives: number;
  actionLabel?: 'sair' | 'reiniciar';
  mascot?: Exclude<CharacterId, 'auto'>;
  effectsEnabled?: boolean;
  onStay: () => void;
  onConfirmLeave: () => void;
}

export function ExitConfirmModal({
  lives,
  actionLabel = 'sair',
  mascot = 'raposa',
  effectsEnabled = true,
  onStay,
  onConfirmLeave,
}: ExitConfirmModalProps) {
  const clampedLives = Math.max(0, Math.min(MAX_LIVES, lives));
  const afterLives = Math.max(0, clampedLives - 1);
  const isLastLife = clampedLives <= 1;
  const isRestart = actionLabel === 'reiniciar';

  return (
    <div className="anim-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#0F172A]/62 p-4 pt-12 backdrop-blur-[6px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-confirm-title"
        className="candy-modal-rose anim-modal-candy-pop relative w-full max-w-[376px] rounded-[34px] px-6 pt-6 pb-6 text-center"
      >
        <ModalSparkles />

        {/* Mascot peeking over the top edge */}
        <div className="relative z-10 -mt-20 mb-1 flex items-end justify-center">
          <div className="anim-world-bob relative">
            <WorldCharacter
              character={mascot}
              animated={effectsEnabled}
              className="h-24 w-24 drop-shadow-[0_10px_18px_rgba(15,23,62,0.4)]"
            />
          </div>
          <div className="anim-heart-wobble -ml-4 mb-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-b from-[#FDA4AF] to-[#E11D48] shadow-[0_6px_14px_rgba(190,18,60,0.45)]">
            <Heart className="h-5 w-5 fill-white text-white" aria-hidden="true" />
          </div>
        </div>

        <h2
          id="exit-confirm-title"
          className="font-display relative z-10 mt-1 text-3xl font-bold leading-tight text-white [text-shadow:0_3px_0_rgba(88,28,135,0.48)]"
        >
          {isRestart ? 'Recomeçar agora?' : 'Ei, já vai embora?'}
        </h2>
        <p className="relative z-10 mt-2 text-[15px] font-medium leading-snug text-white/95 [text-shadow:0_1px_2px_rgba(15,23,62,0.3)]">
          {isRestart ? 'Se reiniciar agora,' : 'Se sair da fase agora,'} você vai
          perder{' '}
          <span className="font-extrabold text-[#FEF08A]">1 coraçãozinho!</span>
        </p>

        {/* Visual 5-heart tray */}
        <div
          className="relative z-10 mt-4 rounded-[22px] border-2 border-white/55 bg-[#1E1B4B]/38 px-3 py-3.5 shadow-[inset_0_3px_8px_rgba(15,23,62,0.32)]"
          aria-label={`De ${clampedLives} para ${afterLives} corações`}
        >
          <div className="flex items-center justify-center gap-1.5">
            {Array.from({ length: MAX_LIVES }).map((_, idx) => {
              const state: GlossyHeartState =
                idx < afterLives
                  ? 'full'
                  : idx === clampedLives - 1 && clampedLives > 0
                    ? 'losing'
                    : 'empty';
              return (
                <GlossyHeart
                  key={idx}
                  state={state}
                  idSuffix={`exit-${idx}`}
                  delayMs={idx * 110}
                  className="h-10 w-10"
                />
              );
            })}
          </div>
          <p className="font-mono-num mt-2 text-xs font-bold text-[#FEF9C3]">
            {clampedLives} → {afterLives} corações
          </p>
        </div>

        {isLastLife && (
          <p className="relative z-10 mt-3 rounded-[16px] border-2 border-[#FEF08A]/85 bg-[#F59E0B]/35 px-3 py-2 text-xs font-bold leading-snug text-[#FEF9C3] shadow-sm">
            É o seu último coraçãozinho! Depois, um novo volta em 20 minutos.
          </p>
        )}

        <div className="relative z-10 mt-5 flex flex-col gap-3">
          <button
            type="button"
            onClick={onStay}
            className="candy-btn-mint flex w-full items-center justify-center gap-2 rounded-[18px] py-3.5 text-base font-extrabold whitespace-nowrap transition-transform hover:scale-[1.02]"
          >
            <Heart className="h-5 w-5 fill-[#065F46] text-[#065F46]" aria-hidden="true" />
            Permanecer e jogar!
          </button>
          <button
            type="button"
            onClick={onConfirmLeave}
            className="candy-btn-berry w-full rounded-[16px] py-2.5 text-sm font-bold whitespace-nowrap transition-transform hover:scale-[1.01]"
          >
            {isRestart ? 'Reiniciar mesmo assim' : 'Sair mesmo assim'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface NoLivesModalProps {
  lives: number;
  msToNext: number;
  mascot?: Exclude<CharacterId, 'auto'>;
  effectsEnabled?: boolean;
  onClose: () => void;
}

export function NoLivesModal({
  lives,
  msToNext,
  mascot = 'raposa',
  effectsEnabled = true,
  onClose,
}: NoLivesModalProps) {
  const clampedLives = Math.max(0, Math.min(MAX_LIVES, lives));
  const isEmpty = clampedLives <= 0;
  const isFull = clampedLives >= MAX_LIVES;
  const regenProgress = isFull
    ? 1
    : Math.max(0.04, Math.min(1, 1 - msToNext / LIFE_REGEN_MS));

  return (
    <div className="anim-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center bg-[#0F172A]/62 p-4 pt-12 backdrop-blur-[6px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="no-lives-title"
        className="candy-modal-sky anim-modal-candy-pop relative w-full max-w-[376px] rounded-[34px] px-6 pt-6 pb-6 text-center"
      >
        <ModalSparkles />

        {/* Mascot peeking over the top edge */}
        <div className="relative z-10 -mt-20 mb-1 flex items-end justify-center">
          <div className="anim-world-bob relative">
            <WorldCharacter
              character={mascot}
              animated={effectsEnabled}
              className="h-24 w-24 drop-shadow-[0_10px_18px_rgba(15,23,62,0.4)]"
            />
          </div>
          <div
            className={`${
              isEmpty ? 'anim-clock-tick bg-gradient-to-b from-[#FEF08A] to-[#F59E0B]' : 'anim-heart-wave bg-gradient-to-b from-[#FDA4AF] to-[#E11D48]'
            } -ml-4 mb-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-[0_6px_14px_rgba(15,23,62,0.38)]`}
          >
            {isEmpty ? (
              <Clock className="h-5 w-5 text-[#451A03] stroke-[2.5]" aria-hidden="true" />
            ) : (
              <Heart className="h-5 w-5 fill-white text-white" aria-hidden="true" />
            )}
          </div>
        </div>

        <h2
          id="no-lives-title"
          className="font-display relative z-10 mt-1 text-3xl font-bold leading-tight text-white [text-shadow:0_3px_0_rgba(49,46,129,0.52)]"
        >
          {isEmpty
            ? 'Hora do descanso!'
            : isFull
              ? 'Energia total!'
              : `${clampedLives} de ${MAX_LIVES} corações`}
        </h2>

        <p className="relative z-10 mt-2 text-[15px] font-medium leading-snug text-white/95 [text-shadow:0_1px_2px_rgba(15,23,62,0.28)]">
          {isEmpty
            ? 'Seus corações estão recarregando magia! Um novo coraçãozinho volta rapidinho.'
            : isFull
              ? 'Todos os seus corações estão cheios e brilhando. Bora quebrar cristais!'
              : 'Um novo coraçãozinho está se enchendo de brilho a cada 20 minutos.'}
        </p>

        {/* Visual 5-heart row */}
        <div
          className="relative z-10 mt-4 flex items-center justify-center gap-1.5 rounded-[22px] border-2 border-white/55 bg-[#1E1B4B]/38 px-3 py-3.5 shadow-[inset_0_3px_8px_rgba(15,23,62,0.32)]"
          aria-label={`${clampedLives} de ${MAX_LIVES} corações`}
        >
          {Array.from({ length: MAX_LIVES }).map((_, idx) => {
            const state: GlossyHeartState =
              idx < clampedLives
                ? 'full'
                : idx === clampedLives && !isFull
                  ? 'charging'
                  : 'empty';
            return (
              <GlossyHeart
                key={idx}
                state={state}
                idSuffix={`nolives-${idx}`}
                delayMs={idx * 120}
                className="h-10 w-10"
              />
            );
          })}
        </div>

        {!isFull && (
          <div className="relative z-10 mt-3.5 rounded-[20px] border-2 border-white/55 bg-[#1E1B4B]/42 px-4 py-3 shadow-[inset_0_2px_8px_rgba(15,23,62,0.34)]">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#FEF9C3]">
              <Clock className="anim-clock-tick h-4 w-4 text-[#FDE047]" aria-hidden="true" />
              Próximo coração em
            </div>
            <div className="font-mono-num mt-1 text-4xl font-extrabold tracking-tight text-white [text-shadow:0_3px_0_rgba(49,46,129,0.55)]">
              {formatRegenCountdown(msToNext)}
            </div>
            <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full border-2 border-white/70 bg-black/30 p-0.5">
              <div
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FDA4AF] via-[#FDE047] to-[#4ADE80] transition-transform duration-500 ease-out"
                style={{ transform: `scaleX(${regenProgress})` }}
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="candy-play-btn relative z-10 mt-5 w-full rounded-[18px] py-3.5 text-base font-extrabold whitespace-nowrap transition-transform hover:scale-[1.02]"
        >
          {isEmpty ? 'Combinado!' : isFull ? 'Bora jogar!' : 'Entendi!'}
        </button>
      </div>
    </div>
  );
}
