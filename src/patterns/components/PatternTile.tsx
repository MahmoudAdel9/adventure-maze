import { toArabicDigits } from '../../utils/digits';
import type { ColorKey, PatternItem, ShapeKind, SizeKey } from '../types';

const COLOR_HEX: Record<ColorKey, string> = {
  red: '#e5484d',
  blue: '#3b82f6',
  green: '#22a06b',
  yellow: '#eab308',
  orange: '#f97316',
  purple: '#a855f7',
  pink: '#ec4899',
  teal: '#14b8a6',
};

const SIZE_SCALE: Record<SizeKey, number> = {
  s: 0.55,
  m: 0.78,
  l: 1,
};

function ShapePath({
  shape,
  fill,
}: {
  shape: ShapeKind;
  fill: string;
}) {
  switch (shape) {
    case 'circle':
      return <circle cx="50" cy="50" r="36" fill={fill} />;
    case 'square':
      return <rect x="18" y="18" width="64" height="64" rx="8" fill={fill} />;
    case 'triangle':
      return <polygon points="50,14 86,82 14,82" fill={fill} />;
    case 'star':
      return (
        <polygon
          points="50,12 61,38 90,38 66,56 75,84 50,68 25,84 34,56 10,38 39,38"
          fill={fill}
        />
      );
    case 'heart':
      return (
        <path
          d="M50 82 C50 82 16 58 16 36 C16 24 26 16 36 16 C43 16 48 20 50 26 C52 20 57 16 64 16 C74 16 84 24 84 36 C84 58 50 82 50 82 Z"
          fill={fill}
        />
      );
    case 'arrow':
      return <polygon points="50,12 78,48 62,48 62,88 38,88 38,48 22,48" fill={fill} />;
    case 'hexagon':
      return <polygon points="50,12 82,30 82,70 50,88 18,70 18,30" fill={fill} />;
    default:
      return <circle cx="50" cy="50" r="36" fill={fill} />;
  }
}

interface Props {
  item: PatternItem | null;
  size?: number;
  className?: string;
  dimmed?: boolean;
  revealed?: boolean;
  celebrate?: boolean;
  celebrateDelay?: number;
  missing?: boolean;
}

export function PatternTile({
  item,
  size = 64,
  className = '',
  dimmed = false,
  revealed = false,
  celebrate = false,
  celebrateDelay = 0,
  missing = false,
}: Props) {
  if (missing || item === null) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-2xl border-2 border-dashed border-sky-300/70 bg-sky-50/80 font-display font-extrabold text-sky-500 ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.42 }}
        aria-label="فراغ"
      >
        ؟
      </div>
    );
  }

  const isNumber = item.value != null && !item.shape;
  const fill = item.color ? COLOR_HEX[item.color] : '#64748b';
  const scale = item.size ? SIZE_SCALE[item.size] : 0.85;
  const rot = item.rotation ?? 0;

  const anim = revealed
    ? 'animate-[pmReveal_0.45s_var(--ease-spring)_both]'
    : celebrate
      ? 'animate-[pmCelebrate_0.55s_ease-in-out_both]'
      : '';

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl border border-white/80 bg-white/90 shadow-[0_3px_0_rgb(80_110_80/0.12)] ${dimmed ? 'opacity-35 grayscale' : ''} ${anim} ${className}`}
      style={{
        width: size,
        height: size,
        animationDelay: celebrate || revealed ? `${celebrateDelay}ms` : undefined,
      }}
    >
      {isNumber ? (
        <span
          className="font-display font-extrabold text-ink"
          style={{ fontSize: size * 0.4 * scale, color: fill }}
        >
          {toArabicDigits(item.value)}
        </span>
      ) : item.value != null && item.shape ? (
        <div className="relative flex h-full w-full items-center justify-center" dir="ltr">
          <svg
            viewBox="0 0 100 100"
            width={size * 0.72}
            height={size * 0.72}
            style={{ transform: `scale(${scale}) rotate(${rot}deg)` }}
            aria-hidden
          >
            <ShapePath shape={item.shape} fill={fill} />
          </svg>
          <span
            className="absolute bottom-1 font-display text-[0.7rem] font-extrabold text-ink"
            style={{ fontSize: Math.max(10, size * 0.18) }}
          >
            {toArabicDigits(item.value)}
          </span>
        </div>
      ) : (
        <span dir="ltr" className="inline-flex">
          <svg
            viewBox="0 0 100 100"
            width={size * 0.78}
            height={size * 0.78}
            style={{ transform: `scale(${scale}) rotate(${rot}deg)` }}
            aria-hidden
          >
            <ShapePath shape={item.shape ?? 'circle'} fill={fill} />
          </svg>
        </span>
      )}
    </div>
  );
}
