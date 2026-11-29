const HUB_TITLE = 'ألعاب المغامرة';
const HUB_DESCRIPTION =
  'ألعاب مغامرة عربية للأطفال: متاهة الأرنب، حرّرها، سيّد الأنماط، المحقق الصغير، فرز الألوان، ودفع الصناديق. مراحل متدرجة، نجوم، وتحدّ يومي.';

const GAMES = {
  maze: {
    title: 'مغامرة الأرنب في المتاهة',
    description: 'ساعد الأرنب يصل للجزرة عبر متاهات مليئة بالنجوم والمفاتيح والعوائق.',
  },
  unblock: {
    title: 'حرّرها',
    description: 'حرّك المكعبات وافتح الطريق للمكعب الأحمر في ألغاز انزلاقية.',
  },
  patterns: {
    title: 'سيّد الأنماط',
    description: 'اكتشف القاعدة المخفية وأكمل تسلسل الأشكال والألوان والأرقام.',
  },
  detective: {
    title: 'المحقق الصغير',
    description: 'اجمع الأدلة واسمع المتهمين واكتشف من فعلها.',
  },
  watersort: {
    title: 'فرز الألوان',
    description: 'صبّ السوائل الملوّنة حتى يصبح كل لون في زجاجة وحده.',
  },
  boxpusher: {
    title: 'دفع الصناديق',
    description: 'ادفع الصناديق على الأهداف في ألغاز مستودع للأطفال مع آليات متقدمة.',
  },
} as const;

type GameKey = keyof typeof GAMES;

function gameFromPath(pathname: string): GameKey | null {
  if (pathname.startsWith('/maze')) return 'maze';
  if (pathname.startsWith('/unblock')) return 'unblock';
  if (pathname.startsWith('/patterns')) return 'patterns';
  if (pathname.startsWith('/detective')) return 'detective';
  if (pathname.startsWith('/watersort')) return 'watersort';
  if (pathname.startsWith('/boxpusher')) return 'boxpusher';
  return null;
}

function suffixForPath(pathname: string): string | null {
  if (pathname.includes('/daily')) return 'التحدّي اليومي';
  if (pathname.includes('/challenge')) return 'تحدٍّ';
  if (pathname.includes('/play/')) return 'مرحلة';
  if (pathname.includes('/levels')) return 'المراحل';
  if (pathname.includes('/how-to-play')) return 'كيف تلعب';
  if (pathname.includes('/achievements')) return 'الإنجازات';
  return null;
}

export function seoForPath(pathname: string): { title: string; description: string } {
  if (pathname === '/' || pathname === '') {
    return { title: HUB_TITLE, description: HUB_DESCRIPTION };
  }

  const game = gameFromPath(pathname);
  if (!game) {
    return { title: HUB_TITLE, description: HUB_DESCRIPTION };
  }

  const { title: gameTitle, description } = GAMES[game];
  const suffix = suffixForPath(pathname);
  const title = suffix ? `${gameTitle} — ${suffix}` : gameTitle;
  return { title, description };
}

export function applySeo(pathname: string): void {
  const { title, description } = seoForPath(pathname);
  document.title = title;

  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', description);
}
