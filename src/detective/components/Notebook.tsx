import { useState } from 'react';
import { X } from 'lucide-react';
import { Overlay } from '@/components/Overlay';
import { Button } from '@/components/ui/button';
import { CATEGORY_LABELS } from '../cases';
import type { Case } from '../types';
import { useDetectiveStore } from '../store';

interface Props {
  caseData: Case;
}

type Tab = 'case' | 'clues' | 'statements';

export function Notebook({ caseData }: Props) {
  const play = useDetectiveStore((s) => s.play);
  const notebookOpen = useDetectiveStore((s) => s.notebookOpen);
  const setNotebookOpen = useDetectiveStore((s) => s.setNotebookOpen);
  const [tab, setTab] = useState<Tab>('clues');

  if (!play || !notebookOpen) return null;

  const discovered = new Set(play.discovered);
  const statements = caseData.clues.filter(
    (c) => c.kind === 'statement' && discovered.has(c.id),
  );
  const otherClues = caseData.clues.filter(
    (c) => c.kind !== 'statement' && discovered.has(c.id),
  );
  const unknownCount = caseData.clues.filter((c) => !discovered.has(c.id)).length;

  return (
    <Overlay
      labelledBy="notebook-title"
      tone="detective"
      variant="center"
      zIndex={50}
      onBackdropClick={() => setNotebookOpen(false)}
      overlayClassName="bg-[rgb(30_25_45/0.55)]"
    >
      <div className="overlay-card relative flex max-h-[min(88dvh,640px)] w-full max-w-[420px] flex-col overflow-hidden rounded-[28px] border border-white/55 bg-[linear-gradient(180deg,#fff8e8_0%,#f5e6c8_100%)] shadow-[0_20px_50px_rgb(0_0_0/0.35)] animate-[cardFlyIn_0.35s_var(--ease-spring)]">
        <div className="flex shrink-0 items-center justify-between border-b border-amber-800/15 px-4 py-3.5">
          <h2 id="notebook-title" className="font-display text-[1.25rem] font-extrabold text-ink">
            دفتر التحقيق
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setNotebookOpen(false)}
            className="border border-white/50 bg-white/60 shadow-none backdrop-blur-sm"
            aria-label="اقفل"
          >
            <X size={20} />
          </Button>
        </div>

        <div className="flex shrink-0 gap-1 border-b border-amber-800/10 px-3 pt-2">
          {(
            [
              ['case', 'القضية'],
              ['clues', 'الأدلة'],
              ['statements', 'الأقوال'],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              type="button"
              variant="ghost"
              onClick={() => setTab(id)}
              className={[
                'h-auto min-h-11 flex-1 rounded-t-xl rounded-b-none px-2 py-2.5 text-[0.9rem] font-bold shadow-none hover:bg-transparent',
                tab === id ? 'bg-amber-100/90 text-amber-950 hover:bg-amber-100' : 'text-ink-mute',
              ].join(' ')}
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
          {tab === 'case' && (
            <div className="space-y-3 text-start">
              <p className="font-display text-[1.15rem] font-extrabold text-ink">
                {caseData.title}
              </p>
              <p className="text-[0.85rem] font-bold text-amber-800">
                {CATEGORY_LABELS[caseData.category]}
              </p>
              <p className="text-[1rem] font-semibold leading-relaxed text-ink-soft">
                {caseData.scenario}
              </p>
            </div>
          )}

          {tab === 'clues' && (
            <ul className="space-y-2.5">
              {otherClues.length === 0 && (
                <li className="py-4 text-center text-[0.95rem] font-semibold text-ink-mute">
                  اضغط على الكروت عشان تجمع الأدلة!
                </li>
              )}
              {otherClues.map((c) => {
                const isKey = caseData.keyClueIds.includes(c.id);
                return (
                  <li
                    key={c.id}
                    className="flex gap-3 rounded-2xl border-2 border-amber-200/60 bg-white/80 px-3.5 py-3 backdrop-blur-sm"
                  >
                    <span className="text-[1.6rem]">{c.icon}</span>
                    <div className="min-w-0 flex-1 text-start">
                      {isKey && (
                        <span className="mb-0.5 inline-block text-[0.75rem] font-bold text-amber-700">
                          ⭐ مهم
                        </span>
                      )}
                      <p className="text-[0.95rem] font-semibold leading-snug text-ink">
                        {c.text}
                      </p>
                    </div>
                  </li>
                );
              })}
              {unknownCount > 0 && (
                <li className="rounded-2xl border-2 border-dashed border-amber-300/50 bg-amber-50/50 px-3 py-3 text-center text-[0.9rem] font-bold text-amber-800/70">
                  ؟ لسه فيه {unknownCount} دليل ما لقيتوش
                </li>
              )}
            </ul>
          )}

          {tab === 'statements' && (
            <ul className="space-y-2.5">
              {statements.length === 0 && (
                <li className="py-4 text-center text-[0.95rem] font-semibold text-ink-mute">
                  اسأل الشخصيات عشان تسمع كلامهم
                </li>
              )}
              {statements.map((c) => (
                <li
                  key={c.id}
                  className="flex gap-3 rounded-2xl border-2 border-indigo-200/50 bg-indigo-50/80 px-3.5 py-3 backdrop-blur-sm"
                >
                  <span className="text-[1.6rem]">{c.icon}</span>
                  <p className="text-start text-[0.95rem] font-semibold leading-snug text-ink">
                    {c.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Overlay>
  );
}
