import { BackLink, HomeLink } from '@/components/BackLink';
import { Card } from '@/components/ui/card';

const STEPS = [
  {
    title: 'اختر زجاجة',
    body: 'اضغط على زجاجة فيها سائل لاختيارها. الزجاجة المختارة ترتفع قليلاً.',
  },
  {
    title: 'صبّ في زجاجة أخرى',
    body: 'اضغط على زجاجة فارغة أو زجاجة لونها العلوي مطابق. يُصبّ اللون العلوي المتصل فقط.',
  },
  {
    title: 'املأ كل لون وحده',
    body: 'الزجاجة تكتمل عندما تمتلئ بلون واحد فقط. استخدم الزجاجات الفارغة كمكان مؤقت.',
  },
  {
    title: 'تلميح وتراجع',
    body: 'إن علقت، اطلب تلميحاً أو تراجع عن آخر حركة. يمكنك أيضاً إضافة زجاجة فارغة إضافية.',
  },
];

export function WaterSortHowToPlay() {
  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-5 pb-7 pt-7">
        <h1 className="mb-2 text-center font-display text-[1.5rem] font-extrabold text-ink">
          كيف تلعب
        </h1>
        <p className="mb-5 text-center text-[0.95rem] font-semibold leading-relaxed text-ink-soft">
          رتّب السوائل الملوّنة حتى يصبح كل لون في زجاجة خاصة به.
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
