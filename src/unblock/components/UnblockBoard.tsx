import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { slideRange } from '../engine';
import type { Board, HintInfo } from '../types';
import { blockColor } from './blockColors';

interface Props {
  board: Board;
  hint: HintInfo | null;
  escaping: boolean;
  disabled?: boolean;
  onMove: (id: string, delta: number) => boolean;
}

const GAP = 6;
const PAD = 10;

export function UnblockBoard({ board, hint, escaping, disabled, onMove }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [cell, setCell] = useState(48);
  const [selected, setSelected] = useState<string | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const dragRef = useRef<{
    id: string;
    startClient: number;
    origin: number;
    axis: 'h' | 'v';
    min: number;
    max: number;
    liveDelta: number;
  } | null>(null);
  const [dragVisual, setDragVisual] = useState<{ id: string; px: number } | null>(null);
  const stepRef = useRef(cell + GAP);
  const onMoveRef = useRef(onMove);
  const removeWindowListenersRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  useEffect(() => {
    return () => {
      removeWindowListenersRef.current?.();
      removeWindowListenersRef.current = null;
      dragRef.current = null;
    };
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const parent = el.parentElement;
    const measure = () => {
      const availW = parent ? parent.clientWidth : el.clientWidth;
      const availH = parent ? parent.clientHeight : el.clientHeight;
      const side = Math.min(availW, availH || availW);
      const next = Math.floor((side - PAD * 2 - GAP * (board.size - 1)) / board.size);
      setCell(Math.max(28, Math.min(64, next)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (parent) ro.observe(parent);
    return () => ro.disconnect();
  }, [board.size]);

  const step = cell + GAP;
  stepRef.current = step;
  const boardPx = PAD * 2 + board.size * cell + (board.size - 1) * GAP;

  const bumpInvalid = useCallback((id: string) => {
    setShakeId(id);
    window.setTimeout(() => setShakeId(null), 280);
  }, []);

  /** Snap past the limit to the farthest reachable cell; otherwise round to nearest. */
  const deltaFromRaw = (raw: number, min: number, max: number): number => {
    if (raw > max) return max;
    if (raw < min) return min;
    return Math.round(raw);
  };

  const finishDrag = useCallback(
    (clientPos?: number) => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      removeWindowListenersRef.current?.();
      removeWindowListenersRef.current = null;

      const stepPx = stepRef.current;
      let delta: number;
      let rawAbs = 0;
      if (clientPos !== undefined) {
        const raw = (clientPos - d.startClient) / stepPx;
        rawAbs = Math.abs(raw);
        delta = deltaFromRaw(raw, d.min, d.max);
      } else {
        delta = d.liveDelta;
        rawAbs = Math.abs(delta);
      }

      setDragVisual(null);

      if (delta === 0) {
        // Pushed against a wall without enough travel for a cell
        if (rawAbs > 0.35) bumpInvalid(d.id);
        return;
      }

      const ok = onMoveRef.current(d.id, delta);
      if (!ok) bumpInvalid(d.id);
    },
    [bumpInvalid],
  );

  const onPointerDown = (e: React.PointerEvent, id: string) => {
    if (disabled) return;
    const block = board.blocks.find((b) => b.id === id);
    if (!block) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { min, max } = slideRange(board, id);
    dragRef.current = {
      id,
      startClient: block.axis === 'h' ? e.clientX : e.clientY,
      origin: block.axis === 'h' ? block.x : block.y,
      axis: block.axis,
      min,
      max,
      liveDelta: 0,
    };
    setSelected(id);
    setDragVisual({ id, px: 0 });

    // Window fallback for releases outside the board / window
    const onWinUp = (ev: PointerEvent) => {
      const cur = dragRef.current;
      if (!cur) return;
      const pos = cur.axis === 'h' ? ev.clientX : ev.clientY;
      finishDrag(pos);
    };
    const onWinCancel = () => finishDrag();
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinCancel);
    removeWindowListenersRef.current = () => {
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinCancel);
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const client = d.axis === 'h' ? e.clientX : e.clientY;
    const raw = (client - d.startClient) / step;
    const clamped = Math.max(d.min, Math.min(d.max, raw));
    // Soft resistance past limits
    let visual = clamped;
    if (raw > d.max) visual = d.max + Math.min(0.25, (raw - d.max) * 0.2);
    if (raw < d.min) visual = d.min - Math.min(0.25, (d.min - raw) * 0.2);
    d.liveDelta = deltaFromRaw(raw, d.min, d.max);
    setDragVisual({ id: d.id, px: visual * step });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const client = d.axis === 'h' ? e.clientX : e.clientY;
    finishDrag(client);
  };

  const onPointerCancelOrLost = () => {
    finishDrag();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (disabled || !selected) return;
      const block = board.blocks.find((b) => b.id === selected);
      if (!block) return;
      const { min, max } = slideRange(board, selected);
      let delta = 0;
      if (block.axis === 'h') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') delta = -1;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') delta = 1;
      } else {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') delta = -1;
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') delta = 1;
      }
      if (!delta) return;
      e.preventDefault();
      // Slide as far as one key press allows in that direction (one cell)
      const want = delta;
      if (want < 0 && min >= 0) {
        bumpInvalid(selected);
        return;
      }
      if (want > 0 && max <= 0) {
        bumpInvalid(selected);
        return;
      }
      const stepDelta = want < 0 ? Math.max(min, -1) : Math.min(max, 1);
      // For keyboard, move full available in that direction feels more like drag=1 move
      // Spec: one drag any distance = 1 move. Keyboard: move max in pressed direction as one move.
      const full = want < 0 ? min : max;
      if (full === 0) {
        bumpInvalid(selected);
        return;
      }
      // Use one-cell for finer control; children can tap repeatedly. Spec said drag counts as one.
      // Keyboard one-cell is friendlier for learning.
      void stepDelta;
      const ok = onMove(selected, full);
      if (!ok) bumpInvalid(selected);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [board, selected, disabled, onMove, bumpInvalid]);

  const target = board.blocks.find((b) => b.target);

  return (
    <div ref={wrapRef} className="relative w-full max-w-[400px]" dir="ltr">
      <div
        className="relative mx-auto rounded-[22px] border-[3px] border-[#5c4030] bg-[#f3e6c8] shadow-[0_8px_0_rgb(70_45_25/0.35),inset_0_0_0_4px_rgb(255_248_230/0.7)]"
        style={{ width: boardPx, height: boardPx }}
        role="application"
        aria-label="لوحة المكعبات"
      >
        {/* Grid lines */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgb(120 90 50 / 0.25) 1px, transparent 1px),
              linear-gradient(to bottom, rgb(120 90 50 / 0.25) 1px, transparent 1px)
            `,
            backgroundSize: `${step}px ${step}px`,
            backgroundPosition: `${PAD}px ${PAD}px`,
          }}
        />

        {/* Exit marker */}
        {target && (
          <div
            className="pointer-events-none absolute z-[1] flex items-center justify-center"
            style={{
              left: PAD + board.size * step - GAP,
              top: PAD + target.y * step,
              width: 14,
              height: cell,
            }}
            aria-hidden
          >
            <div className="h-[70%] w-2 rounded-full bg-[#e11d48]/80 shadow-[0_0_10px_rgb(225_29_72/0.55)]" />
          </div>
        )}

        {board.blocks.map((b) => {
          const color = blockColor(b.id, b.target);
          const w = b.axis === 'h' ? b.len * cell + (b.len - 1) * GAP : cell;
          const h = b.axis === 'v' ? b.len * cell + (b.len - 1) * GAP : cell;
          let left = PAD + b.x * step;
          let top = PAD + b.y * step;
          if (dragVisual?.id === b.id) {
            if (b.axis === 'h') left += dragVisual.px;
            else top += dragVisual.px;
          }
          const isHint = hint?.blockId === b.id;
          const hintDir = hint && isHint ? Math.sign(hint.delta) : 0;
          const isEscaping = escaping && b.target;

          return (
            <button
              key={b.id}
              type="button"
              aria-label={b.target ? 'المكعب الأحمر' : `مكعب ${b.id}`}
              aria-pressed={selected === b.id}
              disabled={disabled}
              onPointerDown={(e) => onPointerDown(e, b.id)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancelOrLost}
              onLostPointerCapture={onPointerCancelOrLost}
              onClick={() => setSelected(b.id)}
              className={[
                'absolute z-[2] touch-none rounded-[14px] border-[2.5px] border-black/15 shadow-[0_4px_0_rgb(0_0_0/0.18),inset_0_2px_0_rgb(255_255_255/0.35)]',
                'transition-[box-shadow,filter] duration-150 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent/50',
                selected === b.id ? 'ring-2 ring-white/90 ring-offset-2 ring-offset-[#f3e6c8]' : '',
                shakeId === b.id ? 'animate-[ubShake_0.28s_ease]' : '',
                isHint ? 'animate-[ubHintPulse_1s_ease-in-out_infinite]' : '',
                isEscaping ? 'animate-[ubEscape_0.65s_ease-in_forwards]' : '',
                disabled ? 'cursor-default' : 'cursor-grab active:cursor-grabbing',
              ].join(' ')}
              style={{
                left,
                top,
                width: w,
                height: h,
                background: `linear-gradient(160deg, ${color}ee, ${color})`,
                transition: dragVisual?.id === b.id ? 'none' : 'left 160ms ease, top 160ms ease',
                zIndex: dragVisual?.id === b.id ? 5 : b.target ? 3 : 2,
              }}
            >
              {b.target && (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[1.1rem] font-extrabold text-white/95 drop-shadow">
                  ★
                </span>
              )}
              {isHint && hintDir !== 0 && (
                <span
                  className="pointer-events-none absolute inset-0 flex items-center justify-center text-white animate-[ubHintArrow_0.9s_ease-in-out_infinite]"
                  dir="ltr"
                  style={
                    {
                      '--hint-dx':
                        b.axis === 'h' ? (hintDir > 0 ? '4px' : '-4px') : '0px',
                      '--hint-dy':
                        b.axis === 'v' ? (hintDir > 0 ? '4px' : '-4px') : '0px',
                    } as CSSProperties
                  }
                  aria-hidden
                >
                  <span
                    className="inline-flex"
                    style={{
                      transform:
                        b.axis === 'h'
                          ? hintDir > 0
                            ? undefined
                            : 'rotate(180deg)'
                          : `rotate(${hintDir > 0 ? 90 : -90}deg)`,
                    }}
                  >
                    <ArrowRight size={22} strokeWidth={3} />
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
