import { Carrot, Rabbit } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { E, N, S, W } from '../constants';
import type { Dir, Maze, MazeLayout, Point, RabbitAnim } from '../types';

interface Props {
  maze: Maze;
  pos: Point;
  goal: Point;
  anim: RabbitAnim;
  animateMove: boolean;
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
  maze: Maze,
): MazeLayout {
  const ctx = canvas.getContext('2d')!;
  const size = wrap.clientWidth || 300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(size * dpr);
  canvas.height = Math.floor(size * dpr);
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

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
      ctx.fillStyle = (x + y) % 2 === 0 ? '#fff9e4' : '#ffe6a8';
      roundRect(ctx, cx + 1.5, cy + 1.5, cell - 3, cell - 3, Math.min(7, cell * 0.18));
      ctx.fill();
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

export function MazeBoard({ maze, pos, goal, anim, animateMove, onMove }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rabbitRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<MazeLayout | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const redraw = () => setLayout(drawMaze(canvas, wrap, maze));
    redraw();

    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(redraw, 100);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(timer);
    };
  }, [maze]);

  useEffect(() => {
    const rabbit = rabbitRef.current;
    if (!rabbit || !animateMove) return;
    rabbit.style.transition =
      'left 0.18s cubic-bezier(0.34, 1.4, 0.64, 1), top 0.18s cubic-bezier(0.34, 1.4, 0.64, 1)';
  }, [animateMove, pos]);

  useEffect(() => {
    const rabbit = rabbitRef.current;
    if (!rabbit || animateMove) return;
    rabbit.style.transition = 'none';
    requestAnimationFrame(() => {
      rabbit.style.transition =
        'left 0.18s cubic-bezier(0.34, 1.4, 0.64, 1), top 0.18s cubic-bezier(0.34, 1.4, 0.64, 1)';
    });
  }, [layout, animateMove]);

  const fontSize = layout ? Math.max(16, layout.cell * 0.72) : 24;
  const spriteSize = layout?.cell ?? 32;

  const rabbitStyle: CSSProperties = layout
    ? {
        left: layout.ox + pos.x * layout.cell,
        top: layout.oy + pos.y * layout.cell,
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
        left: layout.ox + goal.x * layout.cell,
        top: layout.oy + goal.y * layout.cell,
        width: spriteSize,
        height: spriteSize,
        fontSize,
      }
    : { opacity: 0 };

  return (
    <div
      ref={wrapRef}
      dir="ltr"
      aria-label="المتاهة"
      className="relative mx-auto aspect-square w-[min(92vw,calc(100dvh-300px),400px)] max-w-full shrink-0 overflow-hidden rounded-[20px] bg-meadow-deep shadow-[0_0_0_3px_rgb(255_255_255/0.45),0_12px_28px_rgb(40_70_40/0.2)] touch-none max-[760px]:w-[min(92vw,calc(100dvh-270px),340px)]"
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
        touchStart.current = null;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);
        if (Math.max(absX, absY) < 24) return;
        if (absX > absY) onMove(dx > 0 ? 'E' : 'W');
        else onMove(dy > 0 ? 'S' : 'N');
      }}
    >
      <canvas className="block h-full w-full" ref={canvasRef} />
      <div
        className="pointer-events-none absolute z-[2] flex items-center justify-center drop-shadow-[0_3px_3px_rgb(0_0_0/0.22)] animate-[bob_1.6s_ease-in-out_infinite]"
        style={carrotStyle}
        aria-hidden="true"
      >
        <Carrot size={fontSize} strokeWidth={2} className="text-accent" />
      </div>
      <div
        ref={rabbitRef}
        className={[
          'pointer-events-none absolute z-[3] flex items-center justify-center drop-shadow-[0_3px_3px_rgb(0_0_0/0.22)]',
          anim === 'hop' ? 'animate-[hop_0.18s_ease]' : '',
          anim === 'bump' ? 'animate-[bump_0.28s_ease]' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={rabbitStyle}
        aria-hidden="true"
      >
        <Rabbit size={fontSize} strokeWidth={2} className="text-ink" />
      </div>
    </div>
  );
}
