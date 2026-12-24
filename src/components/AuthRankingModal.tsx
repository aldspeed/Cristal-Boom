import { User } from 'firebase/auth';
import {
  Check,
  Copy,
  LogOut,
  Medal,
  RefreshCw,
  Star,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  LeaderboardEntry,
  addFriendByUid,
  detectProvider,
  fetchFacebookAndFriendsLeaderboard,
  fetchGlobalLeaderboard,
  fetchGoogleLeaderboard,
  removeFriendByUid,
} from '../services/cloudSync';

function formatRankingError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  let detail = raw;
  try {
    const parsed = JSON.parse(raw) as { error?: string; path?: string; operationType?: string };
    if (parsed.error) {
      detail = `${parsed.operationType ?? 'read'} ${parsed.path ?? ''}: ${parsed.error}`.trim();
    }
  } catch {
    // Plain error string
  }
  const lower = detail.toLowerCase();
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'Sem permissão para ler o ranking no Firestore. Faça login novamente e tente atualizar.';
  }
  if (lower.includes('index') || lower.includes('precondition')) {
    return 'O ranking precisa de um índice no Firestore para esta consulta.';
  }
  if (lower.includes('offline') || lower.includes('network')) {
    return 'Sem conexão com a internet para carregar o ranking.';
  }
  return `Não foi possível carregar o ranking agora (${detail.slice(0, 90)}).`;
}

