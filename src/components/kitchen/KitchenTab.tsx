import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Milk, Recycle, Scale, Trash2, Timer, Pause, Play, RotateCcw, Check, X, Sparkles, Refrigerator,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { RevealOnScroll } from '@/components/ui/Motion';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { spring, springSoft } from '@/lib/motion';

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function ExpiryCard({ item, index }: { item: { id: string; name: string; kind: string; expires_at: string; total_shelf_hours: number }; index: number }) {
  const { removeKitchenItem } = useApp();
  const now = useNow();
  const remaining = new Date(item.expires_at).getTime() - now;
  const pct = Math.max(0, Math.min(100, (remaining / (item.total_shelf_hours * 3600_000)) * 100));
  const hours = Math.max(0, remaining / 3600_000);
  const expired = remaining <= 0;

  const tone = expired ? 'terracotta' : pct < 30 ? 'caramel' : 'sage';
  const label = expired
    ? 'Expired — discard'
    : hours < 1
      ? `${Math.max(0, Math.round(remaining / 60000))} min left`
      : `${Math.floor(hours)}h ${Math.round((hours % 1) * 60)}m left`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.25 } }}
      transition={{ ...spring, delay: index * 0.04 }}
      className={`rounded-2xl border p-3.5 ${expired ? 'border-terracotta/50 bg-terracotta/5' : 'border-espresso/10 bg-white/85'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-espresso truncate">{item.name}</p>
          <p className={`text-[11px] font-bold mt-0.5 ${expired ? 'text-terracotta' : pct < 30 ? 'text-caramel-dark' : 'text-sage-dark'}`}>
            {label} · {item.kind === 'leftover' ? 'Leftover' : 'Grocery'}
          </p>
        </div>
        <button
          onClick={() => removeKitchenItem(item.id)}
          className="w-8 h-8 rounded-full bg-espresso/5 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
        >
          <Trash2 className="w-3.5 h-3.5 text-espresso/50" />
        </button>
      </div>
      <div className="mt-2.5">
        <ProgressBar value={pct} tone={tone as 'sage' | 'caramel' | 'terracotta'} />
      </div>
    </motion.div>
  );
}

function FormulaTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else if (ref.current) {
      clearInterval(ref.current);
    }
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const pct = Math.min(100, (seconds / (15 * 60)) * 100);

  return (
    <div className="rounded-2xl border border-espresso/10 bg-white/85 p-4">
      <p className="text-sm font-semibold text-espresso flex items-center gap-2">
        <Timer className="w-4 h-4 text-terracotta" /> Formula / Milk Timer
      </p>
      <p className="text-[11px] text-espresso/55 mt-0.5">Discard prepared formula after 15 min of feeding.</p>
      <div className="flex items-center gap-4 mt-3">
        <motion.span
          key={seconds}
          initial={{ scale: running ? 1.04 : 1 }}
          animate={{ scale: 1 }}
          className="font-display text-3xl font-bold text-espresso tabular-nums"
        >
          {mm}:{ss}
        </motion.span>
        <div className="flex-1">
          <ProgressBar value={pct} tone={pct >= 100 ? 'terracotta' : 'sage'} />
          {pct >= 100 && <p className="text-[11px] font-bold text-terracotta mt-1.5">Time's up — discard remainder</p>}
        </div>
      </div>
      <div className="flex gap-2 mt-3">
        <motion.button
          whileTap={{ scale: 0.93 }}
          transition={spring}
          onClick={() => setRunning((r) => !r)}
          className="flex-1 rounded-xl bg-terracotta text-cream text-xs font-bold py-2.5 flex items-center justify-center gap-1.5"
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Pause' : seconds ? 'Resume' : 'Start feed'}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.93 }}
          transition={spring}
          onClick={() => { setRunning(false); setSeconds(0); }}
          className="rounded-xl border border-espresso/15 px-4 text-xs font-semibold text-espresso/70 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </motion.button>
      </div>
    </div>
  );
}

const PLASTIC_DB: Record<string, { name: string; verdict: 'safe' | 'caution' | 'avoid'; text: string }> = {
  '1': { name: 'PET', verdict: 'safe', text: 'Single-use bottles. Food-safe once; never refill, never heat. Recycle after use.' },
  '2': { name: 'HDPE', verdict: 'safe', text: 'Milk jugs, detergent. Stable and low-leach. Safe for cold storage.' },
  '5': { name: 'Polypropylene (PP)', verdict: 'safe', text: 'Microwave-safe tubs and baby bottles. The safest plastic for reheating.' },
  '7': { name: 'Polycarbonate / Other', verdict: 'avoid', text: 'May contain BPA. Never microwave, never for infant milk or hot/oily food.' },
  '3': { name: 'PVC', verdict: 'avoid', text: 'Contains plasticizers that can migrate into food. Avoid food contact, especially fatty foods.' },
  '6': { name: 'Polystyrene (PS)', verdict: 'caution', text: 'Styrofoam cups/takeout. Can leach styrene when heated — keep away from hot food.' },
};

function PlasticCheck() {
  const [code, setCode] = useState<string | null>(null);
  const entries = Object.entries(PLASTIC_DB);
  return (
    <div className="rounded-2xl border border-espresso/10 bg-white/85 p-4">
      <p className="text-sm font-semibold text-espresso flex items-center gap-2">
        <Recycle className="w-4 h-4 text-terracotta" /> Plastic # Check
      </p>
      <p className="text-[11px] text-espresso/55 mt-0.5">Tap the number inside the recycling triangle.</p>
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
        {entries.map(([num]) => (
          <motion.button
            key={num}
            whileTap={{ scale: 0.9 }}
            transition={spring}
            onClick={() => setCode(num)}
            className={`shrink-0 w-10 h-10 rounded-xl text-sm font-bold border transition-colors ${
              code === num ? 'bg-terracotta text-cream border-terracotta' : 'bg-cream border-espresso/15 text-espresso/70'
            }`}
          >
            {num}
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {code && (
          <motion.div
            key={code}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={springSoft}
            className={`mt-3 rounded-xl border p-3 ${
              PLASTIC_DB[code].verdict === 'safe'
                ? 'border-sage/40 bg-sage-light/50'
                : PLASTIC_DB[code].verdict === 'caution'
                  ? 'border-caramel/60 bg-caramel-light/60'
                  : 'border-terracotta/40 bg-terracotta/10'
            }`}
          >
            <p className="text-xs font-bold text-espresso">#{code} {PLASTIC_DB[code].name}</p>
            <p className="text-[11px] text-espresso/75 mt-1 leading-relaxed">{PLASTIC_DB[code].text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MYTHS = [
  { myth: 'Rice doubles in quantity if you reheat it twice.', fact: 'Wrong. Reheated rice is a bacillus cereus risk — cool within 1 hour, reheat once only.', source: 'FSSAI guidance' },
  { myth: "Honey in warm water is safe for infants.", fact: 'No — honey can carry clostridium botulinum spores. Never before 12 months.', source: 'WHO infant feeding' },
  { myth: 'If it smells fine, it is fine.', fact: 'Listeria and salmonella don\'t change smell. Respect expiry dates, not your nose.', source: 'Food safety review' },
  { myth: 'Organic means pesticide-free.', fact: 'Organic means certified inputs, not zero residue — but residue is far lower and regulated.', source: 'NPOP standards' },
];

function MythFact() {
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const m = MYTHS[i];
  return (
    <div className="rounded-2xl border border-espresso/10 bg-white/85 p-4">
      <p className="text-sm font-semibold text-espresso flex items-center gap-2">
        <Scale className="w-4 h-4 text-terracotta" /> Myth vs. Fact
      </p>
      <AnimatePresence mode="wait">
        <motion.div
          key={i + String(revealed)}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={springSoft}
          className="mt-3"
        >
          <p className="text-sm font-medium text-espresso leading-relaxed">"{m.myth}"</p>
          {!revealed ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              transition={spring}
              onClick={() => setRevealed(true)}
              className="mt-3 rounded-xl bg-espresso text-cream text-xs font-bold px-5 py-2.5"
            >
              Reveal the fact
            </motion.button>
          ) : (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 rounded-xl border border-sage/40 bg-sage-light/40 p-3">
              <p className="flex items-start gap-2 text-xs font-semibold text-sage-dark leading-relaxed">
                <Check className="w-4 h-4 shrink-0 mt-0.5" /> {m.fact}
                <X className="hidden" />
              </p>
              <p className="text-[10px] text-espresso/50 mt-1.5">Source: {m.source}</p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      <button
        onClick={() => { setRevealed(false); setI((p) => (p + 1) % MYTHS.length); }}
        className="mt-3 text-[11px] font-bold text-terracotta"
      >
        Next myth →
      </button>
    </div>
  );
}

export function KitchenTab() {
  const { kitchenItems } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  const soonest = kitchenItems[0];
  const freshCount = useMemo(
    () => kitchenItems.filter((k) => new Date(k.expires_at).getTime() > Date.now()).length,
    [kitchenItems],
  );

  return (
    <div ref={ref} className="px-4 pb-32">
      <motion.div style={{ y: heroY }} className="rounded-3xl bg-espresso text-cream p-5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-cream/15 rounded-full px-3 py-1">
          <Refrigerator className="w-3.5 h-3.5" /> Live freshness
        </span>
        <h1 className="font-display text-2xl font-semibold mt-3">
          {freshCount} item{freshCount !== 1 ? 's' : ''} still fresh
        </h1>
        <p className="text-sm text-cream/75 mt-1">
          {soonest ? `Next up: ${soonest.name} — check countdown below.` : 'Add items from a Smart Scan to start tracking.'}
        </p>
      </motion.div>

      <RevealOnScroll>
        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-espresso mb-3">Expiring soonest first</h2>
          <div className="space-y-2.5">
            <AnimatePresence mode="popLayout">
              {kitchenItems.map((item, i) => (
                <ExpiryCard key={item.id} item={item} index={i} />
              ))}
            </AnimatePresence>
            {kitchenItems.length === 0 && (
              <p className="text-sm text-espresso/50 py-4 text-center">Kitchen is empty. Save a scan result to track it here.</p>
            )}
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="mt-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-espresso">Kitchen tools</h2>
          <FormulaTimer />
          <PlasticCheck />
          <MythFact />
        </section>
      </RevealOnScroll>
    </div>
  );
}
