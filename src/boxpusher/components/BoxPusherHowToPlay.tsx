import {
  ArrowRight,
  Snowflake,
  KeyRound,
  Package,
  Sparkles,
  ToggleLeft,
} from 'lucide-react';
import { Link } from 'react-router';
import { BackLink, HomeLink } from '@/components/BackLink';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const TIPS = [
  {
    icon: Package,
    title: 'زُق الصندوق',
    desc: 'امشي ناحية الصندوق لو المساحة وراه فاضية — متقدرش تسحبه وراك.',
  },
  {
    icon: Sparkles,
    title: 'الدواير الخضرا',
    desc: 'حط كل صندوق على دائرة الهدف عشان تخلّص المرحلة.',
  },
  {
    icon: KeyRound,
    title: 'مفاتيح وأبواب',
    desc: 'خد المفتاح وبعدين افتح الباب اللي بنفس اللون.',
  },
  {
    icon: ToggleLeft,
    title: 'الزرار',
    desc: 'اقف على الزرار عشان الباب يتفتح أو يقفل.',
  },
  {
    icon: Snowflake,
    title: 'الجليد',
    desc: 'على الجليد هتتزحلق لحد ما توقف عند حاجة.',
  },
  {
    icon: ArrowRight,
    title: 'أسهم الاتجاه',
    desc: 'تمشي مع السهم بس — متقدرش ترجع عكسه.',
  },
];

export function BoxPusherHowToPlay() {
  return (
    <section className="flex w-full animate-[fadeIn_0.45s_ease-out] flex-col gap-3">
      <Card className="px-4 pb-6 pt-6">
        <h1 className="mb-1 text-center font-display text-[1.45rem] font-extrabold text-ink">
          إزاي تلعب
        </h1>
        <p className="mb-4 text-center text-[0.9rem] font-semibold text-ink-soft">
          حرّك العامل وزُق الصناديق على الأهداف
        </p>

        <div className="flex flex-col gap-2.5">
          {TIPS.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="flex items-start gap-3 rounded-2xl border-2 border-violet-200/70 bg-linear-to-b from-[#faf5ff] to-[#f5f3ff] px-3.5 py-3"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <Icon size={22} strokeWidth={2.25} />
                </span>
                <div className="min-w-0 flex-1 text-start">
                  <p className="font-display text-[1.05rem] font-extrabold text-ink">{t.title}</p>
                  <p className="text-[0.85rem] font-semibold text-ink-soft">{t.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[0.85rem] font-semibold text-ink-soft">
          الأسهم أو WASD للحركة · ز رجوع · ر إعادة · ح تلميح
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Button asChild className="w-full">
            <Link to="/boxpusher/levels">يلا نلعب</Link>
          </Button>
          <BackLink to="/boxpusher" />
          <HomeLink />
        </div>
      </Card>
    </section>
  );
}
