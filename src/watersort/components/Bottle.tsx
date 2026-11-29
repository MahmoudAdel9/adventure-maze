import { cn } from '@/lib/utils';
import { colorGradient, colorHex, colorName, colorShine } from '../colors';
import { isBottleComplete } from '../engine';
import type { Bottle as BottleType } from '../types';

interface Props {
  bottle: BottleType;
  capacity: number;
  width: number;
  height: number;
  selected?: boolean;
  hintSource?: boolean;
  hintDest?: boolean;
  shaking?: boolean;
  completed?: boolean;
  pouring?: boolean;
  pourAmount?: number;
  receiving?: boolean;
  receiveColor?: number | null;
  receiveCount?: number;
  disabled?: boolean;
  onTap: () => void;
  index: number;
}

export function Bottle({
  bottle,
  capacity,
  width,
  height,
  selected,
  hintSource,
  hintDest,
  shaking,
  completed,
  pouring,
  pourAmount = 0,
  receiving,
  receiveColor,
  receiveCount = 0,
  disabled,
  onTap,
  index,
}: Props) {
  const layerH = 100 / capacity;
  const display = bottle.slice();
  let visualLayers = display;
  if (pouring && pourAmount > 0 && display.length) {
    visualLayers = display.slice(0, Math.max(0, display.length - pourAmount));
  }
  if (receiving && receiveColor != null && receiveCount > 0) {
    visualLayers = [
      ...display,
      ...Array.from({ length: receiveCount }, () => receiveColor),
    ].slice(0, capacity);
  }

  const labelParts =
    bottle.length === 0
      ? 'فارغة'
      : bottle.map((c) => colorName(c)).join('، ');
  const done = isBottleComplete(bottle, capacity);
  const tubeW = Math.round(width * 0.82);

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerUp={(e) => {
        e.preventDefault();
        if (!disabled) onTap();
      }}
      aria-label={`زجاجة ${index + 1}: ${labelParts}${done ? ' — مكتملة' : ''}`}
      className={cn(
        'relative flex shrink-0 flex-col items-center justify-end outline-none transition-transform duration-200',
        selected && '-translate-y-3',
        shaking && 'animate-[wsShake_0.4s_ease]',
        completed && 'animate-[wsBottleGlow_0.8s_ease]',
        (hintSource || hintDest) && 'animate-[wsHintPulse_1.2s_ease-in-out_infinite]',
        disabled && 'pointer-events-none',
      )}
      style={{ width, height: height + 16 }}
    >
      {/* Glass tube — clear glass so juice colors stay vivid */}
      <div
        className={cn(
          'relative overflow-hidden rounded-b-[42%] rounded-t-[10px] border-[2.5px] border-[#c5d8e6] bg-[rgb(230_244_255/0.35)] shadow-[inset_0_-6px_10px_rgb(40_90_120/0.08),0_4px_0_rgb(15_118_110/0.1)]',
          selected && 'border-cyan-400 ring-2 ring-cyan-300/70',
          hintSource && 'border-amber-400 ring-2 ring-amber-300/80',
          hintDest && 'border-teal-400 ring-2 ring-teal-300/80',
          done && 'border-leaf-soft ring-2 ring-leaf-soft/40',
        )}
        style={{ width: tubeW, height }}
      >
        {/* Liquid layers (bottom → top) */}
        <div className="absolute inset-0 flex flex-col-reverse justify-start">
          {visualLayers.map((color, i) => {
            const isTop = i === visualLayers.length - 1;
            return (
              <div
                key={`${i}-${color}`}
                className="relative w-full shrink-0 transition-[height] duration-300 ease-out"
                style={{
                  height: `${layerH}%`,
                  background: colorGradient(color),
                  backgroundColor: colorHex(color),
                }}
              >
                {/* Layer separator */}
                {i > 0 && (
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-black/12" />
                )}
                {/* Meniscus shine on the top liquid surface */}
                {isTop && (
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[45%]"
                    style={{ background: colorShine(color) }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Thin glass specular — after liquid so it sits on top without washing fills */}
        <div className="pointer-events-none absolute inset-y-3 start-[3px] z-[1] w-[14%] rounded-full bg-linear-to-b from-white/70 via-white/25 to-white/5" />
        {/* Rim */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-2 rounded-t-[8px] bg-linear-to-b from-white/50 to-transparent" />
      </div>

      {/* Base stand */}
      <div
        className="mt-0.5 h-2.5 rounded-full bg-[rgb(122_160_181/0.35)] shadow-[inset_0_1px_0_rgb(255_255_255/0.45)]"
        style={{ width: tubeW * 0.92 }}
      />
    </button>
  );
}
