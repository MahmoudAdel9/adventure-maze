import { Eye, Lightbulb, Shapes, Star, Timer } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { BackLink, HomeLink } from '@/components/BackLink';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

function InfoCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card
      size="sm"
      className="rounded-2xl border border-sand-edge/50 bg-white/70 shadow-none backdrop-blur-none"
    >
      <CardContent className="px-3.5 py-3 text-start">
        <div className="mb-1.5 flex items-center gap-2 font-display text-[1.05rem] font-extrabold text-ink">
          {icon}
          {title}
        </div>
        <p className="text-[0.9rem] font-semibold leading-relaxed text-ink-soft">{children}</p>
      </CardContent>
    </Card>
  );
}

const skyPrimaryBtn =
  'w-full bg-linear-to-b from-sky-400 to-sky-600 text-white shadow-[0_4px_0_rgb(3_105_161)] hover:brightness-105 active:translate-y-[3px]';

export function PatternHowToPlay() {
  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card>
        <CardContent className="p-5">
          <h1 className="text-center font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
            كيف تلعب سيّد الأنماط
          </h1>
          <p className="mt-2 text-center text-[0.95rem] font-semibold text-ink-soft">
            راقب التسلسل، اكتشف القاعدة، واختر الإجابة الصحيحة!
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <InfoCard icon={<Shapes size={20} className="text-sky-600" />} title="الهدف">
              كل لغز يعرض سلسلة من الأشكال أو الألوان أو الأرقام مع فراغ واحد. اختر ما يناسب
              القاعدة المخفية.
            </InfoCard>
            <InfoCard icon={<Eye size={20} className="text-leaf" />} title="الملاحظة">
              انظر بتمعّن: هل الألوان تتكرر؟ هل الأرقام تزيد؟ هل الشكل يدور؟ القاعدة دائماً واضحة
              إذا راقبت جيداً.
            </InfoCard>
            <InfoCard icon={<Star size={20} className="text-amber-600" />} title="النجوم">
              ٣ نجوم إذا حللت بدون أخطاء وبدون تلميحات وفي الوقت المناسب، نجمتان مع خطأ صغير أو
              تلميح، ونجمة عند الإكمال.
            </InfoCard>
            <InfoCard icon={<Lightbulb size={20} className="text-sky-600" />} title="التلميح">
              إذا علقت، اطلب تلميحاً — يعطيك فكرة عن القاعدة دون كشف الجواب. التلميح الثاني يخفي
              اختياراً خاطئاً.
            </InfoCard>
            <InfoCard icon={<Timer size={20} className="text-violet-600" />} title="التحديات">
              سباق الوقت، الجولة المثالية، بدون تلميح، والمختلط — تحديات اختيارية ممتعة بجانب
              المراحل العادية.
            </InfoCard>
          </div>

          <ul className="mt-4 list-disc space-y-1 pr-5 text-[0.9rem] font-semibold text-ink-soft">
            <li>الإجابة الخاطئة لا تنهي اللعبة — جرّب مجدداً!</li>
            <li>بعد الحل سترى شرحاً بسيطاً للقاعدة.</li>
            <li>تقدمك يُحفظ تلقائياً على هذا الجهاز.</li>
          </ul>

          <div className="mt-5 flex flex-col gap-2.5">
            <Button asChild className={skyPrimaryBtn}>
              <Link to="/patterns/levels">ابدأ اللعب</Link>
            </Button>
            <BackLink to="/patterns" />
            <HomeLink />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}