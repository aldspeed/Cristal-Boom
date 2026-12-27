import { CSSProperties, PointerEvent as ReactPointerEvent, useRef } from 'react';
import {
  BOARD_SIZE,
  Board,
  CellCoord,
  CharacterId,
  FloatingText,
  MoveHint,
} from '../game/types';
import { EffectsCanvas, EffectsCanvasHandle } from './EffectsCanvas';
import { GemIcon } from './GemIcon';
import { WorldCharacter } from './WorldMascots';

interface BoardProps {
  board: Board;
  selected: CellCoord | null;
  hint: MoveHint | null;
  clearingKeys: Set<string>;
  swapAnim: {
    from: CellCoord;
    to: CellCoord;
    invalid: boolean;
  } | null;
  floatingTexts: FloatingText[];
  bannerText: string | null;
  bombDropCoord?: CellCoord | null;
  hammerActive: boolean;
  handActive?: boolean;
  isBusy: boolean;
  shake: boolean;
  combo?: number;
  mascot?: Exclude<CharacterId, 'auto'>;
  effectsEnabled?: boolean;
  effectsRef: React.RefObject<EffectsCanvasHandle | null>;
  onCellTap: (coord: CellCoord) => void;
  onSwipe: (from: CellCoord, to: CellCoord) => void;
}

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

