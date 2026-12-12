import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartPulse, Filter, ShoppingBag, ShieldCheck, BadgeCheck, Award, ScanLine } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { VerdictChip } from '@/components/ui/VerdictBadge';
import { RevealOnScroll } from '@/components/ui/Motion';
import { spring, springSoft } from '@/lib/motion';
import type { Meal } from '@/lib/types';
import { findAllergenMatches, getContextSafety, getSafetyContext } from '@/lib/safety';
import { ScanFlowSheet } from '@/components/scan/ScanFlowSheet';
import { MealSheet } from '@/components/scan/MealSheet';
import { CartSheet } from '@/components/scan/CartSheet';
import { ParallaxHero } from '@/components/ui/Motion';

const FILTERS = [
  { key: 'pregnancy', label: 'Pregnancy Mode' },
  { key: 'diabetes', label: 'Diabetes' },
  { key: 'high_bp', label: 'High BP' },
  { key: 'kidney', label: 'Kidney' },
  { key: 'heart_health', label: 'Heart Health' },
  { key: 'allergies', label: 'Allergies' },
  { key: 'organic', label: '100% Organic' },
];

export function ScanOrderTab() {
  const { meals, activeProfile, cart, addToCart } = useApp();
  const [filters, setFilters] = useState<string[]>([]);
  const [scanOpen, setScanOpen] = useState(false);
  const [selected, setSelected] = useState<Meal | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const pregnancyActive = activeProfile?.kind === 'pregnancy';
  const allergyList = activeProfile?.allergies ?? [];
  const safetyContext = getSafetyContext(activeProfile?.kind, filters);

  const toggleFilter = (key: string) =>
    setFilters((prev) => (prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]));

  const filtered = useMemo(() => {
    return meals.filter((m) => {
      if (filters.includes('organic') && !m.is_organic_verified) return false;
      if (filters.includes('pregnancy') && (m.risky_for_pregnancy || m.verdict === 'avoid')) return false;
      if (filters.includes('diabetes') && !m.tags.includes('diabetes_safe')) return false;
      if (filters.includes('high_bp') && !m.tags.includes('high_bp_safe')) return false;
      if (filters.includes('kidney') && !m.tags.includes('kidney_safe')) return false;
      if (filters.includes('heart_health') && getContextSafety(m, 'heart_health').verdict === 'avoid') return false;
      if (filters.includes('allergies') && findAllergenMatches(m.allergens, allergyList).length > 0) return false;
      return true;
    });
  }, [meals, filters, allergyList]);

  const reorderable = meals.filter((m) => m.verdict !== 'avoid' && (!pregnancyActive || !m.risky_for_pregnancy)).slice(0, 5);

  const quickAdd = async (m: Meal) => {
    await addToCart(m.id);
    setAddedId(m.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const cartCount = cart.reduce((n, c) => n + c.qty, 0);

  return (
    <div className="px-4 pb-32">
      {/* Hero */}
      <ParallaxHero>
        <div className="relative rounded-3xl overflow-hidden bg-espresso text-cream p-5 pt-7">
          <img
            src="https://images.pexels.com/photos/37321079/pexels-photo-37321079.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-cream/15 rounded-full px-3 py-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Health-first delivery
            </span>
            <h1 className="font-display text-[26px] leading-tight font-semibold mt-3">
              Safe food choices,<br />made effortless.
            </h1>
            <p className="text-sm text-cream/80 mt-2 leading-relaxed">
              Every dish is screened against your family's health profiles before it reaches your table.
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              transition={spring}
              onClick={() => setScanOpen(true)}
              className="mt-4 w-full rounded-2xl bg-caramel text-espresso font-bold text-sm py-3.5 flex items-center justify-center gap-2"
            >
              <ScanLine className="w-4 h-4" /> Scan barcode, label or plastic
            </motion.button>
          </div>
        </div>
      </ParallaxHero>

      {/* Reorder carousel */}
      <RevealOnScroll>
        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-espresso flex items-center gap-2">
            <HeartPulse className="w-4.5 h-4.5 w-[18px] h-[18px] text-terracotta" /> Reorder your safe meals
          </h2>
          <p className="text-xs text-espresso/55 mt-0.5">Re-checked live for stock and allergens against your active profile.</p>
          <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-4 mt-3 pb-1 snap-x">
            {reorderable.map((m) => {
              const blocked = pregnancyActive && m.risky_for_pregnancy;
              return (
                <motion.div key={m.id} whileTap={{ scale: 0.97 }} transition={spring} className="min-w-[150px] max-w-[150px] snap-start rounded-2xl border border-espresso/10 bg-white/85 overflow-hidden">
                  <div className="relative h-24">
                    <img src={m.image_url} alt={m.name} className="w-full h-full object-cover" />
                    {blocked && <span className="absolute inset-0 bg-terracotta/45" />}
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold text-espresso leading-tight line-clamp-2">{m.name}</p>
                    <p className="text-[10px] text-espresso/50 mt-0.5">
                      {m.stock > 0 ? `${m.stock} in stock` : 'Out of stock'}
                    </p>
                    <button
                      disabled={blocked}
                      onClick={() => quickAdd(m)}
                      className={`mt-2 w-full rounded-xl py-1.5 text-[11px] font-bold transition-colors ${
                        blocked ? 'bg-terracotta/10 text-terracotta-dark' : 'bg-terracotta text-cream'
                      }`}
                    >
                      {blocked ? 'Blocked for profile' : '1-tap reorder'}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </RevealOnScroll>

      {/* Filters */}
      <RevealOnScroll>
        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-espresso flex items-center gap-2">
            <Filter className="w-4 h-4 text-terracotta" /> Health filters
            <span className="text-[10px] font-body font-semibold text-espresso/45 uppercase tracking-wide">stack · strict AND</span>
          </h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 mt-3 pb-1">
            {FILTERS.map((f) => {
              const on = filters.includes(f.key);
              return (
                <motion.button
                  key={f.key}
                  whileTap={{ scale: 0.93 }}
                  transition={spring}
                  onClick={() => toggleFilter(f.key)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold border transition-colors duration-300 ${
                    on ? 'bg-terracotta text-cream border-terracotta' : 'bg-white/85 text-espresso/70 border-espresso/15'
                  }`}
                >
                  {f.label}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {filters.length > 0 && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={springSoft}
                className="text-[11px] text-espresso/55 mt-2 overflow-hidden"
              >
                {filtered.length} of {meals.length} dishes match all {filters.length} filter{filters.length > 1 ? 's' : ''}
              </motion.p>
            )}
          </AnimatePresence>
        </section>
      </RevealOnScroll>

      {/* Meal grid */}
      <section className="mt-4 grid grid-cols-2 gap-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((m) => {
            const safety = getContextSafety(m, safetyContext);
            return (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={spring}
              whileTap={{ scale: 0.965 }}
              onClick={() => setSelected(m)}
              className="rounded-2xl border border-espresso/10 bg-white/85 overflow-hidden"
            >
              <div className="relative h-28">
                <img src={m.image_url} alt={m.name} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2">
                  <VerdictChip verdict={safety.verdict} size="xs" />
                </span>
                {m.is_organic_verified && (
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-cream/95 rounded-full px-2 py-0.5 text-[9px] font-bold text-sage-dark">
                    <BadgeCheck className="w-3 h-3" /> 100% Organic
                  </span>
                )}
                {m.organic_claim_only && !m.is_organic_verified && (
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 bg-cream/95 rounded-full px-2 py-0.5 text-[9px] font-bold text-caramel-dark">
                    <Award className="w-3 h-3" /> Claimed organic
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="text-xs font-semibold text-espresso leading-tight line-clamp-2">{m.name}</p>
                <p className="text-[11px] text-espresso/50 mt-0.5">{m.restaurant_name} · ⭐ {m.rating}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm font-bold text-espresso">₹{m.price}</span>
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    transition={spring}
                    onClick={(e) => {
                      e.stopPropagation();
                      quickAdd(m);
                    }}
                    className="w-7 h-7 rounded-full bg-terracotta text-cream flex items-center justify-center text-base font-bold"
                  >
                    {addedId === m.id ? '✓' : '+'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
            );
          })}
        </AnimatePresence>
      </section>

      {/* Floating cart */}
      <AnimatePresence>
        {cartCount > 0 && !cartOpen && (
          <motion.button
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={spring}
            whileTap={{ scale: 0.96 }}
            onClick={() => setCartOpen(true)}
            className="fixed bottom-24 inset-x-4 z-30 mx-auto max-w-[calc(448px-2rem)] rounded-2xl bg-espresso text-cream py-3.5 px-5 flex items-center justify-between shadow-float"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              <ShoppingBag className="w-4 h-4" /> {cartCount} item{cartCount > 1 ? 's' : ''}
            </span>
            <span className="text-sm font-bold">View cart & checkout</span>
          </motion.button>
        )}
      </AnimatePresence>

      <ScanFlowSheet open={scanOpen} onClose={() => setScanOpen(false)} />
      <MealSheet meal={selected} context={safetyContext} onClose={() => setSelected(null)} />
      <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}

