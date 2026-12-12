import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ScanLine, CookingPot, Store, HeartPulse, ArrowRight, Baby } from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import { BottomNav, TABS, type TabId } from '@/components/BottomNav';
import { TopBar } from '@/components/TopBar';
import { ScanOrderTab } from '@/components/scan/ScanOrderTab';
import { KitchenTab } from '@/components/kitchen/KitchenTab';
import { EatBuyTab } from '@/components/eat/EatBuyTab';
import { HealthTab } from '@/components/health/HealthTab';
import { spring, springSoft } from '@/lib/motion';

function Onboarding({ onDone }: { onDone: () => void }) {
  const { profiles, setActiveProfile } = useApp();
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -40, transition: { duration: 0.35 } }}
      className="min-h-screen bg-cream flex flex-col justify-center px-6 py-10"
    >
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...spring, delay: 0.1 }}
        className="w-16 h-16 rounded-3xl bg-terracotta flex items-center justify-center shadow-float"
      >
        <ShieldCheck className="w-8 h-8 text-cream" strokeWidth={2.2} />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springSoft, delay: 0.2 }}
        className="font-display text-3xl font-semibold text-espresso mt-5 leading-tight"
      >
        Who are we keeping safe today?
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springSoft, delay: 0.3 }}
        className="text-sm text-espresso/60 mt-2 leading-relaxed"
      >
        Pick a starting profile. Every verdict, warning and block in the app re-tunes to it — and you can switch anytime.
      </motion.p>

      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.35 } } }}
        className="grid grid-cols-2 gap-2.5 mt-6"
      >
        {profiles.map((p) => (
          <motion.button
            key={p.id}
            variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: springSoft } }}
            whileTap={{ scale: 0.95 }}
            transition={spring}
            onClick={() => {
              setPicked(p.id);
              setActiveProfile(p.id);
            }}
            className={`rounded-2xl border p-3.5 text-left transition-colors ${
              picked === p.id ? 'border-terracotta bg-terracotta/5' : 'border-espresso/10 bg-white/85'
            }`}
          >
            <Baby className={`w-4.5 h-4.5 w-[18px] h-[18px] ${p.kind === 'pregnancy' ? 'text-terracotta' : 'text-sage'}`} />
            <p className="text-xs font-bold text-espresso mt-1.5 leading-tight">{p.name}</p>
          </motion.button>
        ))}
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...springSoft, delay: 0.6 }}
        whileTap={{ scale: 0.96 }}
        onClick={onDone}
        disabled={!picked}
        className={`mt-8 w-full rounded-2xl py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
          picked ? 'bg-terracotta text-cream' : 'bg-espresso/10 text-espresso/40'
        }`}
      >
        Enter with {profiles.find((p) => p.id === picked)?.name ?? 'a profile'} <ArrowRight className="w-4 h-4" />
      </motion.button>
    </motion.div>
  );
}

function Shell() {
  const { loading, profiles, cart } = useApp();
  const [onboarded, setOnboarded] = useState(false);
  const [tab, setTab] = useState<TabId>('scan');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  if (loading || !profiles.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
          <ShieldCheck className="w-8 h-8 text-terracotta" />
        </motion.div>
      </div>
    );
  }

  if (!onboarded) return <Onboarding onDone={() => setOnboarded(true)} />;

  return (
    <div className="min-h-screen bg-cream">
      <TopBar tab={tab} />
      <main className="pt-[76px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.99 }}
            transition={springSoft}
          >
            {tab === 'scan' && <ScanOrderTab />}
            {tab === 'kitchen' && <KitchenTab />}
            {tab === 'eat' && <EatBuyTab />}
            {tab === 'health' && <HealthTab />}
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav active={tab} onChange={setTab} badge={cart.length || undefined} />
      {/* preload tab icons for instant paint */}
      <span className="hidden">{TABS.map((t) => t.id).join()}</span>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
