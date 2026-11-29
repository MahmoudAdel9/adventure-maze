import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bug,
  Carrot,
  CircleDot,
  DoorClosed,
  KeyRound,
  Lightbulb,
  Rabbit,
  Star,
  ToggleLeft,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BackLink, HomeLink } from './BackLink';

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card
      size="sm"
      className="rounded-2xl border-sand-edge/45 bg-white/70 p-4 text-start shadow-none"
    >
      <h2 className="mb-2 font-display text-[1.2rem] font-extrabold text-ink">{title}</h2>
      <div className="space-y-2 text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
        {children}
      </div>
    </Card>
  );
}

function MechanicCard({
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
      className="flex-row gap-3 rounded-2xl border-white/80 bg-panel/80 p-3.5 shadow-[0_2px_0_rgb(80_110_80/0.08)]"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand/80 text-ink">
        {icon}
      </div>
      <div className="min-w-0 text-start">
        <h3 className="font-display text-[1.05rem] font-extrabold text-ink">{title}</h3>
        <p className="mt-1 text-[0.88rem] font-semibold leading-relaxed text-ink-soft">{children}</p>
      </div>
    </Card>
  );
}

function MiniGrid({ label, accent }: { label: string; accent: string }) {
  return (
    <div
      className="mt-2 grid w-full max-w-[140px] grid-cols-3 gap-0.5 rounded-lg border border-sand-edge/50 p-1.5"
      aria-hidden
      dir="ltr"
    >
      {Array.from({ length: 9 }, (_, i) => (
        <div
          key={i}
          className={`aspect-square rounded-sm ${i === 4 ? accent : 'bg-[#fff3d0]'}`}
        />
      ))}
      <span className="col-span-3 mt-1 text-center text-[0.65rem] font-bold text-ink-mute">
        {label}
      </span>
    </div>
  );
}

