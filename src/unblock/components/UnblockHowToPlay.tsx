import { ArrowRight, Lightbulb, Puzzle, Redo2, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

function Card({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-sand-edge/50 bg-white/70 px-3.5 py-3 text-start">
      <div className="mb-1.5 flex items-center gap-2 font-display text-[1.05rem] font-extrabold text-ink">
        {icon}
        {title}
      </div>
      <p className="text-[0.9rem] font-semibold leading-relaxed text-ink-soft">{children}</p>
    </div>
  );
}

export function UnblockHowToPlay() {
  return (
    <section className="flex animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <div className="rounded-[var(--radius-panel)] border border-white/70 bg-panel/90 p-5 shadow-[var(--shadow-panel)] backdrop-blur-md">
        <h1 className="text-center font-display text-[clamp(1.55rem,5.5vw,2.05rem)] font-extrabold text-ink">
          كيف تلعب حرّرها
        </h1>
        <p className="mt-2 text-center text-[0.95rem] font-semibold text-ink-soft">
          لعبة ألغاز للمفكرين الصغار — حرّك المكعبات وافتح الطريق!
        </p>

        <div className="mt-5 flex flex-col gap-3">
          <Card icon={<Puzzle size={20} className="text-accent" />} title="الهدف">
            المكعب الأحمر ★ يجب أن يخرج من الفتحة على يمين اللوحة. حرّك المكعبات الأخرى لتفتح له
            طريقاً.
          </Card>
          <Card icon={<ArrowRight size={20} className="text-leaf" />} title="الحركة">
            اسحب أي مكعب على محوره فقط: الأفقي يمين/يسار، والعمودي أعلى/أسفل. لا يمكن للمكعبات أن
            تتداخل أو تخرج من اللوحة.
          </Card>
          <Card icon={<Redo2 size={20} className="text-sky-700" />} title="حركة واحدة">
            سحب المكعب أي عدد من الخانات دفعة واحدة يُحسب حركة واحدة. حاول إنهاء المرحلة بأقل حركات.
          </Card>
          <Card icon={<Star size={20} className="text-amber-600" />} title="النجوم">
            ٣ نجوم إذا أنهيت بعدد الحركات المثالي أو أقل، نجمتان إذا اقتربت، ونجمة واحدة عند الإكمال
            بأي عدد.
          </Card>
          <Card icon={<Lightbulb size={20} className="text-sky-600" />} title="التلميح">
            إذا علقت، اطلب تلميحاً — يضيء مكعباً مقترحاً واتجاه حركته. لديك ٣ تلميحات مجانية لكل
            مرحلة.
          </Card>
        </div>

        <ul className="mt-4 list-disc space-y-1 pr-5 text-[0.9rem] font-semibold text-ink-soft">
          <li>التراجع والإعادة لا يمسّان تقدمك المحفوظ.</li>
          <li>كل الألغاز قابلة للحل — جرّب مسارات مختلفة!</li>
          <li>التحديات اليومية والمؤقتة اختيارية وممتعة.</li>
        </ul>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to="/unblock/levels"
            className="rounded-2xl bg-linear-to-b from-accent-hot to-accent px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-white shadow-[0_4px_0_var(--color-accent-deep)] transition active:translate-y-[3px]"
          >
            ابدأ اللعب
          </Link>
          <Link
            to="/unblock"
            className="rounded-2xl border border-[rgb(120_150_120/0.25)] bg-white/72 px-[18px] py-[15px] text-center font-display text-[1.12rem] font-bold text-ink shadow-[0_3px_0_rgb(80_110_80/0.12)] transition active:translate-y-[3px]"
          >
            رجوع للقائمة
          </Link>
        </div>
      </div>
    </section>
  );
}
