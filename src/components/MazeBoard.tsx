import { Carrot, Rabbit } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DIR_BITS, DX, DY, DIRS, E, N, S, W } from '../constants';
import { cellIndex } from '../types';
import type {
  Dir,
  GameLevel,
  MazeLayout,
  Point,
  RabbitAnim,
  Snapshot,
} from '../types';
import { Sprites } from './Sprites';

const SWIPE_THRESHOLD = 24;

interface Props {
  level: GameLevel;
  snap: Snapshot;
  anim: RabbitAnim;
  facing: Dir;
  animateMove: boolean;
  hintPath: Point[];
  onMove: (dir: Dir) => void;
}

function roundRect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawMaze(
  canvas: HTMLCanvasElement,
  wrap: HTMLElement,
  level: GameLevel,
  snap: Snapshot,
): MazeLayout {
  const ctx = canvas.getContext('2d')!;
  const size =
    Math.min(wrap.clientWidth || 0, wrap.clientHeight || 0) ||
    wrap.clientWidth ||
    300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(size * dpr);
  canvas.height = Math.floor(size * dpr);
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { maze, tiles } = level;
  const { cols, rows } = maze;
  const pad = 6;
  const cell = (size - pad * 2) / Math.max(cols, rows);
  const ox = pad + (size - pad * 2 - cell * cols) / 2;
  const oy = pad + (size - pad * 2 - cell * rows) / 2;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#8fd45f');
  grad.addColorStop(1, '#5fad3c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cx = ox + x * cell;
      const cy = oy + y * cell;
      const tile = tiles[y]![x]!;
      const broken = snap.brokenFragile.includes(cellIndex(x, y, cols));

      let fill = (x + y) % 2 === 0 ? '#fff9e4' : '#ffe6a8';
      if (tile.kind === 'slippery') fill = (x + y) % 2 === 0 ? '#d4f0ff' : '#b8e4ff';
      if (tile.kind === 'fragile')
        fill = broken ? '#c4b8a0' : (x + y) % 2 === 0 ? '#f5e0c8' : '#e8c8a0';
      if (tile.kind === 'switch') fill = (x + y) % 2 === 0 ? '#e8ffe4' : '#d0f5c8';
      if (tile.kind === 'oneWay') fill = (x + y) % 2 === 0 ? '#e8f0ff' : '#d0e0ff';

      roundRect(ctx, cx + 1.5, cy + 1.5, cell - 3, cell - 3, Math.min(7, cell * 0.18));
      ctx.fillStyle = fill;
      ctx.fill();

      if (tile.kind === 'fragile' && !broken) {
        ctx.strokeStyle = 'rgba(120,80,40,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + cell * 0.25, cy + cell * 0.3);
        ctx.lineTo(cx + cell * 0.45, cy + cell * 0.7);
        ctx.moveTo(cx + cell * 0.55, cy + cell * 0.25);
        ctx.lineTo(cx + cell * 0.75, cy + cell * 0.65);
        ctx.stroke();
      }
      if (tile.kind === 'fragile' && broken) {
        ctx.fillStyle = 'rgba(80,60,40,0.35)';
        roundRect(ctx, cx + 1.5, cy + 1.5, cell - 3, cell - 3, Math.min(7, cell * 0.18));
        ctx.fill();
      }
      if (tile.kind === 'slippery') {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + cell * 0.2, cy + cell * 0.55);
        ctx.lineTo(cx + cell * 0.45, cy + cell * 0.35);
        ctx.moveTo(cx + cell * 0.5, cy + cell * 0.7);
        ctx.lineTo(cx + cell * 0.75, cy + cell * 0.45);
        ctx.stroke();
      }
    }
  }

  const wallW = Math.max(3.5, cell * 0.15);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#5c3822';
  ctx.lineWidth = wallW;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const walls = maze.cells[y]![x]!;
      const left = ox + x * cell;
      const top = oy + y * cell;
      const right = left + cell;
      const bottom = top + cell;
      ctx.beginPath();
      if (walls & N) {
        ctx.moveTo(left, top);
        ctx.lineTo(right, top);
      }
      if (walls & E) {
        ctx.moveTo(right, top);
        ctx.lineTo(right, bottom);
      }
      if (walls & S) {
        ctx.moveTo(left, bottom);
        ctx.lineTo(right, bottom);
      }
      if (walls & W) {
        ctx.moveTo(left, top);
        ctx.lineTo(left, bottom);
      }
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = wallW + 1.5;
  ctx.strokeRect(ox, oy, cell * cols, cell * rows);

  return { ox, oy, cell, size };
}

