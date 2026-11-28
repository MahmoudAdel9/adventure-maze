import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import type { Dir } from '../types';
import { useGameStore } from '../store/gameStore';

const BTN =
  'flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded-2xl border-2 border-[#9ecf80] bg-linear-to-b from-white to-[#eef8e6] text-ink shadow-[0_4px_0_#7ab058] transition hover:brightness-[1.03] active:translate-y-[3px] active:shadow-[0_1px_0_#7ab058] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-leaf/40 max-[760px]:h-11 max-[760px]:w-11';

export function DPad() {
  const tryMove = useGameStore((s) => s.tryMove);
  const move = (dir: Dir) => () => tryMove(dir);

  return (
    <div
      className="grid grid-cols-3 grid-rows-3 gap-1.5"
      style={{ direction: 'ltr' }}
      aria-label="أزرار الحركة"
    >
      <div className="invisible" />
      <button type="button" className={BTN} aria-label="أعلى" onClick={move('N')}>
        <ChevronUp size={26} strokeWidth={2.5} />
      </button>
      <div className="invisible" />
      <button type="button" className={BTN} aria-label="يسار" onClick={move('W')}>
        <ChevronLeft size={26} strokeWidth={2.5} />
      </button>
      <div className="invisible" />
      <button type="button" className={BTN} aria-label="يمين" onClick={move('E')}>
        <ChevronRight size={26} strokeWidth={2.5} />
      </button>
      <div className="invisible" />
      <button type="button" className={BTN} aria-label="أسفل" onClick={move('S')}>
        <ChevronDown size={26} strokeWidth={2.5} />
      </button>
      <div className="invisible" />
    </div>
  );
}
