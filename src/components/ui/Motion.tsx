import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { springSoft } from '@/lib/motion';

export function Accordion({
  title,
  icon: Icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-espresso/10 bg-cream-soft overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left"
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-espresso">
          <Icon className="w-4 h-4 text-terracotta" />
          {title}
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={springSoft}>
          <ChevronDown className="w-4 h-4 text-espresso/50" />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={springSoft}
        className="overflow-hidden"
      >
        <div className="px-4 pb-4 text-sm text-espresso/75 leading-relaxed">{children}</div>
      </motion.div>
    </div>
  );
}

export function RevealOnScroll({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, delay }}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [0, -40]), { stiffness: 120, damping: 24 });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [1, 1.06]), { stiffness: 120, damping: 24 });
  return (
    <div ref={ref} className="overflow-hidden">
      <motion.div style={{ y, scale }}>{children}</motion.div>
    </div>
  );
}
