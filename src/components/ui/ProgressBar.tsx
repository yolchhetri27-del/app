import { motion } from 'framer-motion';
import { spring } from '@/lib/motion';

export function ProgressBar({ value, tone = 'sage' }: { value: number; tone?: 'sage' | 'caramel' | 'terracotta' }) {
  const colors = {
    sage: 'bg-sage',
    caramel: 'bg-caramel-dark',
    terracotta: 'bg-terracotta',
  };
  return (
    <div className="h-2 w-full rounded-full bg-espresso/10 overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${colors[tone]}`}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={spring}
      />
    </div>
  );
}
