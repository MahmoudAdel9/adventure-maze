import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  HardHat,
  KeyRound,
  Package,
} from 'lucide-react';
import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { effectiveObstaclePos, legalMoves, move } from '../engine';
import {
  DX,
  DY,
  type Dir,
  type HintInfo,
  type LevelGrid,
  type MoveResult,
  type Point,
  type Snapshot,
} from '../types';
import { useCellSize } from '../useCellSize';

const SWIPE_THRESHOLD = 24;

const DIR_ARROW = {
  N: ArrowUp,
  E: ArrowRight,
  S: ArrowDown,
  W: ArrowLeft,
} as const;

function neighborDir(from: Point, to: Point): Dir | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 1 && dy === 0) return 'E';
  if (dx === -1 && dy === 0) return 'W';
  if (dx === 0 && dy === 1) return 'S';
  if (dx === 0 && dy === -1) return 'N';
  return null;
}

function clientToCell(
  clientX: number,
  clientY: number,
  gridEl: HTMLElement,
  cellSize: number,
  cols: number,
  rows: number,
): Point | null {
  const rect = gridEl.getBoundingClientRect();
  const x = Math.floor((clientX - rect.left) / cellSize);
  const y = Math.floor((clientY - rect.top) / cellSize);
  if (x < 0 || y < 0 || x >= cols || y >= rows) return null;
  return { x, y };
}

interface Props {
  grid: LevelGrid;
  snap: Snapshot;
  pending: MoveResult | null;
  hint: HintInfo | null;
  shake: Point | null;
  placedFlash: number[];
  disabled?: boolean;
  onMove: (dir: Dir) => void;
  onAnimDone: () => void;
  onShakeDone: () => void;
}

function tileClass(kind: string, target?: boolean): string {
  const base = 'absolute inset-0 rounded-[6px]';
  switch (kind) {
    case 'wall':
      return `${base} bg-[#6b5b4a] shadow-[inset_0_-2px_0_rgb(0_0_0/0.2)]`;
    case 'ice':
      return `${base} bg-linear-to-b from-[#e0f2fe] to-[#bae6fd] border border-sky-200/80`;
    case 'fragile':
      return `${base} bg-[#fde68a] border border-amber-300/70 border-dashed`;
    case 'oneWay':
      return `${base} bg-[#fef3c7] border border-amber-200`;
    case 'teleport':
      return `${base} bg-linear-to-b from-[#ddd6fe] to-[#c4b5fd] border border-violet-300`;
    case 'switch':
      return `${base} bg-[#fecaca] border border-rose-300`;
    case 'door':
      return `${base} bg-[#9ca3af] border border-slate-500`;
    case 'keyDoor':
      return `${base} bg-[#a16207] border border-amber-700`;
    case 'key':
      return `${base} bg-[#fef9c3]`;
    case 'target':
      return `${base} bg-[#ecfdf5]`;
    default:
      return target
        ? `${base} bg-[#ecfdf5]`
        : `${base} bg-[#f5f0e8] border border-[#e7dfd2]`;
  }
}

