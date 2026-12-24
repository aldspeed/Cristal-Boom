import { User } from 'firebase/auth';
import {
  Play,
  Settings,
  Trophy,
  UserCircle2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import { SavedProgress } from '../game/types';

const TITLE_FULL_PORTRAIT_URL =
  '/src/assets/images/title_full_portrait_1798129153983.jpg';
const TITLE_FALLBACK_URL = '/assets/aistudio/Logo_Cristal_Boom_3_714a173c.webp';

interface TitleScreenProps {
  progress: SavedProgress;
  authUser: User | null;
  onStart: () => void;
  onOpenRanking: () => void;
  onOpenAccount: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
}

const SPARKLES = [
  { left: '10%', top: '16%', size: 22, delay: '0s', color: '#FEF08A' },
  { left: '88%', top: '14%', size: 24, delay: '0.7s', color: '#FFFFFF' },
  { left: '14%', top: '66%', size: 18, delay: '1.2s', color: '#F9A8D4' },
  { left: '86%', top: '68%', size: 20, delay: '0.4s', color: '#7DD3FC' },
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
  const [imgSrc, setImgSrc] = useState(TITLE_FULL_PORTRAIT_URL);
  const [bgFailed, setBgFailed] = useState(false);

  const playerLabel = authUser
    ? progress.customName.trim() ||
      authUser.displayName?.split(' ')[0] ||
      'Conta'
    : 'Entrar';

  const handleImgError = () => {
    if (imgSrc !== TITLE_FALLBACK_URL) {
      setImgSrc(TITLE_FALLBACK_URL);
    } else {
      setBgFailed(true);
    }
  };

  return (
    <div
      className="relative flex h-dvh w-full flex-col items-center justify-between overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #007BE5 0%, #24A0F7 48%, #5CC6FF 82%, #1D90EC 100%)',
      }}
    >
      {/* Full-bleed edge-to-edge wallpaper: fills 100% of portrait screens directly; on wide landscape screens pairs a matching blurred sky fill behind the crisp artwork */}
      {!bgFailed ? (
        <>
          <img
            src={imgSrc}
            alt=""
            aria-hidden="true"
            draggable={false}
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 hidden landscape:block h-full w-full scale-115 object-cover blur-2xl opacity-85 select-none"
          />
          <img
            src={imgSrc}
            alt="Cristal Boom com Coruja, Coala e Raposinha"
            draggable={false}
            referrerPolicy="no-referrer"
            onError={handleImgError}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_46%] landscape:object-contain landscape:object-center select-none"
          />
        </>
      ) : (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <h1
            className="font-display select-none text-center text-[clamp(3.3rem,10vw,5.8rem)] font-bold leading-[0.94] tracking-tight"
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
        </div>
      )}

      {/* Subtle twinkling star accents over open sky */}
      {progress.effectsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {SPARKLES.map((sp, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              style={{
                left: sp.left,
                top: sp.top,
                width: sp.size,
                height: sp.size,
                animationDelay: sp.delay,
              }}
              className="anim-world-twinkle absolute drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]"
            >
              <path
                d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
                fill={sp.color}
              />
            </svg>
          ))}
        </div>
      )}

      {/* Floating top-right utility buttons respecting safe-area insets */}
      <div className="relative z-20 flex w-full items-center justify-end gap-2 px-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={progress.muted ? 'Ativar som' : 'Silenciar som'}
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/80 bg-[#0369A1]/68 text-white shadow-[0_6px_16px_rgba(2,6,23,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#0284C7]/85 active:scale-95"
        >
          {progress.muted ? (
            <VolumeX className="h-4.5 w-4.5" />
          ) : (
            <Volume2 className="h-4.5 w-4.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Configurações"
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white/80 bg-[#0369A1]/68 text-white shadow-[0_6px_16px_rgba(2,6,23,0.28)] backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#0284C7]/85 active:scale-95"
        >
          <Settings className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Bottom play controls nestled directly in the open sparkling sky beneath the clouds */}
      <div className="relative z-20 flex w-full max-w-[460px] shrink-0 flex-col items-center gap-2.5 px-4 pb-[max(1.4rem,env(safe-area-inset-bottom))] text-center">
        <button
          type="button"
          onClick={onStart}
          className="candy-play-btn group flex min-h-[60px] w-full max-w-[270px] items-center justify-center gap-3 rounded-[24px] px-10 py-3.5 text-xl sm:text-2xl font-bold tracking-wide transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white whitespace-nowrap"
        >
          <Play className="h-6 w-6 fill-current transition-transform group-hover:translate-x-0.5" />
          {progress.maxUnlockedLevel > 1 ? 'Continuar' : 'Jogar'}
        </button>

        <p className="text-xs sm:text-sm font-semibold text-white drop-shadow-[0_2px_6px_rgba(3,105,161,0.95)]">
          Nível {progress.maxUnlockedLevel} de 1.000
        </p>

        <div className="flex items-center justify-center gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={onOpenRanking}
            className="flex min-h-[42px] items-center gap-1.5 rounded-[16px] border-2 border-white/80 bg-[#0369A1]/78 px-4 py-2 text-xs sm:text-sm font-semibold text-[#FEF08A] shadow-lg backdrop-blur-md transition-colors hover:bg-[#0284C7]/90 whitespace-nowrap"
          >
            <Trophy className="h-4 w-4" />
            Ranking
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="flex min-h-[42px] items-center gap-1.5 rounded-[16px] border-2 border-white/80 bg-[#0369A1]/78 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#0284C7]/90 whitespace-nowrap"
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
        </div>
      </div>
    </div>
  );
}
