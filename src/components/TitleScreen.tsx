import { User } from 'firebase/auth';
import {
  Play,
  Settings,
  Trophy,
  UserCircle2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CharacterId, SavedProgress } from '../game/types';
import { GemIcon } from './GemIcon';
import { WorldAmbienceLayer, WorldCharacter } from './WorldMascots';

const TITLE_BG_URL =
  '/src/assets/images/cristal_boom_title_bg_1798039974071.jpg';

interface TitleScreenProps {
  progress: SavedProgress;
  authUser: User | null;
  onStart: () => void;
  onOpenRanking: () => void;
  onOpenAccount: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
}

const SIDE_POOL: Array<Exclude<CharacterId, 'auto'>> = [
  'panda',
  'coelho',
  'gato',
  'pinguim',
  'coruja',
  'tartaruga',
  'gecko',
  'raposa',
];

export function TitleScreen({
  progress,
  authUser,
  onStart,
  onOpenRanking,
  onOpenAccount,
  onOpenSettings,
  onToggleMute,
}: TitleScreenProps) {
  const [bgFailed, setBgFailed] = useState(false);

  const mainMascot: Exclude<CharacterId, 'auto'> =
    progress.characterId === 'auto' ? 'raposa' : progress.characterId;

  const [leftMascot, rightMascot] = useMemo(() => {
    const others = SIDE_POOL.filter((id) => id !== mainMascot);
    return [others[0], others[1]] as const;
  }, [mainMascot]);

  const playerLabel = authUser
    ? progress.customName.trim() ||
      authUser.displayName?.split(' ')[0] ||
      'Conta'
    : 'Entrar';

  return (
    <div
      className="relative flex h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 py-6"
      style={{
        background:
          'linear-gradient(180deg, #38BDF8 0%, #BAE6FD 48%, #86EFAC 100%)',
      }}
    >
      {/* Full-bleed joyful Cristal Boom opening artwork */}
      {!bgFailed ? (
        <img
          src={TITLE_BG_URL}
          alt="Mundo colorido do Cristal Boom"
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#38BDF8_0%,#7DD3FC_42%,#FDE68A_65%,#4ADE80_100%)]"
        />
      )}

      {/* Subtle bright sky-center lift so logo pops cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.12)_0%,rgba(14,116,144,0.16)_100%)]"
      />

      {/* Lively animated butterflies, clouds, sunbeams & sparkles */}
      <WorldAmbienceLayer biome="forest" enabled={progress.effectsEnabled} />

      {/* Center hero stack: Logo emblem -> Cheering Mascot Trio -> Play CTA */}
      <div className="relative z-10 flex w-full max-w-[680px] flex-col items-center text-center">
        {/* Sparkling floating jewels framing the Cristal Boom emblem */}
        <div className="relative flex flex-col items-center px-6 pt-3 pb-2">
          <GemIcon
            color="rubi"
            className="pointer-events-none hidden sm:block absolute -left-8 -top-3 h-12 w-12 -rotate-12 anim-world-bob drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
          />
          <GemIcon
            color="safira"
            className="pointer-events-none hidden sm:block absolute -right-8 -top-2 h-12 w-12 rotate-12 anim-world-bob drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
          />
          <GemIcon
            color="esmeralda"
            className="pointer-events-none hidden sm:block absolute -left-12 bottom-3 h-10 w-10 rotate-6 anim-world-bob drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
          />
          <GemIcon
            color="perola"
            className="pointer-events-none hidden sm:block absolute -right-12 bottom-3 h-10 w-10 -rotate-6 anim-world-bob drop-shadow-[0_6px_8px_rgba(0,0,0,0.45)]"
          />

          {/* Bold glossy storybook logo typography */}
          <h1
            className="font-display select-none text-[clamp(3.3rem,10vw,5.8rem)] font-bold leading-[0.94] tracking-tight"
            style={{
              backgroundImage:
                'linear-gradient(180deg, #FFFFFF 0%, #FEF08A 46%, #F97316 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter:
                'drop-shadow(0 5px 0 #7C2D12) drop-shadow(0 12px 24px rgba(15,23,42,0.42))',
            }}
          >
            Cristal
            <br />
            Boom
          </h1>

          {/* Compact mobile floating gem row */}
          <div className="mt-3 flex items-center justify-center gap-2 sm:gap-3">
            {(['rubi', 'perola', 'topazio', 'esmeralda', 'safira', 'ametista'] as const).map(
              (c) => (
                <GemIcon
                  key={c}
                  color={c}
                  className="h-7 w-7 sm:h-8 sm:w-8 drop-shadow-[0_4px_5px_rgba(0,0,0,0.5)]"
                />
              ),
            )}
          </div>
        </div>

        {/* Cheering animal trio */}
        <div className="mt-2 sm:mt-4 flex items-end justify-center gap-1 sm:gap-3">
          <WorldCharacter
            character={leftMascot}
            animated={progress.effectsEnabled}
            className="h-20 w-20 sm:h-24 sm:w-24 -rotate-6 translate-y-1"
          />
          <WorldCharacter
            character={mainMascot}
            animated={progress.effectsEnabled}
            className="h-28 w-28 sm:h-36 sm:w-36"
          />
          <WorldCharacter
            character={rightMascot}
            animated={progress.effectsEnabled}
            className="h-20 w-20 sm:h-24 sm:w-24 rotate-6 translate-y-1"
          />
        </div>

        {/* Primary Play CTA */}
        <button
          type="button"
          onClick={onStart}
          className="brass-btn group mt-3 flex min-h-[60px] items-center justify-center gap-3 rounded-[22px] px-12 py-4 text-xl sm:text-2xl font-bold tracking-wide transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white whitespace-nowrap"
        >
          <Play className="h-6 w-6 fill-current transition-transform group-hover:translate-x-0.5" />
          {progress.maxUnlockedLevel > 1 ? 'Continuar' : 'Jogar'}
        </button>

        <p className="mt-2.5 text-xs sm:text-sm font-semibold text-white drop-shadow-[0_2px_6px_rgba(15,23,42,0.85)]">
          Nível {progress.maxUnlockedLevel} de 1.000
        </p>

        {/* Quiet secondary action row */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenRanking}
            className="flex min-h-[42px] items-center gap-1.5 rounded-[14px] border-2 border-white/60 bg-[#15243F]/78 px-4 py-2 text-xs sm:text-sm font-semibold text-[#FEF08A] shadow-lg backdrop-blur-md transition-colors hover:bg-[#1E345A]/90 whitespace-nowrap"
          >
            <Trophy className="h-4 w-4" />
            Ranking
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="flex min-h-[42px] items-center gap-1.5 rounded-[14px] border-2 border-white/60 bg-[#15243F]/78 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#1E345A]/90 whitespace-nowrap"
          >
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || 'Conta'}
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded-full object-cover"
              />
            ) : (
              <UserCircle2 className="h-4 w-4 text-[#BAE6FD]" />
            )}
            <span className="max-w-[110px] truncate">{playerLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-h-[42px] items-center gap-1.5 rounded-[14px] border-2 border-white/60 bg-[#15243F]/78 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#1E345A]/90 whitespace-nowrap"
          >
            <Settings className="h-4 w-4" />
            Configurações
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={progress.muted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-[42px] w-[42px] items-center justify-center rounded-[14px] border-2 border-white/60 bg-[#15243F]/78 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#1E345A]/90"
          >
            {progress.muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
