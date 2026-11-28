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

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-sand-edge/45 bg-white/70 p-4 text-start">
      <h2 className="mb-2 font-display text-[1.2rem] font-extrabold text-ink">{title}</h2>
      <div className="space-y-2 text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
        {children}
      </div>
    </section>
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
    <div className="flex gap-3 rounded-2xl border border-white/80 bg-panel/80 p-3.5 shadow-[0_2px_0_rgb(80_110_80/0.08)]">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand/80 text-ink">
        {icon}
      </div>
      <div className="min-w-0 text-start">
        <h3 className="font-display text-[1.05rem] font-extrabold text-ink">{title}</h3>
        <p className="mt-1 text-[0.88rem] font-semibold leading-relaxed text-ink-soft">{children}</p>
      </div>
    </div>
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
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md max-[760px]:p-3.5">
        <div className="mb-4 text-center">
          <div className="mx-auto mb-2 flex justify-center gap-2" aria-hidden>
            <Rabbit size={36} className="text-ink" strokeWidth={1.75} />
            <Carrot size={28} className="mt-1 text-accent" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
            كيف تلعب
          </h1>
          <p className="mt-2 text-[0.98rem] font-semibold text-ink-soft">
            دليل سريع لمغامرة الأرنب في المتاهة
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Section title="الهدف">
            <p>
              حرّك الأرنب عبر المتاهة حتى يصل إلى الجزرة. كل خطوة تُحسب — حاول تصل بأقل عدد
              ممكن من الخطوات لتحصل على تقييم أفضل.
            </p>
          </Section>

          <Section title="التحكم">
            <ul className="list-disc pr-5 space-y-1">
              <li className="inline-flex w-full flex-wrap items-center gap-1">
                الأسهم أو WASD أو السحب على الشاشة للحركة
                <span className="inline-flex gap-0.5" dir="ltr">
                  <ArrowUp size={14} />
                  <ArrowDown size={14} />
                  <ArrowLeft size={14} />
                  <ArrowRight size={14} />
                </span>
              </li>
              <li>اضغط/المس خلية مجاورة للأرنب للتحرك إليها إن كانت الخطوة صحيحة</li>
              <li>
                <strong>Z</strong> — تراجع عن آخر خطوة
              </li>
              <li>
                <strong>R</strong> — إعادة المرحلة من البداية
              </li>
              <li>
                <strong>H</strong> أو زر التلميح — يعرض جزءاً قصيراً من المسار المقترح
              </li>
              <li>
                <strong>مسافة</strong> — انتظار (عند وجود عوائق متحركة)
              </li>
            </ul>
          </Section>

          <Section title="النجوم والتقييم">
            <p>
              في كل مرحلة حتى ثلاث نجوم صفراء متناثرة في مسارات جانبية. جمعها اختياري لكنه
              يشجّعك على الاستكشاف.
            </p>
            <p>
              عند إنهاء المرحلة تحصل على تقييم من ١ إلى ٣ نجوم حسب أدائك مقارنةً بالحل الأمثل
              <em> مع احتساب النجوم التي جمعتها</em>:
            </p>
            <ul className="list-disc pr-5 space-y-1">
              <li>٣ نجوم: ضمن عدد الخطوات المستهدف</li>
              <li>٢ نجوم: بخطوات إضافية قليلة</li>
              <li>١ نجمة: أكملت المرحلة بنجاح</li>
            </ul>
            <p className="text-[0.85rem] text-ink-mute">
              مثال: إذا كان أقصر طريق للجزرة ٢٠ خطوة، وجمع نجمة يزيد الهدف إلى ٢٦، فجمع
              النجمة بـ ٢٦ خطوة ما زال يستحق ٣ نجوم.
            </p>
          </Section>

          <Section title="عناصر المتاهة">
            <div className="flex flex-col gap-2.5">
              <MechanicCard icon={<Star size={22} className="fill-[#e6a817] text-[#e6a817]" />} title="النجوم">
                اجمعها من المسارات الجانبية. لا تحتاجها لإنهاء المرحلة ما لم تُذكر خلاف ذلك.
                <MiniGrid label="نجمة" accent="bg-amber-300" />
              </MechanicCard>

              <MechanicCard icon={<KeyRound size={22} className="text-amber-600" />} title="المفاتيح والأبواب">
                ابحث عن المفتاح ثم مرّ من الباب المطابق. المفتاح يُستهلك عند فتح الباب.
                <div className="mt-2 flex gap-2" dir="ltr">
                  <KeyRound size={18} className="text-amber-600" />
                  <DoorClosed size={18} className="text-amber-600" />
                </div>
              </MechanicCard>

              <MechanicCard icon={<CircleDot size={22} className="text-violet-500" />} title="البوابات السحرية">
                ادخل بوابة لتنتقل فوراً إلى البوابة المقترنة بها. خطّط لمسارك عبر المناطق البعيدة.
              </MechanicCard>

              <MechanicCard icon={<Bug size={22} className="text-coral" />} title="العوائق المتحركة">
                راقب حركتها واختر اللحظة المناسبة للمرور. الاصطدام يمنع التقدم دون عقوبة قاسية —
                استخدم زر الانتظار للتوقيت.
              </MechanicCard>

              <MechanicCard icon={<span className="text-lg font-bold text-[#a67c52]">▚</span>} title="بلاط هش">
                يختفي بعد مرور الأرنب عليه. لا تعد إليه لاحقاً — خطّط لمسار لا يحتاج الرجوع.
                <MiniGrid label="هش" accent="bg-[#e8c8a0]" />
              </MechanicCard>

              <MechanicCard icon={<span className="text-lg font-bold text-sky-600">❄</span>} title="بلاط زلق">
                ينزلق الأرنب في نفس الاتجاه حتى يصل لبلاط عادي أو عقبة. استخدمه لاختصار الطريق بحذر.
                <MiniGrid label="زلق" accent="bg-sky-200" />
              </MechanicCard>

              <MechanicCard icon={<ToggleLeft size={22} className="text-leaf" />} title="مفاتيح التبديل">
                الوقوف على بلاط التبديل يفتح أو يغلق بوابات مرتبطة به. قد تحتاج المرور أكثر من مرة.
              </MechanicCard>

              <MechanicCard
                icon={<ArrowRight size={22} className="text-sky-700" />}
                title="بلاط باتجاه واحد"
              >
                تسمح بالحركة في اتجاه السهم فقط. لا تحاول الرجوع عكس الاتجاه.
              </MechanicCard>

              <MechanicCard
                icon={<Carrot size={22} className="text-amber-400" />}
                title="الجزرة الذهبية"
              >
                مكافأة مخفية في مسارات صعبة. اجمعها لفتح مراحل المكافأة والإنجازات الخاصة.
              </MechanicCard>

              <MechanicCard icon={<Lightbulb size={22} className="text-sky-600" />} title="التلميحات">
                إذا علقت، اطلب تلميحاً ليُبرز حتى ثلاث خلايا من المسار المقترح. التلميحات لا
                تخفّض تقييمك.
              </MechanicCard>
            </div>
          </Section>

          <Section title="نصائح">
            <ul className="list-disc pr-5 space-y-1">
              <li>التراجع والإعادة يعيدان حالة اللعبة كاملة (مفاتيح، أبواب، عوائق…).</li>
              <li>كل مرحلة قابلة للحل — إن بدا الطريق مسدوداً، جرّب مساراً آخر أو تلميحاً.</li>
              <li>يمكنك كتم المؤثرات الصوتية من زر الصوت دون التأثير على اللعب.</li>
            </ul>
          </Section>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to="/maze/levels"
            className="rounded-2xl bg-linear-to-b from-accent-hot to-accent px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-accent-deep)] transition hover:brightness-105 active:translate-y-[3px]"
          >
            ابدأ اللعب
          </Link>
          <Link
            to="/maze"
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition active:translate-y-[3px]"
          >
            رجوع للقائمة
          </Link>
        </div>
      </div>
    </section>
  );
}
