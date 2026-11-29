import { useState } from 'react';
import { X } from 'lucide-react';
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
    <div
      className="fixed inset-0 z-40 flex animate-[fadeOverlay_0.2s_ease] items-end justify-center bg-black/40 p-3 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notebook-title"
      onClick={() => setNotebookOpen(false)}
    >
      <div
        className="relative max-h-[80dvh] w-full max-w-[420px] animate-[cardFlyIn_0.35s_var(--ease-spring)] overflow-hidden rounded-t-[24px] rounded-b-[20px] border-2 border-amber-800/25 bg-[linear-gradient(180deg,#fff8e8_0%,#f5e6c8_100%)] shadow-[0_16px_40px_rgb(0_0_0/0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-amber-800/15 px-4 py-3">
          <h2 id="notebook-title" className="font-display text-[1.25rem] font-extrabold text-ink">
            دفتر التحقيق
          </h2>
          <button
            type="button"
            onClick={() => setNotebookOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/70 text-ink-soft"
            aria-label="إغلاق"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex gap-1 border-b border-amber-800/10 px-3 pt-2">
          {(
            [
              ['case', 'القضية'],
              ['clues', 'الأدلة'],
              ['statements', 'الإفادات'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={[
                'min-h-11 flex-1 rounded-t-xl px-2 py-2.5 text-[0.9rem] font-bold transition',
                tab === id ? 'bg-amber-100 text-amber-950' : 'text-ink-mute',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="max-h-[55dvh] overflow-y-auto p-4">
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
                  اضغط على الكروت لجمع الأدلة!
                </li>
              )}
              {otherClues.map((c) => {
                const isKey = caseData.keyClueIds.includes(c.id);
                return (
                  <li
                    key={c.id}
                    className="flex gap-3 rounded-2xl border-2 border-amber-200/60 bg-white px-3.5 py-3"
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
                <li className="rounded-2xl border-2 border-dashed border-amber-300/50 bg-amber-50/40 px-3 py-3 text-center text-[0.9rem] font-bold text-amber-800/70">
                  ؟ ما زال {unknownCount} دليل غير مكتشف
                </li>
              )}
            </ul>
          )}

          {tab === 'statements' && (
            <ul className="space-y-2.5">
              {statements.length === 0 && (
                <li className="py-4 text-center text-[0.95rem] font-semibold text-ink-mute">
                  اسأل الشخصيات لتسمع إفاداتهم
                </li>
              )}
              {statements.map((c) => (
                <li
                  key={c.id}
                  className="flex gap-3 rounded-2xl border-2 border-indigo-200/50 bg-indigo-50/70 px-3.5 py-3"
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
    </div>
  );
}