interface AuthRankingModalProps {
  initialTab: 'account' | 'ranking';
  user: User | null;
  authLoading: boolean;
  authError: string | null;
  syncState: 'idle' | 'syncing' | 'saved' | 'error';
  onSignInGoogle: () => void;
  onSignInFacebook: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

function AvatarCircle({
  name,
  photoURL,
}: {
  name: string;
  photoURL?: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const initial = (name.trim()[0] || 'J').toUpperCase();
  if (photoURL && !failed) {
    return (
      <img
        src={photoURL}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-9 w-9 shrink-0 rounded-full border border-[#E5C365]/40 object-cover"
      />
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5C365]/40 bg-[#1F352A] text-sm font-semibold text-[#FEF08A]">
      {initial}
    </span>
  );
}

export function AuthRankingModal({
  initialTab,
  user,
  authLoading,
  authError,
  syncState,
  onSignInGoogle,
  onSignInFacebook,
  onSignOut,
  onClose,
}: AuthRankingModalProps) {
  const [mainTab, setMainTab] = useState<'ranking' | 'account'>(initialTab);
  const [rankScope, setRankScope] = useState<'global' | 'google' | 'friends'>('global');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [loadingRank, setLoadingRank] = useState(false);
  const [rankError, setRankError] = useState<string | null>(null);
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [friendFeedback, setFriendFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadRankings = useCallback(async () => {
    if (!user) {
      setEntries([]);
      return;
    }
    setLoadingRank(true);
    setRankError(null);
    try {
      if (rankScope === 'global') {
        const list = await fetchGlobalLeaderboard();
        setEntries(list);
      } else if (rankScope === 'google') {
        const list = await fetchGoogleLeaderboard();
        setEntries(list);
      } else {
        const res = await fetchFacebookAndFriendsLeaderboard(user.uid);
        setEntries(res.entries);
        setFriendIds(res.friendIds);
      }
    } catch (err) {
      console.error('[Ranking]', err);
      setRankError(formatRankingError(err));
    } finally {
      setLoadingRank(false);
    }
  }, [rankScope, user]);

  useEffect(() => {
    if (mainTab === 'ranking' && user) {
      void loadRankings();
    }
  }, [loadRankings, mainTab, user]);

  const handleCopyCode = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setFriendFeedback('Copie seu código manualmente acima.');
    }
  };

  const handleAddFriend = async () => {
    if (!user) return;
    setFriendFeedback(null);
    try {
      const status = await addFriendByUid(user.uid, friendCodeInput);
      if (status === 'added') {
        setFriendCodeInput('');
        setFriendFeedback('Amigo adicionado ao ranking!');
        void loadRankings();
      } else if (status === 'already_added') {
        setFriendCodeInput('');
        setFriendFeedback('Este amigo já está no seu ranking!');
        void loadRankings();
      } else if (status === 'self') {
        setFriendFeedback('Você não pode adicionar seu próprio código.');
      } else if (status === 'not_found') {
        setFriendFeedback('Jogador não encontrado. Peça para ele entrar primeiro.');
      } else {
        setFriendFeedback('Código inválido.');
      }
    } catch (err) {
      console.error('[Ranking:AddFriend]', err);
      setFriendFeedback('Não foi possível adicionar este amigo agora.');
    }
  };

  const handleRemoveFriend = async (fId: string) => {
    if (!user) return;
    try {
      await removeFriendByUid(user.uid, fId);
      void loadRankings();
    } catch (err) {
      console.error('[Ranking:RemoveFriend]', err);
      setFriendFeedback('Não foi possível remover este amigo agora.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[4px]">
      <div className="flex max-h-[88dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-[22px] border border-[#E5C365]/35 bg-[#101814]/97 shadow-[0_30px_80px_rgba(0,0,0,0.82)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMainTab('ranking')}
              className={`flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                mainTab === 'ranking'
                  ? 'bg-[#E5C365]/20 text-[#FEF08A] ring-1 ring-inset ring-[#E5C365]/40'
                  : 'text-[#A9A395] hover:text-[#FAF7F0]'
              }`}
            >
              <Trophy className="h-4 w-4" />
              Ranking
            </button>
            <button
              type="button"
              onClick={() => setMainTab('account')}
              className={`flex items-center gap-1.5 rounded-[9px] px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                mainTab === 'account'
                  ? 'bg-[#E5C365]/20 text-[#FEF08A] ring-1 ring-inset ring-[#E5C365]/40'
                  : 'text-[#A9A395] hover:text-[#FAF7F0]'
              }`}
            >
              Conta
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#A9A395] hover:bg-white/10 hover:text-[#FAF7F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {mainTab === 'account' ? (
            <div className="space-y-4">
              {user ? (
                <>
                  <div className="flex items-center gap-3 rounded-[14px] border border-white/10 bg-white/[0.04] p-4">
                    <AvatarCircle
                      name={user.displayName || user.email || 'Jogador'}
                      photoURL={user.photoURL}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#FAF7F0]">
                        {user.displayName || 'Jogador'}
                      </p>
                      <p className="truncate text-xs text-[#A9A395]">
                        {detectProvider(user) === 'facebook'
                          ? 'Conectado via Facebook'
                          : 'Conectado via Google'}
                        {user.email ? ` · ${user.email}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Cloud sync status */}
                  <div className="flex items-center justify-between rounded-[12px] border border-white/10 bg-black/25 px-3.5 py-2.5 text-xs">
                    <span className="text-[#C4BEB0]">Progresso na nuvem</span>
                    <span
                      className={`font-medium ${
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
                          ? 'Erro ao sincronizar'
                          : 'Salvo automaticamente'}
                    </span>
                  </div>

                  {/* Shareable Friend Code */}
                  <div className="rounded-[12px] border border-white/10 bg-black/25 p-3.5">
                    <p className="text-xs font-medium text-[#C4BEB0]">
                      Seu código para amigos
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <code className="flex-1 truncate rounded-[8px] bg-black/45 px-2.5 py-1.5 font-mono text-[11px] text-[#FEF08A]">
                        {user.uid}
                      </code>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode()}
                        className="flex h-8 shrink-0 items-center gap-1 rounded-[8px] border border-[#E5C365]/40 bg-[#E5C365]/15 px-2.5 text-xs font-medium text-[#FEF08A] hover:bg-[#E5C365]/25"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onSignOut}
                    className="flex w-full items-center justify-center gap-2 rounded-[11px] border border-white/12 bg-white/[0.04] py-2.5 text-sm font-medium text-[#FDA4AF] hover:bg-white/[0.08]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sair da conta
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <h2 className="font-display text-2xl font-semibold text-[#FAF7F0]">
                      Salve seu progresso
                    </h2>
                    <p className="mt-1.5 text-sm text-[#B9B3A4]">
                      Conecte sua conta para sincronizar fases, recursos bônus e entrar no ranking.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={onSignInGoogle}
                      className="flex w-full items-center justify-center gap-2.5 rounded-[12px] bg-white px-4 py-3 text-sm font-semibold text-[#111827] shadow transition-colors hover:bg-[#F3F4F6] disabled:opacity-50"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.27 14.29A7.12 7.12 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.62H1.29A11.96 11.96 0 0 0 0 12c0 1.93.46 3.76 1.29 5.38l3.98-3.09z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                        />
                      </svg>
                      Entrar com Google (Gmail)
                    </button>

                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={onSignInFacebook}
                      className="flex w-full items-center justify-center gap-2.5 rounded-[12px] bg-[#1877F2] px-4 py-3 text-sm font-semibold text-white shadow transition-colors hover:bg-[#166FE5] disabled:opacity-50"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07z" />
                      </svg>
                      Entrar com Facebook
                    </button>
                  </div>

                  {authError && (
                    <p className="rounded-[10px] border border-[#FB7185]/35 bg-[#881337]/30 px-3 py-2 text-xs leading-relaxed text-[#FECDD3]">
                      {authError}
                    </p>
                  )}

                  <p className="text-center text-[11px] leading-relaxed text-[#8E897C]">
                    Você também pode jogar sem login — seu progresso fica salvo neste navegador.
                  </p>
                </div>
              )}
            </div>
          ) : !user ? (
            <div className="py-6 text-center space-y-4">
              <Trophy className="mx-auto h-10 w-10 text-[#F4D372]" />
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#FAF7F0]">
                  Ranking de jogadores
                </h3>
                <p className="mt-1.5 text-sm text-[#B9B3A4]">
                  Entre com Google ou Facebook para ver a classificação geral e competir com amigos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMainTab('account')}
                className="brass-btn rounded-[11px] px-6 py-2.5 text-sm font-semibold"
              >
                Conectar conta
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Sub-tabs: Geral vs Google vs Amigos */}
              <div className="grid grid-cols-3 gap-1 rounded-[10px] bg-black/35 p-1">
                <button
                  type="button"
                  onClick={() => setRankScope('global')}
                  className={`flex items-center justify-center gap-1 rounded-[7px] py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    rankScope === 'global'
                      ? 'bg-[#E5C365]/22 text-[#FEF08A]'
                      : 'text-[#A9A395] hover:text-[#FAF7F0]'
                  }`}
                >
                  <Medal className="h-3.5 w-3.5" />
                  Geral
                </button>
                <button
                  type="button"
                  onClick={() => setRankScope('google')}
                  className={`flex items-center justify-center gap-1 rounded-[7px] py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    rankScope === 'google'
                      ? 'bg-white/20 text-white'
                      : 'text-[#A9A395] hover:text-[#FAF7F0]'
                  }`}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29A7.12 7.12 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.62H1.29A11.96 11.96 0 0 0 0 12c0 1.93.46 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => setRankScope('friends')}
                  className={`flex items-center justify-center gap-1 rounded-[7px] py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    rankScope === 'friends'
                      ? 'bg-[#1877F2]/30 text-[#BFDBFE]'
                      : 'text-[#A9A395] hover:text-[#FAF7F0]'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  Amigos
                </button>
              </div>

              {/* Add friend by code input in Friends tab */}
              {rankScope === 'friends' && (
                <div className="rounded-[12px] border border-white/10 bg-black/25 p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={friendCodeInput}
                      onChange={(e) => setFriendCodeInput(e.target.value)}
                      placeholder="Cole o código de um amigo..."
                      className="h-9 flex-1 rounded-[8px] border border-white/10 bg-black/45 px-2.5 text-xs text-[#FAF7F0] placeholder:text-white/35 focus:border-[#E5C365]/60 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddFriend()}
                      className="flex h-9 shrink-0 items-center gap-1 rounded-[8px] border border-[#E5C365]/40 bg-[#E5C365]/18 px-3 text-xs font-medium text-[#FEF08A] hover:bg-[#E5C365]/30"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Adicionar
                    </button>
                  </div>
                  {friendFeedback && (
                    <p className="mt-1.5 text-[11px] text-[#FCD34D]">
                      {friendFeedback}
                    </p>
                  )}
                </div>
              )}

              {/* Header refresh */}
              <div className="flex items-center justify-between text-[11px] text-[#9A9587]">
                <span>
                  {rankScope === 'global'
                    ? 'Top jogadores por nível, estrelas e pontos'
                    : rankScope === 'google'
                      ? 'Jogadores conectados pela conta Google'
                      : 'Amigos adicionados e contas do Facebook'}
                </span>
                <button
                  type="button"
                  onClick={() => void loadRankings()}
                  aria-label="Atualizar ranking"
                  className="flex items-center gap-1 text-[#C4BEB0] hover:text-[#FEF08A]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingRank ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {rankError && (
                <p className="rounded-[10px] border border-[#FB7185]/35 bg-[#881337]/30 px-3 py-2 text-xs text-[#FECDD3]">
                  {rankError}
                </p>
              )}

              {loadingRank && entries.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#A9A395]">
                  Carregando ranking...
                </p>
              ) : entries.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#A9A395]">
                  Nenhum jogador registrado neste ranking ainda.
                </p>
              ) : (
                <ul className="space-y-2">
                  {entries.map((entry, idx) => {
                    const isSelf = entry.uid === user.uid;
                    const isAddedFriend = friendIds.includes(entry.uid);
                    return (
                      <li
                        key={entry.uid}
                        className={`flex items-center gap-3 rounded-[12px] border px-3 py-2.5 ${
                          isSelf
                            ? 'border-[#E5C365]/55 bg-[#E5C365]/12'
                            : 'border-white/8 bg-white/[0.03]'
                        }`}
                      >
                        <span
                          className={`font-mono-num w-6 shrink-0 text-center text-sm font-bold ${
                            idx === 0
                              ? 'text-[#FDE047]'
                              : idx === 1
                                ? 'text-[#E2E8F0]'
                                : idx === 2
                                  ? 'text-[#FDBA74]'
                                  : 'text-[#8E897C]'
                          }`}
                        >
                          {idx + 1}º
                        </span>
                        <AvatarCircle
                          name={entry.displayName}
                          photoURL={entry.photoURL}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-[#FAF7F0]">
                              {entry.displayName}
                              {isSelf ? ' (você)' : ''}
                            </span>
                            {entry.provider === 'facebook' ? (
                              <span className="text-[10px] font-semibold text-[#60A5FA]">
                                FB
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-[#FDE047]">
                                G
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-[#B9B3A4]">
                            <span className="font-mono-num">
                              Nível {entry.maxUnlockedLevel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="flex items-center gap-0.5 font-mono-num">
                              <Star className="h-3 w-3 fill-[#F4D372] text-[#F4D372]" />
                              {entry.totalStars}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              {entry.highScore.toLocaleString('pt-BR')}
                            </span>
                          </div>
                        </div>

                        {rankScope === 'friends' && isAddedFriend && !isSelf && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveFriend(entry.uid)}
                            aria-label="Remover amigo"
                            className="p-1.5 text-[#8E897C] hover:text-[#FDA4AF]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