export function GameBoard({
  board,
  selected,
  hint,
  clearingKeys,
  swapAnim,
  floatingTexts,
  bannerText,
  bombDropCoord = null,
  hammerActive,
  handActive = false,
  isBusy,
  shake,
  combo = 0,
  mascot,
  effectsEnabled = true,
  effectsRef,
  onCellTap,
  onSwipe,
}: BoardProps) {
  const dragStartRef = useRef<{
    pointerId: number;
    coord: CellCoord;
    x: number;
    y: number;
    threshold: number;
    triggered: boolean;
  } | null>(null);

  const handlePointerDown = (
    e: ReactPointerEvent<HTMLButtonElement>,
    coord: CellCoord,
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    // Ignore secondary simultaneous touches while already tracking one finger
    if (dragStartRef.current && dragStartRef.current.pointerId !== e.pointerId) {
      return;
    }
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore capture errors on browsers that disallow synthetic capture
    }
    const rect = e.currentTarget.getBoundingClientRect();
    // Proportional swipe threshold so short crisp thumb flicks always register immediately
    const threshold = Math.max(12, Math.min(18, rect.width * 0.28));
    dragStartRef.current = {
      pointerId: e.pointerId,
      coord,
      x: e.clientX,
      y: e.clientY,
      threshold,
      triggered: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const start = dragStartRef.current;
    if (
      !start ||
      start.pointerId !== e.pointerId ||
      start.triggered ||
      hammerActive
    ) {
      return;
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) >= start.threshold || Math.abs(dy) >= start.threshold) {
      start.triggered = true;
      let targetRow = start.coord.row;
      let targetCol = start.coord.col;
      if (Math.abs(dx) > Math.abs(dy)) {
        targetCol += dx > 0 ? 1 : -1;
      } else {
        targetRow += dy > 0 ? 1 : -1;
      }
      if (
        targetRow >= 0 &&
        targetRow < BOARD_SIZE &&
        targetCol >= 0 &&
        targetCol < BOARD_SIZE &&
        !board[targetRow]?.[targetCol]?.disabled
      ) {
        onSwipe(start.coord, { row: targetRow, col: targetCol });
      }
    }
  };

  const handlePointerUp = (
    e: ReactPointerEvent<HTMLButtonElement>,
    coord: CellCoord,
  ) => {
    const start = dragStartRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    dragStartRef.current = null;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // Ignore
    }
    if (start.triggered) return;
    // Allow quick taps to reach App.tsx (executes immediately or buffers during cascades)
    void isBusy;
    onCellTap(coord);
  };

  const handlePointerCancel = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragStartRef.current?.pointerId === e.pointerId) {
      dragStartRef.current = null;
    }
  };

  const isSwapTarget = (r: number, c: number) => {
    if (!swapAnim) return null;
    if (swapAnim.from.row === r && swapAnim.from.col === c) {
      return {
        dx: (swapAnim.to.col - swapAnim.from.col) * 100,
        dy: (swapAnim.to.row - swapAnim.from.row) * 100,
      };
    }
    if (swapAnim.to.row === r && swapAnim.to.col === c) {
      return {
        dx: (swapAnim.from.col - swapAnim.to.col) * 100,
        dy: (swapAnim.from.row - swapAnim.to.row) * 100,
      };
    }
    return null;
  };

  const isHintCell = (r: number, c: number) => {
    if (!hint) return false;
    return (
      (hint.from.row === r && hint.from.col === c) ||
      (hint.to.row === r && hint.to.col === c)
    );
  };

  const hasCutouts = board.some((row) => row.some((cell) => cell.disabled));

  return (
    <div
      className={`relative mt-4 lg:mt-0 w-full max-w-[min(96vw,74dvh,620px)] aspect-square rounded-[26px] ${
        hasCutouts
          ? 'p-1.5 sm:p-2.5'
          : `lapidary-frame p-2 sm:p-3.5 ${combo >= 2 ? 'lapidary-frame-combo' : ''}`
      } ${shake ? 'anim-board-shake' : ''}`}
    >
      {/* Cute cheering baby mascot peeking over the top-center edge on mobile */}
      {mascot && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 lg:hidden"
        >
          <WorldCharacter
            character={mascot}
            animated={effectsEnabled}
            className="h-13 w-13 drop-shadow-[0_5px_12px_rgba(3,105,161,0.58)]"
          />
        </div>
      )}

      {/* Playful rainbow crystal & twinkling star corner accents (on full square frame) */}
      {!hasCutouts && (
        <>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`pointer-events-none absolute -left-2 -top-2 z-20 h-6 w-6 ${
              effectsEnabled ? 'anim-board-sparkle' : ''
            }`}
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="#FEF08A"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: '0.8s' }}
            className={`pointer-events-none absolute -right-2 -top-2 z-20 hidden lg:block h-6 w-6 ${
              effectsEnabled ? 'anim-board-sparkle' : ''
            }`}
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="#7DD3FC"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: '1.4s' }}
            className={`pointer-events-none absolute -bottom-2 -left-2 z-20 h-5 w-5 ${
              effectsEnabled ? 'anim-board-sparkle' : ''
            }`}
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="#86EFAC"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: '0.4s' }}
            className={`pointer-events-none absolute -bottom-2 -right-2 z-20 h-6 w-6 ${
              effectsEnabled ? 'anim-board-sparkle' : ''
            }`}
          >
            <path
              d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
              fill="#F9A8D4"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </svg>
        </>
      )}

      <div
        style={{ contain: 'layout paint' }}
        className={`board-touch-surface ${
          hasCutouts ? 'lapidary-well-shaped' : 'lapidary-well'
        } relative grid h-full w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-[18px] p-1 sm:p-1.5 ${
          hasCutouts ? 'gap-[3px]' : 'gap-[2px]'
        } ${
          hammerActive
            ? 'cursor-crosshair ring-2 ring-[#FDE047]'
            : handActive
              ? 'cursor-grab ring-2 ring-[#6EE7B7]'
              : ''
        }`}
        role="grid"
        aria-label="Tabuleiro de joias 8 por 8"
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const k = keyOf(r, c);
            if (cell.disabled) {
              return (
                <div
                  key={k}
                  aria-hidden="true"
                  className="pointer-events-none h-full w-full"
                />
              );
            }
            const tile = cell.tile;
            const isSelected =
              selected?.row === r && selected?.col === c;
            const isClearing = clearingKeys.has(k);
            const isHint = !isSelected && !isClearing && isHintCell(r, c);
            const swapDelta = isSwapTarget(r, c);
            const isEven = (r + c) % 2 === 0;

            const isIdleShimmer =
              tile !== null &&
              effectsEnabled &&
              !isClearing &&
              !swapDelta &&
              tile.dropRows === 0 &&
              !tile.justCreated &&
              !isSelected &&
              !isHint &&
              (r * 5 + c * 3) % 6 === 0;

            const wrapperStyle: CSSProperties & {
              '--drop-offset'?: string;
              '--drop-duration'?: string;
            } = {};
            if (swapDelta) {
              wrapperStyle.transform = `translate3d(${swapDelta.dx}%, ${swapDelta.dy}%, 0)`;
              wrapperStyle.transition = swapAnim?.invalid
                ? 'transform 125ms cubic-bezier(0.36, 0.07, 0.19, 0.97)'
                : 'transform 115ms cubic-bezier(0.22, 1, 0.36, 1)';
              wrapperStyle.zIndex = 20;
            } else if (tile && tile.dropRows > 0) {
              wrapperStyle['--drop-offset'] = `-${tile.dropRows * 100}%`;
              wrapperStyle['--drop-duration'] = `${Math.min(
                245,
                125 + tile.dropRows * 24,
              )}ms`;
            } else if (isIdleShimmer) {
              wrapperStyle.animationDelay = `${((r * 11 + c * 7) % 19) * 0.32}s`;
            }

            return (
              <button
                key={k}
                type="button"
                role="gridcell"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                aria-label={
                  tile
                    ? `${tile.color}${
                        tile.special !== 'none' ? ` especial` : ''
                      }, linha ${r + 1}, coluna ${c + 1}`
                    : `Célula vazia, linha ${r + 1}, coluna ${c + 1}`
                }
                aria-selected={isSelected}
                onPointerDown={(e) => handlePointerDown(e, { row: r, col: c })}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(e, { row: r, col: c })}
                onPointerCancel={handlePointerCancel}
                className={`board-touch-surface relative flex items-center justify-center rounded-[12px] transition-colors duration-100 focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A] ${
                  hasCutouts
                    ? isEven
                      ? 'gem-cell-shaped-even'
                      : 'gem-cell-shaped-odd'
                    : isEven
                      ? 'gem-cell-even'
                      : 'gem-cell-odd'
                } ${
                  isSelected
                    ? handActive
                      ? 'bg-[#34D399]/35 ring-2 ring-inset ring-[#A7F3D0]'
                      : 'bg-[#FDE047]/32 ring-2 ring-inset ring-[#FEF9C3]'
                    : hammerActive
                      ? 'hover:bg-[#FACC15]/28 hover:ring-1 hover:ring-inset hover:ring-[#FEF08A]'
                      : handActive
                        ? 'hover:bg-[#34D399]/24 hover:ring-1 hover:ring-inset hover:ring-[#A7F3D0]'
                        : 'hover:bg-white/[0.12]'
                }`}
              >
                {/* High-contrast frosted stained-glass backplate (behind gem) */}
                {cell.ice > 0 && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-[1px] z-0 rounded-[10px] transition-all duration-200 ${
                      cell.ice >= 2
                        ? 'border-[3px] border-[#FFFFFF] bg-gradient-to-br from-[#FFFFFF] via-[#BAE6FD] to-[#0EA5E9] shadow-[0_0_0_1px_rgba(255,255,255,0.85),inset_0_2px_8px_rgba(255,255,255,1),inset_0_-3px_6px_rgba(2,132,199,0.55)]'
                        : 'border-[2.5px] border-[#FFFFFF]/95 bg-gradient-to-br from-[#F0F9FF]/92 via-[#7DD3FC]/78 to-[#0284C7]/62 shadow-[inset_0_2px_6px_rgba(255,255,255,0.9),inset_0_-2px_5px_rgba(3,105,161,0.45)]'
                    }`}
                  />
                )}

                {/* Hint shimmering frame */}
                {isHint && (
                  <span className="pointer-events-none absolute inset-[2px] z-[13] rounded-[8px] ring-2 ring-inset ring-[#FEF08A]/90 shadow-[0_0_12px_rgba(254,240,138,0.6)]" />
                )}

                {tile && (
                  <span
                    key={tile.id}
                    style={wrapperStyle}
                    className={`pointer-events-none relative z-10 flex items-center justify-center ${
                      cell.ice > 0 ? 'h-[80%] w-[80%]' : 'h-[88%] w-[88%]'
                    } ${
                      isClearing
                        ? 'anim-gem-pop will-change-transform'
                        : swapDelta
                          ? 'will-change-transform'
                          : tile.dropRows > 0
                            ? 'anim-gem-drop will-change-transform'
                            : tile.justCreated
                              ? 'anim-gem-spawn'
                              : isSelected
                                ? 'anim-gem-selected'
                                : isHint
                                  ? 'anim-gem-hint'
                                  : isIdleShimmer
                                    ? 'anim-gem-idle-shimmer'
                                    : ''
                    } ${swapAnim?.invalid && swapDelta ? 'anim-invalid-wiggle' : ''}`}
                  >
                    <GemIcon
                      color={tile.color}
                      special={tile.special}
                      glitterSeed={r * 8 + c}
                      animated={effectsEnabled}
                      className="h-full w-full"
                    />
                  </span>
                )}

                {/* Stained-glass crystal rim & gleam overlay (in front of gem for unmistakable depth) */}
                {cell.ice > 0 && (
                  <svg
                    viewBox="0 0 64 64"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[1px] z-[12] h-[calc(100%-2px)] w-[calc(100%-2px)]"
                  >
                    {/* Crisp glass edge rim */}
                    <rect
                      x="2"
                      y="2"
                      width="60"
                      height="60"
                      rx="9"
                      fill="none"
                      stroke={cell.ice >= 2 ? '#FFFFFF' : '#E0F2FE'}
                      strokeWidth={cell.ice >= 2 ? '3.4' : '2.2'}
                    />
                    {/* Bright stained-glass diagonal sheen streaks */}
                    <path
                      d="M 8 22 L 22 8 M 8 32 L 32 8"
                      stroke="#FFFFFF"
                      strokeWidth={cell.ice >= 2 ? '3' : '2.2'}
                      strokeLinecap="round"
                      strokeOpacity={cell.ice >= 2 ? '0.88' : '0.68'}
                    />
                    {/* Top-left & bottom-right faceted crystal corners */}
                    <path
                      d="M 2 18 L 2 11 Q 2 2 11 2 L 18 2 Z"
                      fill="#FFFFFF"
                      fillOpacity={cell.ice >= 2 ? '0.62' : '0.42'}
                    />
                    <path
                      d="M 62 46 L 62 53 Q 62 62 53 62 L 46 62 Z"
                      fill="#E0F2FE"
                      fillOpacity={cell.ice >= 2 ? '0.58' : '0.34'}
                    />
                    {/* Double-layer vitral gets all 4 reinforced corners + inner bevel frame + sparkling glints */}
                    {cell.ice >= 2 && (
                      <>
                        <rect
                          x="6"
                          y="6"
                          width="52"
                          height="52"
                          rx="6.5"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="2.2"
                          strokeOpacity="0.92"
                        />
                        <path
                          d="M 46 2 L 53 2 Q 62 2 62 11 L 62 18 Z"
                          fill="#FFFFFF"
                          fillOpacity="0.62"
                        />
                        <path
                          d="M 2 46 L 2 53 Q 2 62 11 62 L 18 62 Z"
                          fill="#FFFFFF"
                          fillOpacity="0.58"
                        />
                        <path
                          d="M 42 56 L 56 42"
                          stroke="#FFFFFF"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeOpacity="0.86"
                        />
                        {/* Sparkling white diamond glints in top-right and bottom-left corners */}
                        <polygon
                          points="52,7 54,11 58,13 54,15 52,19 50,15 46,13 50,11"
                          fill="#FFFFFF"
                        />
                        <circle cx="12" cy="52" r="2.6" fill="#FFFFFF" />
                      </>
                    )}
                  </svg>
                )}
              </button>
            );
          }),
        )}

        {/* Soft diagonal crystal gloss sweep across the board */}
        {effectsEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[15] overflow-hidden rounded-[18px]"
          >
            <div className="anim-board-sheen absolute -top-1/2 left-0 h-[200%] w-[42%] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </div>
        )}

        {/* Canvas particles, beams, shockwaves, and lightning */}
        <EffectsCanvas ref={effectsRef} />

        {/* Random Bomb drop landing marker */}
        {bombDropCoord && (
          <div
            style={{
              left: `${((bombDropCoord.col + 0.5) / BOARD_SIZE) * 100}%`,
              top: `${((bombDropCoord.row + 0.5) / BOARD_SIZE) * 100}%`,
            }}
            className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="anim-star-pop flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FEF08A] bg-[#F59E0B]/35 shadow-[0_0_28px_rgba(251,191,36,0.9)]">
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#FEF08A] via-[#F97316] to-[#9A3412] ring-2 ring-white/80" />
            </div>
          </div>
        )}

        {/* Floating score popups */}
        <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
          {floatingTexts.map((ft) => (
            <div
              key={ft.id}
              style={{
                left: `${((ft.col + 0.5) / BOARD_SIZE) * 100}%`,
                top: `${((ft.row + 0.5) / BOARD_SIZE) * 100}%`,
                color: ft.color ?? '#FEF3C7',
              }}
              className={`anim-float-up absolute whitespace-nowrap font-bold tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] ${
                ft.sub
                  ? 'text-xs sm:text-sm'
                  : 'font-mono-num text-sm sm:text-base'
              }`}
            >
              {ft.text}
            </div>
          ))}
        </div>

        {/* Transient event banner (special combo / reshuffle) */}
        {bannerText && (
          <div className="anim-banner-in pointer-events-none absolute left-1/2 top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-[18px] border-2 border-[#FFFFFF] bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#F59E0B] px-6 py-2.5 text-center shadow-[0_14px_34px_rgba(0,0,0,0.42),0_0_30px_rgba(253,224,71,0.75)]">
            <span className="font-display text-lg font-semibold text-[#3B1D04] sm:text-2xl">
              {bannerText}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
