import type { Case } from '../types';
import { useDetectiveStore } from '../store';

interface Props {
  caseData: Case;
}

export function SpotDiffStage({ caseData }: Props) {
  const play = useDetectiveStore((s) => s.play);
  const tapSpot = useDetectiveStore((s) => s.tapSpot);

  if (!play || caseData.stage?.kind !== 'spot') return null;
  const stage = caseData.stage;

  const renderScene = (items: typeof stage.left, side: 'left' | 'right') => (
    <div
      className="relative h-[160px] flex-1 overflow-hidden rounded-xl border-2 border-white/70 bg-linear-to-b from-[#e8f5d8] to-[#c8e8a0] max-[760px]:h-[140px]"
      role="group"
      aria-label={side === 'left' ? 'الصورة الأولى' : 'الصورة الثانية'}
    >
      <span className="absolute start-2 top-1 z-[1] rounded-lg bg-white/80 px-2 py-0.5 text-[0.7rem] font-bold text-ink-soft">
        {side === 'left' ? 'قبل' : 'بعد'}
      </span>
      {items.map((item) => {
        const isDiff = stage.differenceIds.includes(item.id);
        const found = play.stageFound.includes(item.id);
        const size = (item.size ?? 1.4) * 1.2;
        return (
          <button
            key={`${side}-${item.id}`}
            type="button"
            onClick={() => {
              if (isDiff) tapSpot(item.id);
              else tapSpot(item.id);
            }}
            className={[
              'absolute -translate-x-1/2 -translate-y-1/2 leading-none transition hover:scale-110',
              found ? 'ring-2 ring-leaf ring-offset-1 rounded-full' : '',
            ].join(' ')}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              fontSize: `${size}rem`,
            }}
            aria-label={item.emoji}
          >
            {item.emoji}
            {found && (
              <span className="absolute -end-1 -top-1 text-[0.6rem] text-leaf">✓</span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      <p className="text-center text-[0.95rem] font-bold text-ink-soft">
        دوّر على الفروقات ({play.stageFound.length}/{stage.differenceIds.length})
      </p>
      <div className="flex gap-2.5 max-[400px]:flex-col">
        {renderScene(stage.left, 'left')}
        {renderScene(stage.right, 'right')}
      </div>
    </div>
  );
}