export function HowToPlayScreen() {
  return (
    <section className="flex w-full max-w-[480px] animate-[fadeIn_0.45s_ease-out] flex-col gap-3 pb-4">
      <Card className="rounded-2xl p-3.5 min-[761px]:rounded-[var(--radius-panel)] min-[761px]:p-5">
        <div className="mb-4 text-center">
          <div className="mx-auto mb-2 flex justify-center gap-2" aria-hidden>
            <Rabbit size={36} className="text-ink" strokeWidth={1.75} />
            <Carrot size={28} className="mt-1 text-accent" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
            إزاي تلعب
          </h1>
          <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">
            شرح بسيط لمغامرة الأرنب في المتاهة
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Section title="الهدف">
            <p>
              حرّك الأرنب في المتاهة لحد ما يوصل للجزرة. كل خطوة بتتعدّ — حاول توصل بأقل
              خطوات عشان تاخد تقييم أحسن.
            </p>
          </Section>

          <Section title="التحكم">
            <ul className="list-disc pr-5 space-y-1">
              <li className="inline-flex w-full flex-wrap items-center gap-1">
                الأسهم أو WASD أو اسحب على الشاشة عشان تتحرك
                <span className="inline-flex gap-0.5" dir="ltr">
                  <ArrowUp size={14} />
                  <ArrowDown size={14} />
                  <ArrowLeft size={14} />
                  <ArrowRight size={14} />
                </span>
              </li>
              <li>اضغط أو المس خلية جنب الأرنب عشان يروح لها لو الطريق مفتوح</li>
              <li>
                <strong>Z</strong> — تراجع عن آخر خطوة
              </li>
              <li>
                <strong>R</strong> — ابدأ المرحلة من الأول
              </li>
              <li>
                <strong>H</strong> أو زر التلميح — بيوريك شوية من الطريق الصح
              </li>
              <li>
                <strong>مسافة</strong> — انتظار (لما يكون فيه عوائق بتتحرك)
              </li>
            </ul>
          </Section>

          <Section title="النجوم والتقييم">
            <p>
              في كل مرحلة فيه لحد ٣ نجوم صفرا في طرق جانبية. مش لازم تجمعهم، بس جمعهم
              بيخلّيك تستكشف أكتر.
            </p>
            <p>
              لما تخلّص المرحلة بتاخد من ١ لـ ٣ نجوم حسب خطواتك مقارنةً بالحل الأمثل
              <em> مع حساب النجوم اللي جمعتها</em>:
            </p>
            <ul className="list-disc pr-5 space-y-1">
              <li>٣ نجوم: وصلت بعدد الخطوات المطلوب</li>
              <li>٢ نجوم: زوّدت خطوات شوية بس</li>
              <li>١ نجمة: خلّصت المرحلة</li>
            </ul>
            <p className="text-[0.85rem] text-ink-mute">
              مثال: لو أقصر طريق للجزرة ٢٠ خطوة، وجمع نجمة بيخلّي الهدف ٢٦، فجمع
              النجمة بـ ٢٦ خطوة لسه بياخد ٣ نجوم.
            </p>
          </Section>

          <Section title="حاجات في المتاهة">
            <div className="flex flex-col gap-2.5">
              <MechanicCard icon={<Star size={22} className="fill-[#e6a817] text-[#e6a817]" />} title="النجوم">
                اجمعها من الطرق الجانبية. مش محتاجها عشان تخلّص المرحلة، إلا لو اللعبة قالت غير كده.
                <MiniGrid label="نجمة" accent="bg-amber-300" />
              </MechanicCard>

              <MechanicCard icon={<KeyRound size={22} className="text-amber-600" />} title="المفاتيح والأبواب">
                دور على المفتاح وبعدين عدّي من الباب اللي بنفس اللون. المفتاح بيخلص لما تفتح الباب.
                <div className="mt-2 flex gap-2" dir="ltr">
                  <KeyRound size={18} className="text-amber-600" />
                  <DoorClosed size={18} className="text-amber-600" />
                </div>
              </MechanicCard>

              <MechanicCard icon={<CircleDot size={22} className="text-violet-500" />} title="البوابات السحرية">
                ادخل بوابة وتنقل على طول للبوابة التانية. خطّط طريقك عشان توصل لأماكن بعيدة.
              </MechanicCard>

              <MechanicCard icon={<Bug size={22} className="text-coral" />} title="العوائق المتحركة">
                بص على حركتها وانتظر اللحظة المناسبة عشان تعدّي. لو صدمت فيها مش هتعدّي —
                استخدم زر الانتظار عشان التوقيت.
              </MechanicCard>

              <MechanicCard icon={<span className="text-lg font-bold text-[#a67c52]">▚</span>} title="بلاط هش">
                بيختفي بعد ما الأرنب يعدّي عليه. متترجعش عليه تاني — خطّط طريق ما يحتاجش رجوع.
                <MiniGrid label="هش" accent="bg-[#e8c8a0]" />
              </MechanicCard>

              <MechanicCard icon={<span className="text-lg font-bold text-sky-600">❄</span>} title="بلاط زلق">
                الأرنب بينزلق في نفس الاتجاه لحد ما يوصل بلاط عادي أو حاجة توقفه. استخدمه بحذر عشان تختصر الطريق.
                <MiniGrid label="زلق" accent="bg-sky-200" />
              </MechanicCard>

              <MechanicCard icon={<ToggleLeft size={22} className="text-leaf" />} title="مفاتيح التبديل">
                لما تقف على بلاط التبديل بيفتح أو بيقفل بوابات مربوطة بيه. ممكن تحتاج تعدّي أكتر من مرة.
              </MechanicCard>

              <MechanicCard
                icon={<ArrowRight size={22} className="text-sky-700" />}
                title="بلاط باتجاه واحد"
              >
                بتقدر تتحرك في اتجاه السهم بس. متحاولش ترجع عكس الاتجاه.
              </MechanicCard>

              <MechanicCard
                icon={<Carrot size={22} className="text-amber-400" />}
                title="الجزرة الذهبية"
              >
                مكافأة مخفية في طرق صعبة. اجمعها عشان تفتح مراحل الزيادة والإنجازات الخاصة.
              </MechanicCard>

              <MechanicCard icon={<Lightbulb size={22} className="text-sky-600" />} title="التلميحات">
                لو علقت، اطلب تلميح وهيوريك لحد ٣ خلايا من الطريق الصح. التلميحات مش
                بتقلل تقييمك.
              </MechanicCard>
            </div>
          </Section>

          <Section title="نصائح">
            <ul className="list-disc pr-5 space-y-1">
              <li>التراجع والإعادة بيرجعوا اللعبة زي ما كانت (مفاتيح، أبواب، عوائق…).</li>
              <li>كل مرحلة ليها حل — لو الطريق مسدود، جرّب طريق تاني أو تلميح.</li>
              <li>تقدر تطفي الصوت من زر الصوت من غير ما اللعب يتأثر.</li>
            </ul>
          </Section>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <Button asChild className="w-full">
            <Link to="/maze/levels">يلا نلعب</Link>
          </Button>
          <BackLink to="/maze" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}
