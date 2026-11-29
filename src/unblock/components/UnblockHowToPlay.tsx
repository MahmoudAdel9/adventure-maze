import { ArrowRight, Lightbulb, Puzzle, Redo2, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BackLink, HomeLink } from '../../components/BackLink';

function HowToItem({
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
      className="border-sand-edge/50 bg-white/70 px-3.5 py-3 text-start shadow-none backdrop-blur-none"
    >
      <div className="mb-1.5 flex items-center gap-2 font-display text-[1.05rem] font-extrabold text-ink">
        {icon}
        {title}
      </div>
      <p className="text-[0.9rem] font-semibold leading-relaxed text-ink-soft">{children}</p>
    </Card>
  );
}

export function UnblockHowToPlay() {
  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card>
        <CardContent className="p-5">
          <h1 className="text-center font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
            كيف تلعب حرّرها
          </h1>
          <p className="mt-2 text-center text-[0.95rem] font-semibold text-ink-soft">
            لعبة ألغاز للمفكرين الصغار — حرّك المكعبات وافتح الطريق!
          </p>

          <div className="mt-5 flex flex-col gap-3">
            <HowToItem icon={<Puzzle size={20} className="text-accent" />} title="الهدف">
              المكعب الأحمر ★ يجب أن يخرج من الفتحة على يمين اللوحة. حرّك المكعبات الأخرى لتفتح له
              طريقاً.
            </HowToItem>
            <HowToItem icon={<ArrowRight size={20} className="text-leaf" />} title="الحركة">
              اسحب أي مكعب على محوره فقط: الأفقي يمين/يسار، والعمودي أعلى/أسفل. لا يمكن للمكعبات أن
              تتداخل أو تخرج من اللوحة.
            </HowToItem>
            <HowToItem icon={<Redo2 size={20} className="text-sky-700" />} title="حركة واحدة">
              سحب المكعب أي عدد من الخانات دفعة واحدة يُحسب حركة واحدة. حاول إنهاء المرحلة بأقل
              حركات.
            </HowToItem>
            <HowToItem icon={<Star size={20} className="text-amber-600" />} title="النجوم">
              ٣ نجوم إذا أنهيت بعدد الحركات المثالي أو أقل، نجمتان إذا اقتربت، ونجمة واحدة عند
              الإكمال بأي عدد.
            </HowToItem>
            <HowToItem icon={<Lightbulb size={20} className="text-sky-600" />} title="التلميح">
              إذا علقت، اطلب تلميحاً — يضيء مكعباً مقترحاً واتجاه حركته. لديك ٣ تلميحات مجانية لكل
              مرحلة.
            </HowToItem>
          </div>

          <ul className="mt-4 list-disc space-y-1 pr-5 text-[0.9rem] font-semibold text-ink-soft">
            <li>التراجع والإعادة لا يمسّان تقدمك المحفوظ.</li>
            <li>كل الألغاز قابلة للحل — جرّب مسارات مختلفة!</li>
            <li>التحديات اليومية والمؤقتة اختيارية وممتعة.</li>
          </ul>

          <div className="mt-5 flex flex-col gap-2.5">
            <Button asChild className="w-full">
              <Link to="/unblock/levels">ابدأ اللعب</Link>
            </Button>
            <BackLink to="/unblock" />
            <HomeLink />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}