import { BackLink, HomeLink } from '@/components/BackLink';
import { Card } from '@/components/ui/card';

const STEPS = [
  {
    title: 'اختار زجاجة',
    body: 'دوس على زجاجة فيها لون. الزجاجة هترتفع شوية.',
  },
  {
    title: 'صُبّ في زجاجة تانية',
    body: 'دوس على زجاجة فاضية أو لونها من فوق زي اللي بتصبّه. اللون اللي من فوق بس هو اللي بيتصبّ.',
  },
  {
    title: 'خلّي كل لون لوحده',
    body: 'الزجاجة تخلص لما تتمدّ بلون واحد بس. استخدم الفاضية شوية عشان ترتّب.',
  },
  {
    title: 'تلميح ورجوع',
    body: 'لو وقفت، اطلب تلميح أو رجّع آخر حركة. تقدر كمان تزود زجاجة فاضية.',
  },
];

export function WaterSortHowToPlay() {
  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-5 pb-7 pt-7">
        <h1 className="mb-2 text-center font-display text-[1.5rem] font-extrabold text-ink">
          إزاي تلعب
        </h1>
        <p className="mb-5 text-center text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
          صُبّ الألوان لحد ما كل لون يبقى لوحده.
        </p>

        <ol className="flex flex-col gap-3">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="flex gap-3 rounded-2xl border border-cyan-200/60 bg-cyan-50/50 px-3.5 py-3 text-start"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500 font-display text-[1.05rem] font-extrabold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-display text-[1.05rem] font-extrabold text-ink">{s.title}</p>
                <p className="mt-0.5 text-[0.9rem] font-semibold leading-relaxed text-ink-soft">
                  {s.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-col gap-2.5">
          <BackLink to="/watersort" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}
