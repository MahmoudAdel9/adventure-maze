import { itemKey } from '../engine';
import type { PatternItem } from '../types';
import { PatternTile } from './PatternTile';

interface Props {
  choices: PatternItem[];
  wrongPicks: string[];
  eliminated: string[];
  disabled?: boolean;
  onSelect: (item: PatternItem) => void;
}

export function ChoiceGrid({
  choices,
  wrongPicks,
  eliminated,
  disabled = false,
  onSelect,
}: Props) {
  const cols = choices.length <= 3 ? 3 : 2;

  return (
    <div
      className={`mx-auto grid max-w-[340px] gap-3 ${cols === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}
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
              'flex items-center justify-center rounded-2xl border-2 p-2.5 transition active:translate-y-[2px]',
              dead
                ? 'cursor-not-allowed border-coral/40 bg-coral/10 opacity-55'
                : 'border-sand-edge/60 bg-white/85 shadow-[0_3px_0_rgb(200_160_70/0.2)] hover:-translate-y-0.5 hover:brightness-105',
              wrong ? 'animate-[pmShake_0.35s_ease]' : '',
            ].join(' ')}
            aria-label={`اختيار ${i + 1}`}
          >
            <PatternTile item={choice} size={58} dimmed={elim} />
          </button>
        );
      })}
    </div>
  );
}