export function BoxBoard({
  grid,
  snap,
  pending,
  hint,
  shake,
  placedFlash,
  disabled,
  onMove,
  onAnimDone,
  onShakeDone,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cell = useCellSize(ref, grid.cols, grid.rows);
  const pointerStart = useRef<Point | null>(null);

  // Display positions: use pending paths while animating
  const displayPlayer = pending
    ? pending.path[pending.path.length - 1]!
    : snap.player;
  const displayBoxes = pending
    ? pending.snap.boxes
    : snap.boxes;

  const neighbors: Point[] = disabled
    ? []
    : legalMoves(grid, snap).map((dir) => ({
        x: snap.player.x + DX[dir],
        y: snap.player.y + DY[dir],
      }));

  useEffect(() => {
    if (!pending) return;
    const ms = Math.max(120, (pending.path.length + (pending.boxPath?.length || 1)) * 70);
    const id = window.setTimeout(() => onAnimDone(), ms);
    return () => window.clearTimeout(id);
  }, [pending, onAnimDone]);

  useEffect(() => {
    if (!shake) return;
    const id = window.setTimeout(() => onShakeDone(), 280);
    return () => window.clearTimeout(id);
  }, [shake, onShakeDone]);

  const tryTapAt = (clientX: number, clientY: number) => {
    const gridEl = gridRef.current;
    if (!gridEl || disabled) return;
    const tapped = clientToCell(clientX, clientY, gridEl, cell, grid.cols, grid.rows);
    if (!tapped) return;
    const dir = neighborDir(snap.player, tapped);
    if (!dir) return;
    if (!move(grid, snap, dir)) return;
    onMove(dir);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (disabled) return;
    pointerStart.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    if (disabled || !pointerStart.current) return;
    const start = pointerStart.current;
    pointerStart.current = null;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (Math.max(ax, ay) < SWIPE_THRESHOLD) {
      tryTapAt(start.x, start.y);
      return;
    }
    if (ax > ay) onMove(dx > 0 ? 'E' : 'W');
    else onMove(dy > 0 ? 'S' : 'N');
  };

  const width = cell * grid.cols;
  const height = cell * grid.rows;
  const broken = new Set(snap.brokenFragile);

  return (
    <div
      ref={ref}
      className="flex h-full w-full items-center justify-center"
      dir="ltr"
    >
      <div
        className="relative touch-none select-none rounded-2xl border-2 border-violet-200/60 bg-[#d6cfc4] p-1.5 shadow-[0_4px_0_rgb(80_60_40/0.2)]"
        style={{ width: width + 12, height: height + 12 }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        role="application"
        aria-label="لوحة الصناديق"
      >
        <div ref={gridRef} className="relative" style={{ width, height }}>
          {grid.tiles.map((row, y) =>
            row.map((tile, x) => {
              const idx = y * grid.cols + x;
              if (broken.has(idx)) {
                return (
                  <div
                    key={`${x}-${y}`}
                    className="absolute rounded-[6px] bg-[#3f3f46]/40"
                    style={{
                      left: x * cell,
                      top: y * cell,
                      width: cell - 2,
                      height: cell - 2,
                      margin: 1,
                    }}
                  />
                );
              }
              const isTarget =
                tile.target ||
                tile.kind === 'target' ||
                grid.targets.some((t) => t.x === x && t.y === y);
              const doorClosed =
                (tile.kind === 'door' &&
                  tile.switchId !== undefined &&
                  (snap.switches & (1 << tile.switchId)) === 0) ||
                (tile.kind === 'keyDoor' &&
                  tile.keyId !== undefined &&
                  (snap.openedDoors & (1 << tile.keyId)) === 0 &&
                  (snap.keys & (1 << tile.keyId)) === 0);

              return (
                <div
                  key={`${x}-${y}`}
                  className={tileClass(
                    doorClosed && tile.kind === 'door'
                      ? 'door'
                      : doorClosed && tile.kind === 'keyDoor'
                        ? 'keyDoor'
                        : isTarget && tile.kind === 'floor'
                          ? 'target'
                          : tile.kind,
                    isTarget,
                  )}
                  style={{
                    left: x * cell,
                    top: y * cell,
                    width: cell - 2,
                    height: cell - 2,
                    margin: 1,
                    opacity: doorClosed ? 1 : tile.kind === 'door' || tile.kind === 'keyDoor' ? 0.35 : 1,
                  }}
                >
                  {isTarget && (
                    <div className="absolute inset-[22%] rounded-full border-2 border-leaf/50 bg-leaf/15" />
                  )}
                  {tile.kind === 'oneWay' && tile.dir && (
                    <span className="absolute inset-0 flex items-center justify-center text-amber-700">
                      {(() => {
                        const Icon = DIR_ARROW[tile.dir];
                        return <Icon size={Math.max(12, cell * 0.4)} strokeWidth={2.5} />;
                      })()}
                    </span>
                  )}
                  {tile.kind === 'key' && (snap.keys & (1 << (tile.keyId || 0))) === 0 && (
                    <span className="absolute inset-0 flex items-center justify-center text-amber-600">
                      <KeyRound size={Math.max(12, cell * 0.4)} />
                    </span>
                  )}
                  {tile.kind === 'switch' && (
                    <span className="absolute inset-[30%] rounded-full bg-rose-500/80" />
                  )}
                </div>
              );
            }),
          )}

          {/* Soft rings on legal next steps */}
          {neighbors.map((p) => (
            <div
              key={`n-${p.x}-${p.y}`}
              className="pointer-events-none absolute z-[2] flex items-center justify-center animate-[hintPulse_1.6s_ease-in-out_infinite]"
              style={{
                left: p.x * cell,
                top: p.y * cell,
                width: cell,
                height: cell,
              }}
            >
              <span
                className="rounded-full border-2 border-violet-500/45 bg-violet-400/15"
                style={{
                  width: cell * 0.42,
                  height: cell * 0.42,
                }}
              />
            </div>
          ))}

          {/* Moving obstacles */}
          {grid.obstacles.map((obs) => {
            const p = effectiveObstaclePos(grid, snap, obs);
            return (
              <div
                key={`obs-${obs.id}`}
                className="absolute z-[3] rounded-md bg-[#57534e] shadow-sm transition-all duration-150"
                style={{
                  left: p.x * cell + 3,
                  top: p.y * cell + 3,
                  width: cell - 6,
                  height: cell - 6,
                }}
              />
            );
          })}

          {/* Boxes */}
          {displayBoxes.map((b, i) => {
            const onTarget = grid.targets.some((t) => t.x === b.x && t.y === b.y);
            const flashing = placedFlash.includes(i);
            const shaking = shake && shake.x === b.x && shake.y === b.y;
            return (
              <div
                key={`box-${i}`}
                className={[
                  'absolute z-[4] flex items-center justify-center rounded-lg transition-all duration-150',
                  onTarget
                    ? 'bg-linear-to-b from-[#86efac] to-[#22c55e] text-white shadow-[0_0_12px_rgb(34_197_94/0.55)]'
                    : 'bg-linear-to-b from-[#d97706] to-[#92400e] text-amber-100',
                  flashing ? 'animate-[popIn_0.35s_ease-out]' : '',
                  shaking ? 'animate-[shakeX_0.28s_ease-in-out]' : '',
                ].join(' ')}
                style={{
                  left: b.x * cell + 3,
                  top: b.y * cell + 3,
                  width: cell - 6,
                  height: cell - 6,
                }}
              >
                <Package size={Math.max(14, cell * 0.45)} strokeWidth={2.25} />
                {grid.sequence && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[0.6rem] font-extrabold text-ink">
                    {i + 1}
                  </span>
                )}
              </div>
            );
          })}

          {/* Player */}
          <div
            className="absolute z-[5] flex items-center justify-center rounded-full bg-linear-to-b from-[#c4b5fd] to-[#7c3aed] text-white shadow-md transition-all duration-150"
            style={{
              left: displayPlayer.x * cell + 4,
              top: displayPlayer.y * cell + 4,
              width: cell - 8,
              height: cell - 8,
            }}
          >
            <HardHat size={Math.max(14, cell * 0.42)} strokeWidth={2.25} />
          </div>

          {/* Hint arrow */}
          {hint && !hint.suggestUndo && (
            <div
              className="pointer-events-none absolute z-[6] flex items-center justify-center text-amber-500 animate-[bounceSoft_1s_ease-in-out_infinite]"
              style={{
                left: displayPlayer.x * cell,
                top: displayPlayer.y * cell - cell * 0.55,
                width: cell,
                height: cell * 0.5,
              }}
            >
              {(() => {
                const Icon = DIR_ARROW[hint.dir];
                return <Icon size={Math.max(16, cell * 0.45)} strokeWidth={3} />;
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