function animClass(anim: RabbitAnim): string {
  switch (anim) {
    case 'hop':
      return 'animate-[hop_0.18s_ease]';
    case 'bump':
      return 'animate-[bump_0.28s_ease]';
    case 'collect':
      return 'animate-[collectSpin_0.4s_ease]';
    case 'teleportOut':
      return 'animate-[teleportOut_0.2s_ease_forwards]';
    case 'teleportIn':
      return 'animate-[teleportIn_0.25s_ease]';
    case 'slide':
      return 'animate-[slideWobble_0.3s_ease]';
    case 'fall':
      return 'animate-[fallWobble_0.35s_ease]';
    case 'victory':
      return 'animate-[victoryJump_0.6s_ease_infinite]';
    case 'idle':
    default:
      return 'animate-[idleBreath_2.4s_ease-in-out_infinite]';
  }
}

function clientToCell(
  clientX: number,
  clientY: number,
  wrap: HTMLElement,
  layout: MazeLayout,
  cols: number,
  rows: number,
): Point | null {
  const rect = wrap.getBoundingClientRect();
  // Canvas may be centered inside a larger wrap
  const canvasLeft = rect.left + (rect.width - layout.size) / 2;
  const canvasTop = rect.top + (rect.height - layout.size) / 2;
  const lx = clientX - canvasLeft;
  const ly = clientY - canvasTop;
  const x = Math.floor((lx - layout.ox) / layout.cell);
  const y = Math.floor((ly - layout.oy) / layout.cell);
  if (x < 0 || y < 0 || x >= cols || y >= rows) return null;
  return { x, y };
}

function neighborDir(from: Point, to: Point): Dir | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 1 && dy === 0) return 'E';
  if (dx === -1 && dy === 0) return 'W';
  if (dx === 0 && dy === 1) return 'S';
  if (dx === 0 && dy === -1) return 'N';
  return null;
}

function openNeighbors(level: GameLevel, pos: Point): Point[] {
  const walls = level.maze.cells[pos.y]![pos.x]!;
  const out: Point[] = [];
  for (const dir of DIRS) {
    if (walls & DIR_BITS[dir]) continue;
    const nx = pos.x + DX[dir];
    const ny = pos.y + DY[dir];
    if (nx < 0 || ny < 0 || nx >= level.maze.cols || ny >= level.maze.rows) continue;
    out.push({ x: nx, y: ny });
  }
  return out;
}

