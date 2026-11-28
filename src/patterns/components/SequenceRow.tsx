import type { PatternItem } from '../types';
import { PatternTile } from './PatternTile';

interface Props {
  sequence: (PatternItem | null)[];
  revealed?: boolean;
  celebrate?: boolean;
  tileSize?: number;
}

export function SequenceRow({
  sequence,
  revealed = false,
  celebrate = false,
  tileSize = 64,
}: Props) {
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2"
      dir="rtl"
      role="list"
      aria-label="التسلسل"
    >
      {sequence.map((item, i) => {
        const isMissing = item === null;
        return (
          <div
            key={i}
            role="listitem"
            className="animate-[pmTileIn_0.4s_var(--ease-spring)_both]"
            style={{ animationDelay: `${i * 55}ms` }}
          >
            {isMissing && revealed ? (
              <PatternTile
                item={null}
                missing
                size={tileSize}
                className="opacity-0"
              />
            ) : isMissing ? (
              <PatternTile item={null} missing size={tileSize} />
            ) : (
              <PatternTile
                item={item}
                size={tileSize}
                celebrate={celebrate}
                celebrateDelay={i * 60}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

interface CompletedProps {
  items: PatternItem[];
  missingIndex: number;
  tileSize?: number;
}

export function CompletedSequence({ items, missingIndex, tileSize = 56 }: CompletedProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5" dir="rtl">
      {items.map((item, i) => (
        <PatternTile
          key={i}
          item={item}
          size={tileSize}
          revealed={i === missingIndex}
          celebrate
          celebrateDelay={i * 50}
        />
      ))}
    </div>
  );
}
