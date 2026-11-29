import { BackLink, HomeLink } from '../../components/BackLink';
import { progressFraction } from '../../utils/digits';
import { ACHIEVEMENTS } from '../achievements';
import { useDetectiveStore } from '../store';

export function DetectiveAchievements() {
  const unlocked = useDetectiveStore((s) => s.achievements);
  const count = Object.values(unlocked).filter(Boolean).length;

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md">
        <h1 className="text-center font-display text-[clamp(1.45rem,5vw,1.9rem)] font-extrabold text-ink">
          شارات المحقق
        </h1>
        <p className="mt-2 text-center text-[0.95rem] font-semibold text-ink-soft">
          <span dir="ltr">{progressFraction(count, ACHIEVEMENTS.length)}</span> مفتوحة
        </p>

        <ul className="mt-5 space-y-2.5">
          {ACHIEVEMENTS.map((a) => {
            const got = !!unlocked[a.id];
            return (
              <li
                key={a.id}
                className={[
                  'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 transition',
                  got
                    ? 'border-amber-300/60 bg-amber-50/80'
                    : 'border-gray-200/60 bg-gray-50/60 opacity-55',
                ].join(' ')}
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[1.6rem] shadow-sm">
                  {got ? a.emoji : '🔒'}
                </span>
                <div className="min-w-0 flex-1 text-start">
                  <p className="font-display text-[1rem] font-extrabold text-ink">{a.title}</p>
                  <p className="text-[0.82rem] font-semibold text-ink-mute">{a.desc}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-col gap-2.5">
          <BackLink to="/detective" />
          <HomeLink />
        </div>
      </div>
    </section>
  );
}
