import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router';
import { BackLink, HomeLink } from '@/components/BackLink';
import { StarsRow } from '@/components/StarsRow';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toArabicDigits } from '@/utils/digits';
import { LEVEL_DEFS } from '../levelDefs';
import { BOX_LEVELS } from '../levels';
import { useBoxPusherStore } from '../store';
import { DIFFICULTY_LABELS } from '../theme';
import type { Difficulty } from '../types';

const ORDER: Difficulty[] = ['beginner', 'easy', 'medium', 'hard', 'expert'];

export function BoxPusherLevelSelect() {
  const navigate = useNavigate();
  const unlocked = useBoxPusherStore((s) => s.unlocked);
  const starsMap = useBoxPusherStore((s) => s.stars);
  const bestMoves = useBoxPusherStore((s) => s.bestMoves);
  const isUnlocked = useBoxPusherStore((s) => s.isUnlocked);

  const byTier = ORDER.map((d) => ({
    difficulty: d,
    levels: BOX_LEVELS.filter((l) => l.difficulty === d),
  })).filter((g) => g.levels.length);

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-4 pb-6 pt-6">
        <h1 className="mb-1 text-center font-display text-[1.45rem] font-extrabold text-ink">
          مراحل دفع الصناديق
        </h1>
        <p className="mb-4 text-center text-[0.9rem] font-semibold text-ink-soft">
          مفتوح {toArabicDigits(Math.min(unlocked, BOX_LEVELS.length))} من{' '}
          {toArabicDigits(BOX_LEVELS.length)}
        </p>

        {byTier.map((group) => (
          <div key={group.difficulty} className="mb-4">
            <h2 className="mb-2 px-1 font-display text-[1.05rem] font-extrabold text-violet-800">
              {DIFFICULTY_LABELS[group.difficulty]}
            </h2>
            <div className="flex flex-col gap-2">
              {group.levels.map((lvl) => {
                const displayNum = lvl.index + 1;
                const locked = !isUnlocked(lvl.index);
                const starCount = starsMap[String(lvl.index)] || 0;
                const best = bestMoves[String(lvl.index)];
                const done = best != null;
                const name = LEVEL_DEFS[lvl.index]?.name;

                return (
                  <Button
                    key={lvl.id}
                    type="button"
                    variant="ghost"
                    disabled={locked}
                    onClick={() => {
                      if (!locked) navigate(`/boxpusher/play/${lvl.index}`);
                    }}
                    className={[
                      'h-auto min-h-[72px] w-full justify-start gap-3 rounded-2xl border-[2.5px] px-3.5 py-3 text-start shadow-none hover:bg-transparent',
                      locked
                        ? 'cursor-not-allowed border-[#c8cec4] bg-[#eef0ec] opacity-55'
                        : done
                          ? 'border-violet-300 bg-linear-to-b from-[#f5f3ff] to-[#ede9fe] shadow-[0_3px_0_rgb(109_40_217/0.22)] hover:-translate-y-0.5'
                          : 'border-violet-200 bg-linear-to-b from-[#faf5ff] to-[#f3e8ff] shadow-[0_3px_0_rgb(139_92_246/0.22)] hover:-translate-y-0.5',
                    ].join(' ')}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80 font-display text-[1.15rem] font-extrabold text-ink">
                      {locked ? (
                        <Lock size={20} className="text-ink-mute" />
                      ) : (
                        toArabicDigits(displayNum)
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[1.05rem] font-extrabold text-ink">
                        {locked
                          ? 'مقفولة'
                          : name || `المرحلة ${toArabicDigits(displayNum)}`}
                      </p>
                      {!locked && (
                        <div className="mt-0.5 flex items-center gap-2">
                          <StarsRow count={starCount} size={13} />
                          {best != null && (
                            <span className="text-[0.75rem] font-bold text-ink-mute">
                              أحسن: {toArabicDigits(best)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-5 flex flex-col gap-2.5">
          <BackLink to="/boxpusher" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}
