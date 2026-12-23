import { User } from 'firebase/auth';
import {
  Check,
  Copy,
  LogOut,
  Music,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CharacterId, SavedProgress } from '../game/types';
import { detectProvider } from '../services/cloudSync';
import { CHARACTER_OPTIONS, WorldCharacter } from './WorldMascots';

interface SettingsModalProps {
  progress: SavedProgress;
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  syncState: 'idle' | 'syncing' | 'saved' | 'error';
  onUpdateSettings: (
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
  ) => void;
  onSignInGoogle: () => void;
  onSignInFacebook: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function SettingsModal({
  progress,
  user,
  authLoading,
  authError,
  syncState,
  onUpdateSettings,
  onSignInGoogle,
  onSignInFacebook,
  onSignOut,
  onClose,
}: SettingsModalProps) {
  const [nameDraft, setNameDraft] = useState(
    progress.customName || user?.displayName || '',
  );
  const [nameSaved, setNameSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSaveName = () => {
    const clean = nameDraft.trim().slice(0, 60);
    onUpdateSettings({ customName: clean });
    setNameSaved(true);
    window.setTimeout(() => setNameSaved(false), 1600);
  };

  const handleCopyCode = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const selectCharacter = (id: CharacterId) => {
    onUpdateSettings({ characterId: id });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4 backdrop-blur-[4px]">
      <div className="flex max-h-[90dvh] w-full max-w-[500px] flex-col overflow-hidden rounded-[22px] border border-[#E5C365]/35 bg-[#101814]/97 shadow-[0_30px_80px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2 text-[#FEF08A]">
            <Settings className="h-4 w-4" />
            <h2 className="font-display text-xl font-semibold text-[#FAF7F0]">
              Configurações
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#A9A395] hover:bg-white/10 hover:text-[#FAF7F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* 1. Nome do usuário */}
          <section className="space-y-2.5">
            <label
              htmlFor="player-name-input"
              className="text-xs font-semibold tracking-wide text-[#E5C365]"
            >
              Nome do jogador
            </label>
            <div className="flex items-center gap-2">
              <input
                id="player-name-input"
                type="text"
                maxLength={60}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveName();
                }}
                placeholder="Digite seu apelido..."
                className="h-10 flex-1 rounded-[10px] border border-white/12 bg-black/40 px-3 text-sm text-[#FAF7F0] placeholder:text-white/35 focus:border-[#E5C365]/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="brass-btn flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] px-4 text-xs font-semibold whitespace-nowrap"
              >
                {nameSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Salvo
                  </>
                ) : (
                  'Salvar'
                )}
              </button>
            </div>
          </section>

          <hr className="border-white/10" />

          {/* 2. Escolha de personagem */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold tracking-wide text-[#E5C365]">
                Personagem do mapa
              </span>
              <span className="text-[11px] text-[#A9A395]">
                {
                  CHARACTER_OPTIONS.find((c) => c.id === progress.characterId)
                    ?.name
                }
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {CHARACTER_OPTIONS.map((opt) => {
                const active = progress.characterId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => selectCharacter(opt.id)}
                    className={`flex flex-col items-center justify-center rounded-[12px] border px-2 py-2.5 transition-colors ${
                      active
                        ? 'border-[#F4D372] bg-[#E5C365]/18 text-[#FEF08A]'
                        : 'border-white/10 bg-white/[0.03] text-[#C4BEB0] hover:border-[#E5C365]/40 hover:text-[#FAF7F0]'
                    }`}
                  >
                    {opt.id === 'auto' ? (
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-[#E5C365]/50 bg-black/25">
                        <Sparkles className="h-6 w-6 text-[#F4D372]" />
                      </span>
                    ) : (
                      <WorldCharacter
                        character={opt.id}
                        className="h-14 w-14"
                        animated={false}
                      />
                    )}
                    <span className="mt-1.5 text-[11px] font-medium whitespace-nowrap">
                      {opt.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-white/10" />

          {/* 3. Som & Efeitos */}
          <section className="space-y-4">
            <span className="block text-xs font-semibold tracking-wide text-[#E5C365]">
              Som e efeitos
            </span>

            {/* Sound toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {progress.muted ? (
                  <VolumeX className="h-4 w-4 text-[#A9A395]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#6EE7B7]" />
                )}
                <span className="text-sm text-[#EAE5D9]">Áudio do jogo</span>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ muted: !progress.muted })}
                className={`rounded-[9px] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  !progress.muted
                    ? 'border-[#34D399]/60 bg-[#10B981]/20 text-[#A7F3D0]'
                    : 'border-white/15 bg-white/[0.04] text-[#A9A395]'
                }`}
              >
                {progress.muted ? 'Desativado' : 'Ativado'}
              </button>
            </div>

            {/* Background music toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Music
                  className={`h-4 w-4 ${
                    progress.musicEnabled && !progress.muted
                      ? 'text-[#FDE047]'
                      : 'text-[#A9A395]'
                  }`}
                />
                <span className="text-sm text-[#EAE5D9]">Música de fundo</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    musicEnabled: !progress.musicEnabled,
                    ...(progress.muted && !progress.musicEnabled
                      ? { muted: false }
                      : {}),
                  })
                }
                className={`rounded-[9px] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  progress.musicEnabled && !progress.muted
                    ? 'border-[#34D399]/60 bg-[#10B981]/20 text-[#A7F3D0]'
                    : 'border-white/15 bg-white/[0.04] text-[#A9A395]'
                }`}
              >
                {progress.musicEnabled && !progress.muted
                  ? 'Ativada'
                  : 'Desativada'}
              </button>
            </div>

            {/* Volume slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#B9B3A4]">
                <span>Volume</span>
                <span className="font-mono-num">
                  {progress.muted ? '0%' : `${Math.round(progress.volume * 100)}%`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={progress.muted ? 0 : Math.round(progress.volume * 100)}
                onChange={(e) => {
                  const v = Number(e.target.value) / 100;
                  onUpdateSettings({ volume: v, muted: v <= 0 });
                }}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-[#E5C365]"
              />
            </div>

            {/* Visual effects toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#F4D372]" />
                <div>
                  <span className="block text-sm text-[#EAE5D9]">
                    Animações e efeitos
                  </span>
                  <span className="block text-[11px] text-[#9A9587]">
                    Partículas, tremor e criaturas no mapa
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ effectsEnabled: !progress.effectsEnabled })
                }
                className={`shrink-0 rounded-[9px] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  progress.effectsEnabled
                    ? 'border-[#34D399]/60 bg-[#10B981]/20 text-[#A7F3D0]'
                    : 'border-white/15 bg-white/[0.04] text-[#A9A395]'
                }`}
              >
                {progress.effectsEnabled ? 'Ligado' : 'Desligado'}
              </button>
            </div>
          </section>

          <hr className="border-white/10" />

          {/* 4. Conexão e Login */}
          <section className="space-y-3">
            <span className="block text-xs font-semibold tracking-wide text-[#E5C365]">
              Conexão e login
            </span>

            {user ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-[12px] border border-white/10 bg-black/25 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#FAF7F0]">
                      {progress.customName || user.displayName || 'Jogador'}
                    </p>
                    <p className="truncate text-[11px] text-[#A9A395]">
                      {detectProvider(user) === 'facebook'
                        ? 'Facebook'
                        : 'Google'}
                      {user.email ? ` · ${user.email}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-medium ${
                      syncState === 'error'
                        ? 'text-[#FDA4AF]'
                        : syncState === 'syncing'
                          ? 'text-[#FCD34D]'
                          : 'text-[#6EE7B7]'
                    }`}
                  >
                    {syncState === 'syncing'
                      ? 'Salvando...'
                      : syncState === 'error'
                        ? 'Erro'
                        : 'Sincronizado'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <code className="flex-1 truncate rounded-[8px] border border-white/10 bg-black/40 px-2.5 py-2 font-mono text-[11px] text-[#FEF08A]">
                    {user.uid}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode()}
                    className="flex h-9 shrink-0 items-center gap-1 rounded-[8px] border border-[#E5C365]/40 bg-[#E5C365]/15 px-3 text-xs font-medium text-[#FEF08A] hover:bg-[#E5C365]/25"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Código
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-white/12 bg-white/[0.04] py-2.5 text-sm font-medium text-[#FDA4AF] hover:bg-white/[0.08]"
                >
                  <LogOut className="h-4 w-4" />
                  Sair da conta
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={onSignInGoogle}
                  className="flex w-full items-center justify-center gap-2.5 rounded-[11px] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] shadow transition-colors hover:bg-[#F3F4F6] disabled:opacity-50"
                >
                  Entrar com Google (Gmail)
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={onSignInFacebook}
                  className="flex w-full items-center justify-center gap-2.5 rounded-[11px] bg-[#1877F2] px-4 py-2.5 text-sm font-semibold text-white shadow transition-colors hover:bg-[#166FE5] disabled:opacity-50"
                >
                  Entrar com Facebook
                </button>
                {authError && (
                  <p className="rounded-[10px] border border-[#FB7185]/35 bg-[#881337]/30 px-3 py-2 text-xs leading-relaxed text-[#FECDD3]">
                    {authError}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
