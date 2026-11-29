import { Button } from '@/components/ui/button';
import { discoveredSet, allSuspectsHeard, getInvestCards, isCardUnlocked } from '../engine';
import type { Case } from '../types';
import { useDetectiveStore } from '../store';

interface Props {
  caseData: Case;
}

export function InvestigationCards({ caseData }: Props) {
  const play = useDetectiveStore((s) => s.play);
  const hintFocusId = useDetectiveStore((s) => s.hintFocusId);
  const openCard = useDetectiveStore((s) => s.openCard);
  const tutorialStep = useDetectiveStore((s) => s.tutorialStep);

  if (!play || play.phase !== 'investigate') return null;

  const discovered = discoveredSet(play);
  const cards = getInvestCards(caseData);
  const heardAll = allSuspectsHeard(caseData, play);
  const suspects = cards.filter((c) => c.kind === 'character');
  const facts = cards.filter((c) => c.kind === 'hotspot' && !c.decoy);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-center text-[0.95rem] font-bold text-indigo-900">
          ١) اسمع المتهمين
        </p>
        <div
          className={[
            'grid gap-2.5',
            suspects.length <= 2 ? 'grid-cols-2' : 'grid-cols-2 min-[380px]:grid-cols-3',
          ].join(' ')}
          role="list"
        >
          {suspects.map((card) => {
            const known = card.revealsClueId
              ? discovered.has(card.revealsClueId)
              : false;
            const focused = hintFocusId === card.id;
            return (
              <Button
                key={card.id}
                type="button"
                variant="ghost"
                role="listitem"
                onClick={() => openCard(card.id)}
                className={[
                  'h-auto min-h-[84px] flex-col gap-1 rounded-2xl border-[2.5px] px-2 py-3 shadow-none hover:bg-transparent min-[380px]:min-h-[96px]',
                  known
                    ? 'border-leaf/50 bg-[#eefaf1]'
                    : 'border-indigo-200 bg-white hover:-translate-y-0.5',
                  focused || (tutorialStep === 1 && !known)
                    ? 'animate-[detHintPulse_1.2s_ease-in-out_infinite]'
                    : '',
                ].join(' ')}
              >
                <span className="text-[2rem] leading-none">{card.emoji}</span>
                <span className="font-display text-[1rem] font-extrabold text-ink">
                  {card.label}
                </span>
                <span className="text-[0.75rem] font-bold text-ink-mute">
                  {known ? '✓ سمعت' : 'اسأل'}
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      {heardAll ? (
        <div>
          <p className="mb-2 text-center text-[0.95rem] font-bold text-amber-900">
            ٢) شوف الأدلة
          </p>
          <div
            className={[
              'grid gap-2.5',
              facts.length <= 2 ? 'grid-cols-2' : 'grid-cols-2',
            ].join(' ')}
            role="list"
          >
            {facts.map((card) => {
              const unlocked = isCardUnlocked(card, discovered);
              const known = card.revealsClueId
                ? discovered.has(card.revealsClueId)
                : play.examinedHotspots.includes(card.id);
              const focused = hintFocusId === card.id;

              return (
                <Button
                  key={card.id}
                  type="button"
                  variant="ghost"
                  role="listitem"
                  disabled={!unlocked}
                  onClick={() => openCard(card.id)}
                  className={[
                    'relative h-auto min-h-[84px] flex-col gap-1.5 rounded-2xl border-[2.5px] px-3 py-3.5 text-center shadow-none hover:bg-transparent min-[380px]:min-h-[96px]',
                    !unlocked
                      ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-55'
                      : known
                        ? 'border-leaf/45 bg-[#eefaf1]'
                        : 'border-amber-300/70 bg-amber-50/80 hover:-translate-y-0.5',
                    focused ? 'animate-[detHintPulse_1.2s_ease-in-out_infinite]' : '',
                  ].join(' ')}
                >
                  <span className="text-[2rem] leading-none">{card.emoji}</span>
                  <span className="font-display text-[0.95rem] font-extrabold text-ink">
                    {card.label}
                  </span>
                  <span className="text-[0.75rem] font-bold text-ink-mute">
                    {!unlocked ? 'مقفول' : known ? '✓ شفته' : 'اضغط'}
                  </span>
                </Button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/50 px-3 py-3 text-center text-[0.9rem] font-bold text-indigo-800">
          اسمع كل المتهمين الأول، وبعدين هتظهر الأدلة
        </p>
      )}
    </div>
  );
}