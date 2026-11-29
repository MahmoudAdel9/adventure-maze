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

export function PatternHowToPlay() {
  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card>
        <CardContent className="p-5">
          <h1 className="text-center font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
            إزاي تلعب سيّد الأنماط
          </h1>
          <p className="mt-2 text-center text-[0.95rem] font-semibold text-ink-soft">
            بص على السلسلة، لاقي القاعدة، واختار الإجابة الصح!
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <InfoCard icon={<Shapes size={20} className="text-sky-600" />} title="الهدف">
              كل لغز فيه سلسلة أشكال أو ألوان أو أرقام وفيها فراغ واحد. اختار اللي يناسب القاعدة
              المخفية.
            </InfoCard>
            <InfoCard icon={<Eye size={20} className="text-leaf" />} title="الملاحظة">
              بص كويس: الألوان بتتكرر؟ الأرقام بتزيد؟ الشكل بيدور؟ القاعدة دايماً واضحة لو ركّزت
              شوية.
            </InfoCard>
            <InfoCard icon={<Star size={20} className="text-amber-600" />} title="النجوم">
              ٣ نجوم لو حلّيت من غير أخطاء ومن غير تلميحات وفي الوقت المناسب، نجمتين مع غلط صغير أو
              تلميح، ونجمة لما تخلّص.
            </InfoCard>
            <InfoCard icon={<Lightbulb size={20} className="text-sky-600" />} title="التلميح">
              لو تعلّقت، اطلب تلميح — هيدّيك فكرة عن القاعدة من غير ما يورّيك الجواب. التلميح التاني
              بيخفي اختيار غلط.
            </InfoCard>
            <InfoCard icon={<Timer size={20} className="text-violet-600" />} title="التحديات">
              سباق الوقت، الجولة المثالية، من غير تلميح، والمختلط — تحديات زيادة ممتعة جنب المراحل
              العادية.
            </InfoCard>
          </div>

          <ul className="mt-4 list-disc space-y-1 pr-5 text-[0.9rem] font-semibold text-ink-soft">
            <li>الإجابة الغلط مش بتخلّص اللعبة — جرّب تاني!</li>
            <li>بعد الحل هتشوف شرح بسيط للقاعدة.</li>
            <li>تقدمك بيتحفظ لوحده على الجهاز ده.</li>
          </ul>

          <div className="mt-5 flex flex-col gap-2.5">
            <Button asChild className="w-full">
              <Link to="/patterns/levels">يلا نلعب</Link>
            </Button>
            <BackLink to="/patterns" />
            <HomeLink />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
