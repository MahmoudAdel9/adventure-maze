import { Star } from 'lucide-react';

interface Props {
  count: number;
  max?: number;
  size?: number;
  className?: string;
}

export function StarsRow({ count, max = 3, size = 16, className = '' }: Props) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${count} من ${max} نجوم`}>
      {Array.from({ length: max }, (_, i) => {
        const filled = i < count;
        return (
          <Star
            key={i}
            size={size}
            strokeWidth={2}
            className={filled ? 'fill-[#e6a817] text-[#e6a817]' : 'fill-transparent text-[#c5b48a]'}
            aria-hidden
          />
        );
      })}
    </span>
  );
}
