import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { UserRound, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { springSoft } from '@/lib/motion';
import { ProfileSwitcherSheet } from '@/components/ProfileSwitcherSheet';
import type { TabId } from '@/components/BottomNav';

const titles: Record<TabId, { title: string; sub: string }> = {
  scan: { title: 'Scan & Order', sub: 'Safe food, verified in seconds' },
  kitchen: { title: 'My Kitchen', sub: 'Track freshness before it turns' },
  eat: { title: 'Eat & Buy', sub: 'Verified organic, rated kitchens' },
  health: { title: 'Health & Family', sub: 'Care tuned to every profile' },
};

export function TopBar({ tab }: { tab: TabId }) {
  const { activeProfile } = useApp();
  const [openSwitcher, setOpenSwitcher] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const barScale = useTransform(scrollYProgress, [0, 0.08], [1, 0.94]);
  const [condensed, setCondensed] = useState(false);

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const t = titles[tab];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 px-4 pt-3 pb-2 bg-cream/85 backdrop-blur-xl">
        <motion.div
          style={{ scale: barScale }}
          className="mx-auto max-w-md rounded-2xl border border-espresso/10 bg-white/85 shadow-card overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 gap-3">
            <div className="flex items-center gap-2 min-w-0 py-2">
              <span
                className={`w-8 h-8 rounded-xl bg-terracotta flex items-center justify-center shrink-0 transition-transform duration-300 ${condensed ? 'scale-90' : ''}`}
              >
                <ShieldCheck className="w-4.5 h-4.5 w-[18px] h-[18px] text-cream" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <motion.p
                  animate={{ fontSize: condensed ? 14 : 16 }}
                  transition={springSoft}
                  className="font-display font-semibold text-espresso leading-tight truncate"
                >
                  {t.title}
                </motion.p>
                <motion.p
                  animate={{ height: condensed ? 0 : 16, opacity: condensed ? 0 : 1 }}
                  transition={springSoft}
                  className="text-[11px] text-espresso/55 overflow-hidden leading-tight"
                >
                  {t.sub}
                </motion.p>
              </div>
            </div>
            <button
              onClick={() => setOpenSwitcher(true)}
              className="flex items-center gap-2 rounded-full border border-espresso/15 bg-cream px-3 py-1.5 text-xs font-semibold text-espresso shrink-0 active:scale-95 transition-transform"
            >
              <UserRound className="w-3.5 h-3.5 text-terracotta" />
              <span className="max-w-[110px] truncate">{activeProfile ? activeProfile.name : 'Profile'}</span>
            </button>
          </div>
        </motion.div>
      </header>
      <ProfileSwitcherSheet open={openSwitcher} onClose={() => setOpenSwitcher(false)} />
    </>
  );
}
