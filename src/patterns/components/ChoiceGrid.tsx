import { itemKey } from '../engine';
import type { PatternItem } from '../types';
import { PatternTile } from './PatternTile';

interface Props {
  choices: PatternItem[];
  wrongPicks: string[];
  eliminated: string[];
  disabled?: boolean;
  onSelect: (item: PatternItem) => void;
  tileSize?: number;
}

export function ChoiceGrid({
  choices,
  wrongPicks,
  eliminated,
  disabled = false,
  onSelect,
  tileSize = 52,
}: Props) {
  const cols = choices.length <= 3 ? 3 : 2;
  const gap = tileSize < 48 ? 'gap-2' : 'gap-3';
  const pad = tileSize < 48 ? 'p-1.5' : 'p-2.5';

  return (
    <div
      className={`mx-auto grid max-w-[340px] ${gap} ${cols === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
      role="group"
      aria-label="الاختيارات"
    >
      {choices.map((choice, i) => {
        const key = itemKey(choice);
        const wrong = wrongPicks.includes(key);
        const elim = eliminated.includes(key);
        const dead = wrong || elim;

        return (
          <button
            key={`${key}-${i}`}
            type="button"
            disabled={disabled || dead}
            onClick={() => onSelect(choice)}
            className={[
              `flex min-h-11 items-center justify-center rounded-2xl border-2 ${pad} transition active:translate-y-[2px]`,
              dead
                ? 'cursor-not-allowed border-coral/40 bg-coral/10 opacity-55'
                : 'border-sand-edge/60 bg-white/85 shadow-[0_3px_0_rgb(200_160_70/0.2)] hover:-translate-y-0.5 hover:brightness-105',
              wrong ? 'animate-[pmShake_0.35s_ease]' : '',
            ].join(' ')}
            aria-label={`اختيار ${i + 1}`}
          >
            <PatternTile item={choice} size={tileSize} dimmed={elim} />
          </button>
        );
      })}
    </div>
  );
}
