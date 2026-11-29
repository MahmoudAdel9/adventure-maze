import { Link } from 'react-router';
import { BackLink, HomeLink } from '@/components/BackLink';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDetectiveStore } from '../store';

const STEPS = [
  {
    emoji: '⚠️',
    title: 'اقرأ التهمة',
    text: 'ماذا حدث؟ جريمة صغيرة أو اتهام — مناسب للأطفال.',
  },
  {
    emoji: '🗣️',
    title: 'اسمع المتهمين',
    text: 'اضغط على كل متهم واسمع ما يقوله.',
  },
  {
    emoji: '🔍',
    title: 'افحص الأدلة',
    text: 'بعد سماع الجميع تظهر الحقائق والأدلة المادية.',
  },
  {
    emoji: '✅',
    title: 'طابق واختر',
    text: 'قارن كلامهم بالأدلة: من كلامه يناقض الدليل؟ ثم أثبت بإثباتك.',
  },
];

export function DetectiveHowToPlay() {
  const replayTutorial = useDetectiveStore((s) => s.replayTutorial);

  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="p-5">
        <h1 className="text-center font-display text-[clamp(1.45rem,5vw,1.9rem)] font-extrabold text-ink">
          كيف تلعب؟
        </h1>
        <p className="mt-2 text-center text-[1rem] font-semibold text-ink-soft">
          تهمة → أقوال → أدلة → من فعلها؟
        </p>

        <ol className="mt-5 space-y-3">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="flex gap-3 rounded-2xl border border-amber-200/50 bg-amber-50/50 px-3.5 py-3.5"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[1.5rem] shadow-sm">
                {s.emoji}
              </span>
              <div className="text-start">
                <p className="font-display text-[1.05rem] font-extrabold text-ink">
                  {i + 1}. {s.title}
                </p>
                <p className="mt-0.5 text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
                  {s.text}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <Button
          asChild
          className="mt-4 w-full bg-linear-to-b from-amber-400 to-amber-600 shadow-[0_4px_0_rgb(180_120_20)]"
        >
          <Link to="/detective/play/0" onClick={() => replayTutorial()}>
            جرّب أول لغز
          </Link>
        </Button>

        <div className="mt-3 flex flex-col gap-2.5">
          <BackLink to="/detective" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}