import { type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, AlertTriangle, Ban } from 'lucide-react';
import type { Verdict } from '@/lib/types';

const config = {
  safe: {
    label: 'Safe',
    icon: ShieldCheck,
    chip: 'bg-sage-light text-sage-dark border-sage/40',
    iconColor: 'text-sage',
  },
  caution: {
    label: 'Caution',
    icon: AlertTriangle,
    chip: 'bg-caramel-light text-caramel-dark border-caramel/50',
    iconColor: 'text-caramel-dark',
  },
  avoid: {
    label: 'Avoid',
    icon: Ban,
    chip: 'bg-terracotta/10 text-terracotta-dark border-terracotta/40',
    iconColor: 'text-terracotta',
  },
} as const;

export function VerdictBadge({ verdict, reason }: { verdict: Verdict; reason?: string }) {
  const c = config[verdict];
  const Icon = c.icon;
  return (
    <div className="inline-flex flex-col gap-1.5">
      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${c.chip}`}>
        <Icon className={`w-3.5 h-3.5 ${c.iconColor}`} strokeWidth={2.4} />
        {c.label}
      </span>
      {reason && <p className="text-xs text-espresso/70 leading-snug">{reason}</p>}
    </div>
  );
}

export function VerdictChip({ verdict, size = 'sm' }: { verdict: Verdict; size?: 'sm' | 'xs' }) {
  const c = config[verdict];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-semibold ${c.chip} ${size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'}`}>
      <Icon className={size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'} strokeWidth={2.4} />
      {c.label}
    </span>
  );
}

export function AnimatedPresence({ children }: { children: ReactNode }) {
  return <AnimatePresence>{children}</AnimatePresence>;
}
