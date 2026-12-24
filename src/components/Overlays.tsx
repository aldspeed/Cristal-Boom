import { Gift, Map as MapIcon, PlusCircle, RotateCcw, Star } from 'lucide-react';
import { BoosterKey, Boosters, CharacterId } from '../game/types';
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
