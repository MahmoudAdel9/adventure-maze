import { BookOpen, Carrot, Home, Rabbit, Volume2, VolumeX } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { LEVELS } from '../constants';
import { useGameStore } from '../store/gameStore';
import { useSettingsStore } from '../store/settingsStore';
import { toArabicDigits } from '../utils/digits';

export function MenuScreen() {
  const navigate = useNavigate();
  const totalSteps = useGameStore((s) => s.totalSteps);
  const unlocked = useGameStore((s) => s.unlocked);
  const best = useGameStore((s) => s.best);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);
  const goldenCount = useGameStore((s) => s.goldenCount);

  const playFromMenu = () => {
    let start = Math.min(unlocked - 1, LEVELS.filter((l) => !l.bonus).length - 1);
    for (let i = 0; i < unlocked; i++) {
      if (best[String(i)] == null) {
        start = i;
        break;
      }
    }
    navigate(`/maze/play/${start}`);
  };

  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="relative rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 px-5 pb-8 pt-7 text-center shadow-[var(--shadow-panel)] backdrop-blur-md">
        <button
          type="button"
          onClick={toggleSfx}
          className="absolute start-4 top-4 rounded-xl border border-sand-edge/45 bg-white/70 p-2 text-ink-soft"
          aria-label={sfx ? 'كتم الصوت' : 'تشغيل الصوت'}
        >
          {sfx ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>

        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <div className="absolute inset-x-[-20%] bottom-[-40%] h-[55%] bg-[radial-gradient(ellipse_at_50%_0%,rgb(159_214_122/0.35),transparent_70%)]" />
        </div>

        <div
          className="relative mx-auto mb-3 flex h-[108px] items-end justify-center gap-2 max-[760px]:h-[84px]"
          aria-hidden="true"
          dir="ltr"
        >
          <div className="absolute top-1/2 left-1/2 h-[130px] w-[130px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_200_80/0.35)_0%,transparent_68%)] animate-[pulseRing_3s_ease-in-out_infinite]" />
          <Rabbit
            className="relative z-[2] animate-[bounceSoft_2.4s_ease-in-out_infinite] text-ink drop-shadow-[0_6px_8px_rgb(40_70_40/0.18)] max-[760px]:size-14"
            size={68}
            strokeWidth={1.75}
          />
          <Carrot
            className="relative z-[2] mb-2.5 animate-[bob_1.8s_ease-in-out_infinite] text-accent drop-shadow-[0_4px_6px_rgb(40_70_40/0.15)] max-[760px]:mb-1.5 max-[760px]:size-10"
            size={44}
            strokeWidth={1.75}
          />
        </div>

        <h1 className="relative font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold leading-snug tracking-tight text-ink max-[760px]:text-[1.4rem]">
          مغامرة الأرنب في المتاهة
        </h1>
        <p className="relative mt-2 text-[0.98rem] font-semibold leading-relaxed text-ink-soft">
          ساعد الأرنب يوصل لجزرته المفضلة بأقل خطوات!
        </p>

        <div className="relative mx-auto mt-3.5 flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-sand-edge/55 bg-white/65 px-3.5 py-2 text-[0.9rem] font-bold text-ink-soft">
            إجمالي الخطوات
            <strong className="font-display text-[1.05rem] text-accent">
              {toArabicDigits(totalSteps)}
            </strong>
          </div>
          {goldenCount() > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/55 bg-amber-50/80 px-3.5 py-2 text-[0.9rem] font-bold text-amber-800">
              جزر ذهبية
              <strong className="font-display text-[1.05rem]">
                {toArabicDigits(goldenCount())}
              </strong>
            </div>
          )}
        </div>

        <div className="relative mt-5 flex flex-col gap-3">
          <button
            type="button"
            onClick={playFromMenu}
            className="rounded-2xl bg-linear-to-b from-accent-hot to-accent px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-accent-deep)] transition [text-shadow:0_1px_0_rgb(120_40_0/0.2)] hover:brightness-105 hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-accent-deep)] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/45"
          >
            ابدأ المغامرة
          </button>
          <Link
            to="/maze/levels"
            className="rounded-2xl bg-linear-to-b from-leaf-soft to-leaf px-[18px] py-4 font-display text-[1.12rem] font-bold text-white shadow-[0_5px_0_var(--color-leaf-deep)] transition [text-shadow:0_1px_0_rgb(0_50_20/0.2)] hover:brightness-105 hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-leaf-deep)] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent/45"
          >
            اختر المرحلة
          </Link>
          <Link
            to="/maze/how-to-play"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            <BookOpen size={20} strokeWidth={2.25} aria-hidden />
            كيف تلعب
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/55 px-[18px] py-[12px] font-display text-[1rem] font-bold text-ink-soft transition hover:brightness-105 active:translate-y-[2px]"
          >
            <Home size={18} strokeWidth={2.25} aria-hidden />
            الألعاب
          </Link>
        </div>
      </div>
    </section>
  );
}
