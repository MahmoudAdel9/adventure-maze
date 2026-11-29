import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { colorHex } from '../colors';
import type { HintInfo, PendingPour, Puzzle } from '../types';
import { useBottleSize } from '../useBottleSize';
import { Bottle } from './Bottle';

interface Props {
  puzzle: Puzzle;
  selected: number | null;
  pendingPour: PendingPour | null;
  hint: HintInfo | null;
  shake: number | null;
  completedFlash: number[];
  disabled?: boolean;
  onTap: (index: number) => void;
  onPourDone: () => void;
  onShakeDone?: () => void;
}

const POUR_MS = 750;

export function BottleBoard({
  puzzle,
  selected,
  pendingPour,
  hint,
  shake,
  completedFlash,
  disabled,
  onTap,
  onPourDone,
  onShakeDone,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const size = useBottleSize(containerRef, puzzle.bottles.length);
  const [pourPhase, setPourPhase] = useState<'idle' | 'move' | 'tilt' | 'stream' | 'return'>(
    'idle',
  );
  const [streamStyle, setStreamStyle] = useState<CSSProperties | null>(null);
  const [sourceTransform, setSourceTransform] = useState<string>('');

  useEffect(() => {
    if (shake == null) return;
    const t = window.setTimeout(() => onShakeDone?.(), 400);
    return () => window.clearTimeout(t);
  }, [shake, onShakeDone]);

  useEffect(() => {
    if (!pendingPour) {
      const reset = window.setTimeout(() => {
        setPourPhase('idle');
        setStreamStyle(null);
        setSourceTransform('');
      }, 0);
      return () => window.clearTimeout(reset);
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      onPourDone();
      return;
    }

    const fromEl = bottleRefs.current[pendingPour.from];
    const toEl = bottleRefs.current[pendingPour.to];
    if (!fromEl || !toEl) {
      onPourDone();
      return;
    }

    const from = fromEl.getBoundingClientRect();
    const to = toEl.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top - from.top - from.height * 0.15;
    const tilt = dx >= 0 ? 55 : -55;

    let cancelled = false;
    const timers: number[] = [];

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPourPhase('move');
        setSourceTransform(`translate(${dx * 0.85}px, ${dy - 24}px)`);
      }, 0),
    );

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPourPhase('tilt');
        setSourceTransform(
          `translate(${dx * 0.85}px, ${dy - 24}px) rotate(${tilt}deg)`,
        );
      }, 180),
    );

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPourPhase('stream');
        const streamX = to.left + to.width / 2;
        const streamTop = to.top - 8;
        setStreamStyle({
          position: 'fixed',
          left: streamX - 4,
          top: streamTop,
          width: 8,
          height: Math.max(24, to.height * 0.35),
          background: colorHex(pendingPour.color),
          borderRadius: 4,
          zIndex: 40,
          pointerEvents: 'none',
          animation: 'wsPourStream 0.35s ease-out forwards',
        });
      }, 320),
    );

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPourPhase('return');
        setStreamStyle(null);
        setSourceTransform('');
      }, 580),
    );

    timers.push(
      window.setTimeout(() => {
        if (cancelled) return;
        setPourPhase('idle');
        onPourDone();
      }, POUR_MS),
    );

    return () => {
      cancelled = true;
      for (const t of timers) window.clearTimeout(t);
    };
  }, [pendingPour, onPourDone]);

  const perRow = Math.ceil(puzzle.bottles.length / size.rows);

  return (
    <div
      ref={containerRef}
      className="relative flex h-full min-h-0 w-full flex-col items-center justify-center gap-2 px-1"
    >
      {streamStyle && <div style={streamStyle} />}
      {Array.from({ length: size.rows }, (_, row) => {
        const start = row * perRow;
        const rowBottles = puzzle.bottles.slice(start, start + perRow);
        return (
          <div
            key={row}
            className="flex flex-wrap items-end justify-center gap-2.5"
          >
            {rowBottles.map((bottle, localIdx) => {
              const i = start + localIdx;
              const isSource = pendingPour?.from === i;
              const isDest = pendingPour?.to === i;
              const transform =
                isSource && pourPhase !== 'idle' ? sourceTransform : undefined;

              return (
                <div
                  key={i}
                  ref={(el) => {
                    bottleRefs.current[i] = el;
                  }}
                  className="transition-transform duration-200 ease-out"
                  style={{
                    transform,
                    zIndex: isSource ? 30 : 1,
                    transitionDuration:
                      pourPhase === 'move' || pourPhase === 'return'
                        ? '180ms'
                        : pourPhase === 'tilt'
                          ? '140ms'
                          : undefined,
                  }}
                >
                  <Bottle
                    index={i}
                    bottle={bottle}
                    capacity={puzzle.capacity}
                    width={size.width}
                    height={size.height}
                    selected={selected === i}
                    hintSource={hint?.from === i}
                    hintDest={hint?.to === i}
                    shaking={shake === i}
                    completed={completedFlash.includes(i)}
                    pouring={isSource && (pourPhase === 'tilt' || pourPhase === 'stream')}
                    pourAmount={
                      isSource && (pourPhase === 'stream' || pourPhase === 'return')
                        ? pendingPour?.count
                        : 0
                    }
                    receiving={isDest && pourPhase === 'stream'}
                    receiveColor={isDest ? pendingPour?.color : null}
                    receiveCount={
                      isDest && pourPhase === 'stream' ? pendingPour?.count : 0
                    }
                    disabled={disabled || !!pendingPour}
                    onTap={() => onTap(i)}
                  />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
