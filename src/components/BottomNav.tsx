import { motion } from 'framer-motion';
import { ScanLine, CookingPot, Store, HeartPulse } from 'lucide-react';
import { spring } from '@/lib/motion';

export type TabId = 'scan' | 'kitchen' | 'eat' | 'health';

export const TABS: { id: TabId; label: string; icon: typeof ScanLine }[] = [
  { id: 'scan', label: 'Scan & Order', icon: ScanLine },
  { id: 'kitchen', label: 'Kitchen', icon: CookingPot },
  { id: 'eat', label: 'Eat & Buy', icon: Store },
  { id: 'health', label: 'Health & Family', icon: HeartPulse },
];

export function BottomNav({
  active,
  onChange,
  badge,
}: {
  active: TabId;
  onChange: (t: TabId) => void;
  badge?: number;
}) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-cream-soft/90 backdrop-blur-xl border-t border-espresso/10">
      <div className="mx-auto max-w-md grid grid-cols-4 px-2 pb-5 pt-2">
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className="relative flex flex-col items-center gap-1 py-1.5 rounded-2xl"
            >
              {isActive && (
                <motion.span
                  layoutId="nav-pill"
                  transition={spring}
                  className="absolute inset-0 rounded-2xl bg-terracotta/10"
                />
              )}
              <span className="relative">
                <motion.span
                  animate={{ scale: isActive ? 1.08 : 1, y: isActive ? -1 : 0 }}
                  transition={spring}
                  className={`block ${isActive ? 'text-terracotta' : 'text-espresso/45'}`}
                >
                  <Icon className="w-5.5 h-5.5 w-[22px] h-[22px]" strokeWidth={isActive ? 2.4 : 2} />
                </motion.span>
                {tab.id === 'health' && badge ? (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-terracotta text-[10px] font-bold text-white flex items-center justify-center">
                    {badge}
                  </span>
                ) : null}
              </span>
              <span
                className={`relative text-[10px] font-medium leading-tight text-center ${
                  isActive ? 'text-terracotta-dark' : 'text-espresso/45'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
