import {
  BookOpen,
  CalendarDays,
  Grid3x3,
  Home,
  Shapes,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useSettingsStore } from '../../store/settingsStore';
import { toArabicDigits } from '../../utils/digits';
import { getDailyDateKey } from '../daily';
import { PATTERN_LEVELS } from '../levels';
import { usePatternStore } from '../store';
import type { ChallengeMode } from '../types';

export function PatternMenu() {
  const navigate = useNavigate();
  const unlocked = usePatternStore((s) => s.unlocked);
  const completed = usePatternStore((s) => s.completed);
  const daily = usePatternStore((s) => s.daily);
  const achievements = usePatternStore((s) => s.achievements);
  const startChallenge = usePatternStore((s) => s.startChallenge);
  const sfx = useSettingsStore((s) => s.sfx);
  const toggleSfx = useSettingsStore((s) => s.toggleSfx);

  const done = Object.keys(completed).length;
  const achCount = Object.values(achievements).filter(Boolean).length;
  const todayDone = !!daily[getDailyDateKey()];

  const playFromMenu = () => {
    let start = Math.min(unlocked - 1, PATTERN_LEVELS.length - 1);
    for (let i = 0; i < unlocked; i++) {
      if (!completed[String(i)]) {
        start = i;
        break;
      }
    }
    navigate(`/patterns/play/${start}`);
  };

  const openChallenge = (mode: Exclude<ChallengeMode, 'normal' | 'daily'>) => {
    startChallenge(mode);
    navigate(`/patterns/challenge/${mode}`);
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
          <div className="absolute inset-x-[-20%] bottom-[-40%] h-[55%] bg-[radial-gradient(ellipse_at_50%_0%,rgb(56_189_248/0.22),transparent_70%)]" />
        </div>

        <div className="relative mx-auto mb-3 flex h-[88px] items-center justify-center">
          <div className="absolute top-1/2 left-1/2 h-[110px] w-[110px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(167_139_250/0.35)_0%,transparent_68%)] animate-[pulseRing_3s_ease-in-out_infinite]" />
          <Shapes
            className="relative z-[2] animate-[bounceSoft_2.4s_ease-in-out_infinite] text-sky-600 drop-shadow-[0_6px_8px_rgb(40_70_40/0.18)]"
            size={64}
            strokeWidth={1.75}
          />
        </div>

        <h1 className="relative font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold leading-snug tracking-tight text-ink">
          سيّد الأنماط
        </h1>
        <p className="relative mt-2 text-[0.98rem] font-semibold leading-relaxed text-ink-soft">
          اكتشف القاعدة واختر ما يأتي بعد ذلك!
        </p>

        <div className="relative mx-auto mt-3.5 flex flex-wrap items-center justify-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-sand-edge/55 bg-white/65 px-3.5 py-2 text-[0.9rem] font-bold text-ink-soft">
            مكتمل
            <strong className="font-display text-[1.05rem] text-sky-700">
              {toArabicDigits(done)}/{toArabicDigits(PATTERN_LEVELS.length)}
            </strong>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/55 bg-amber-50/80 px-3.5 py-2 text-[0.9rem] font-bold text-amber-800">
            إنجازات
            <strong className="font-display text-[1.05rem]">{toArabicDigits(achCount)}</strong>
          </div>
        </div>

        <div className="relative mt-5 flex flex-col gap-3">
          <button
            type="button"
            onClick={playFromMenu}
            className="rounded-2xl bg-linear-to-b from-sky-400 to-sky-600 px-[18px] py-[15px] font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_rgb(3_105_161)] transition hover:brightness-105 hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_rgb(3_105_161)]"
          >
            ابدأ اللعب
          </button>
          <Link
            to="/patterns/levels"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-linear-to-b from-leaf-soft to-leaf px-[18px] py-4 font-display text-[1.12rem] font-bold text-white shadow-[0_5px_0_var(--color-leaf-deep)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            <Grid3x3 size={20} strokeWidth={2.25} aria-hidden />
            اختر المرحلة
          </Link>
          <Link
            to="/patterns/daily"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-300/45 bg-sky-50/90 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-sky-900 shadow-[0_3px_0_rgb(56_140_180/0.15)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            <CalendarDays size={20} strokeWidth={2.25} aria-hidden />
            لغز اليوم
            {todayDone ? (
              <span className="rounded-lg bg-leaf/15 px-2 py-0.5 text-[0.75rem] text-leaf">✓</span>
            ) : null}
          </Link>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openChallenge('timed')}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-violet-300/45 bg-violet-50/90 px-3 py-3 font-display text-[0.92rem] font-bold text-violet-900"
            >
              <Sparkles size={16} /> سباق الوقت
            </button>
            <button
              type="button"
              onClick={() => openChallenge('perfect')}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-leaf/40 bg-[#eefaf1] px-3 py-3 font-display text-[0.92rem] font-bold text-leaf-deep"
            >
              <Sparkles size={16} /> جولة مثالية
            </button>
            <button
              type="button"
              onClick={() => openChallenge('nohint')}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300/45 bg-amber-50/90 px-3 py-3 font-display text-[0.92rem] font-bold text-amber-900"
            >
              بدون تلميح
            </button>
            <button
              type="button"
              onClick={() => openChallenge('mixed')}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-pink-300/45 bg-pink-50/90 px-3 py-3 font-display text-[0.92rem] font-bold text-pink-900"
            >
              مختلط
            </button>
          </div>

          <Link
            to="/patterns/achievements"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-300/45 bg-amber-50/80 px-[18px] py-[14px] font-display text-[1.05rem] font-bold text-amber-900 shadow-[0_3px_0_rgb(180_120_40/0.15)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            <Trophy size={20} strokeWidth={2.25} aria-hidden />
            الإنجازات
          </Link>
          <Link
            to="/patterns/how-to-play"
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