export function MazeBoard({
  level,
  snap,
  anim,
  facing,
  animateMove,
  hintPath,
  onMove,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<MazeLayout | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  const brokenKey = snap.brokenFragile.slice().sort().join(',');
  const switchKey = String(snap.switches);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const parent = wrap.parentElement;

    const fitAndDraw = () => {
      // Size wrap to the largest square that fits the parent slot
      if (parent) {
        const s = Math.max(120, Math.min(parent.clientWidth, parent.clientHeight));
        wrap.style.width = `${s}px`;
        wrap.style.height = `${s}px`;
      }
      setLayout(drawMaze(canvas, wrap, level, snap));
    };
    fitAndDraw();

    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(fitAndDraw, 50);
    };
    window.addEventListener('resize', schedule);
    const ro = new ResizeObserver(schedule);
    if (parent) ro.observe(parent);
    ro.observe(wrap);
    return () => {
      window.removeEventListener('resize', schedule);
      window.clearTimeout(timer);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- redraw when maze layout or tile state changes
  }, [level, brokenKey, switchKey]);

  useEffect(() => {
    const rabbit = rabbitRef.current;
    if (!rabbit || !animateMove) return;
    rabbit.style.transition =
      'left 0.18s cubic-bezier(0.34, 1.4, 0.64, 1), top 0.18s cubic-bezier(0.34, 1.4, 0.64, 1)';
  }, [animateMove, snap.pos]);

  useEffect(() => {
    const rabbit = rabbitRef.current;
    if (!rabbit || animateMove) return;
    rabbit.style.transition = 'none';
    requestAnimationFrame(() => {
      rabbit.style.transition =
        'left 0.18s cubic-bezier(0.34, 1.4, 0.64, 1), top 0.18s cubic-bezier(0.34, 1.4, 0.64, 1)';
    });
  }, [layout, animateMove]);

  const tryTapAt = (clientX: number, clientY: number) => {
    const wrap = wrapRef.current;
    if (!wrap || !layout) return;
    const cell = clientToCell(
      clientX,
      clientY,
      wrap,
      layout,
      level.maze.cols,
      level.maze.rows,
    );
    if (!cell) return;
    const dir = neighborDir(snap.pos, cell);
    if (dir) onMove(dir);
  };

  const fontSize = layout ? Math.max(14, layout.cell * 0.72) : 24;
  const spriteSize = layout?.cell ?? 32;
  const flip = facing === 'W';
  const neighbors = openNeighbors(level, snap.pos);

  const rabbitStyle: CSSProperties = layout
    ? {
        left: layout.ox + snap.pos.x * layout.cell,
        top: layout.oy + snap.pos.y * layout.cell,
        width: spriteSize,
        height: spriteSize,
        fontSize,
        transition: animateMove
          ? 'left 0.18s cubic-bezier(0.34, 1.4, 0.64, 1), top 0.18s cubic-bezier(0.34, 1.4, 0.64, 1)'
          : 'none',
      }
    : { opacity: 0 };

  const carrotStyle: CSSProperties = layout
    ? {
        left: layout.ox + level.goal.x * layout.cell,
        top: layout.oy + level.goal.y * layout.cell,
        width: spriteSize,
        height: spriteSize,
        fontSize,
      }
    : { opacity: 0 };

  // Offset sprites to canvas box when wrap is larger than drawn square
  const canvasOffset: CSSProperties = layout
    ? {
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: layout.size,
        height: layout.size,
        transform: 'translate(-50%, -50%)',
      }
    : {};

  return (
    <div
      ref={wrapRef}
      dir="ltr"
      aria-label="المتاهة"
      className="relative mx-auto shrink-0 overflow-hidden rounded-[20px] bg-meadow-deep shadow-[0_0_0_3px_rgb(255_255_255/0.45),0_12px_28px_rgb(40_70_40/0.2)] touch-none"
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return;
        touchStart.current = {
          x: e.touches[0]!.clientX,
          y: e.touches[0]!.clientY,
        };
      }}
      onTouchEnd={(e) => {
        if (!touchStart.current) return;
        const t = e.changedTouches[0]!;
        const dx = t.clientX - touchStart.current.x;
        const dy = t.clientY - touchStart.current.y;
        const start = touchStart.current;
        touchStart.current = null;
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 400);

        const absX = Math.abs(dx);
        const absY = Math.abs(dy);
        if (Math.max(absX, absY) < SWIPE_THRESHOLD) {
          tryTapAt(start.x, start.y);
          return;
        }
        if (absX > absY) onMove(dx > 0 ? 'E' : 'W');
        else onMove(dy > 0 ? 'S' : 'N');
      }}
      onClick={(e) => {
        if (suppressClick.current) return;
        tryTapAt(e.clientX, e.clientY);
      }}
    >
      <canvas className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2" ref={canvasRef} />
      {layout && (
        <div className="pointer-events-none absolute inset-0 z-[2]" style={canvasOffset}>
          {/* Soft rings on open neighbors */}
          {neighbors.map((p) => (
            <div
              key={`n-${p.x}-${p.y}`}
              className="absolute flex items-center justify-center animate-[hintPulse_1.6s_ease-in-out_infinite]"
              style={{
                left: layout.ox + p.x * layout.cell,
                top: layout.oy + p.y * layout.cell,
                width: layout.cell,
                height: layout.cell,
              }}
            >
              <span
                className="rounded-full border-2 border-leaf/45 bg-leaf/15"
                style={{
                  width: layout.cell * 0.42,
                  height: layout.cell * 0.42,
                }}
              />
            </div>
          ))}
          <Sprites level={level} snap={snap} layout={layout} hintPath={hintPath} />
          <div
            className="absolute z-[2] flex items-center justify-center drop-shadow-[0_3px_3px_rgb(0_0_0/0.22)] animate-[bob_1.6s_ease-in-out_infinite]"
            style={carrotStyle}
            aria-hidden="true"
          >
            <Carrot size={fontSize} strokeWidth={2} className="text-accent" />
          </div>
          <div
            ref={rabbitRef}
            className={[
              'absolute z-[3] flex items-center justify-center drop-shadow-[0_3px_3px_rgb(0_0_0/0.22)]',
              animClass(anim),
            ].join(' ')}
            style={rabbitStyle}
            aria-hidden="true"
          >
            <span
              style={{
                display: 'inline-flex',
                transform: flip ? 'scaleX(-1)' : undefined,
              }}
            >
              <Rabbit size={fontSize} strokeWidth={2} className="text-ink" />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
