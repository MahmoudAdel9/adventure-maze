import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Dir } from '../types';
import { useGameStore } from '../store/gameStore';

const padKey =
  'rounded-2xl border-2 border-[#9ecf80] bg-linear-to-b from-white to-[#eef8e6] text-ink shadow-[0_4px_0_#7ab058] hover:brightness-[1.03] hover:bg-linear-to-b active:translate-y-[3px] active:shadow-[0_1px_0_#7ab058] focus-visible:outline-leaf/40';

interface Props {
  compact?: boolean;
  /** Override maze store movement (e.g. Box Pusher). */
  onMove?: (dir: Dir) => void;
}

export function DPad({ compact = false, onMove }: Props) {
  const mazeMove = useGameStore((s) => s.tryMove);
  const move = (dir: Dir) => () => (onMove ?? mazeMove)(dir);
  const size = compact ? 'h-11 w-11' : 'h-11 w-11 min-[761px]:h-[52px] min-[761px]:w-[52px]';
  const icon = compact ? 22 : 26;

  return (
    <div
      className={`grid grid-cols-3 grid-rows-3 ${compact ? 'gap-1' : 'gap-1.5'}`}
      style={{ direction: 'ltr' }}
      aria-label="أزرار الحركة"
    >
      <div className="invisible" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`${padKey} ${size}`}
        aria-label="أعلى"
        onClick={move('N')}
      >
        <ChevronUp size={icon} strokeWidth={2.5} />
      </Button>
      <div className="invisible" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`${padKey} ${size}`}
        aria-label="يسار"
        onClick={move('W')}
      >
        <ChevronLeft size={icon} strokeWidth={2.5} />
      </Button>
      <div className="invisible" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`${padKey} ${size}`}
        aria-label="يمين"
        onClick={move('E')}
      >
        <ChevronRight size={icon} strokeWidth={2.5} />
      </Button>
      <div className="invisible" />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`${padKey} ${size}`}
        aria-label="أسفل"
        onClick={move('S')}
      >
        <ChevronDown size={icon} strokeWidth={2.5} />
      </Button>
      <div className="invisible" />
    </div>
  );
}