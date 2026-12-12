import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Baby,
  Check,
  Droplets,
  HeartHandshake,
  HeartPulse,
  Milk,
  Plus,
  TriangleAlert,
  Users,
  Waves,
  X,
} from 'lucide-react';
import { BottomSheet, SheetDelay } from '@/components/ui/BottomSheet';
import { useApp } from '@/context/AppContext';
import { spring, springSoft } from '@/lib/motion';
import type { ProfileKind } from '@/lib/types';

const KIND_META: Record<ProfileKind, { icon: typeof Baby; tint: string }> = {
  infant: { icon: Milk, tint: 'bg-caramel-light text-caramel-dark' },
  pregnancy: { icon: HeartHandshake, tint: 'bg-terracotta/10 text-terracotta' },
  diabetes: { icon: Activity, tint: 'bg-sage-light text-sage-dark' },
  high_bp: { icon: Waves, tint: 'bg-sage-light text-sage-dark' },
  low_bp: { icon: Waves, tint: 'bg-sage-light text-sage-dark' },
  kidney: { icon: Droplets, tint: 'bg-sage-light text-sage-dark' },
  heart_health: { icon: HeartPulse, tint: 'bg-terracotta/10 text-terracotta' },
  allergies: { icon: TriangleAlert, tint: 'bg-caramel-light text-caramel-dark' },
  general: { icon: Users, tint: 'bg-espresso/10 text-espresso/70' },
};

const ALLERGEN_SUGGESTIONS = ['Peanuts', 'Tree nuts', 'Dairy', 'Egg', 'Fish', 'Shellfish', 'Gluten', 'Soy', 'Sesame'];

export function ProfileSwitcherSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profiles, setActiveProfile, activeProfile, updateProfileAllergies } = useApp();
  const [draftAllergen, setDraftAllergen] = useState('');

  const addAllergen = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = draftAllergen.trim();
    if (!activeProfile || !value) return;
    const exists = activeProfile.allergies.some((allergen) => allergen.toLowerCase() === value.toLowerCase());
    if (exists) {
      setDraftAllergen('');
      return;
    }
    await updateProfileAllergies(activeProfile.id, [...activeProfile.allergies, value]);
    setDraftAllergen('');
  };

  const removeAllergen = async (allergen: string) => {
    if (!activeProfile) return;
    await updateProfileAllergies(
      activeProfile.id,
      activeProfile.allergies.filter((item) => item !== allergen),
    );
  };

  const toggleSuggestion = async (suggestion: string) => {
    if (!activeProfile) return;
    const exists = activeProfile.allergies.some((allergen) => allergen.toLowerCase() === suggestion.toLowerCase());
    await updateProfileAllergies(
      activeProfile.id,
      exists
        ? activeProfile.allergies.filter((item) => item.toLowerCase() !== suggestion.toLowerCase())
        : [...activeProfile.allergies, suggestion],
    );
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Switch Active Profile">
      <p className="text-xs text-espresso/60 mb-4 -mt-1">
        Safety verdicts, warnings and blocks instantly re-tune to the profile you choose.
      </p>
      <div className="grid grid-cols-2 gap-3 pb-2">
        {profiles.map((p, i) => {
          const meta = KIND_META[p.kind];
          const Icon = meta.icon;
          const isActive = p.id === activeProfile?.id;
          return (
            <SheetDelay key={p.id} i={i}>
              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={spring}
                onClick={() => setActiveProfile(p.id)}
                className={`w-full text-left rounded-2xl border p-3.5 transition-colors duration-300 ${
                  isActive
                    ? 'border-terracotta bg-terracotta/5 shadow-card'
                    : 'border-espresso/10 bg-white/80'
                }`}
              >
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${meta.tint}`}>
                  <Icon className="w-[18px] h-[18px]" strokeWidth={2.2} />
                </span>
                <p className="mt-2 text-sm font-semibold text-espresso leading-tight">{p.name}</p>
                {p.allergies.length > 0 && (
                  <p className="mt-1 text-[11px] text-caramel-dark font-medium">
                    Allergies: {p.allergies.join(', ')}
                  </p>
                )}
                {isActive && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={spring}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-terracotta"
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} /> Active
                  </motion.span>
                )}
              </motion.button>
            </SheetDelay>
          );
        })}
      </div>

      {activeProfile && (
        <div className="mt-4 rounded-2xl border border-espresso/10 bg-white/85 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-espresso">Custom allergens</p>
              <p className="text-[11px] text-espresso/55 mt-0.5">Added allergens block checkout and trigger scan alerts for {activeProfile.name}.</p>
            </div>
            <TriangleAlert className="w-4 h-4 text-caramel-dark shrink-0 mt-0.5" />
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            {activeProfile.allergies.map((allergen) => (
              <span key={allergen} className="inline-flex items-center gap-1 rounded-full bg-caramel-light border border-caramel/50 px-2.5 py-1 text-[11px] font-semibold text-caramel-dark">
                {allergen}
                <button
                  type="button"
                  aria-label={`Remove ${allergen} allergen`}
                  onClick={() => removeAllergen(allergen)}
                  className="rounded-full hover:bg-caramel/30 active:scale-90 transition-transform"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            {!activeProfile.allergies.length && <p className="text-[11px] text-espresso/45">No custom allergens yet.</p>}
          </div>

          <form onSubmit={addAllergen} className="flex gap-2 mt-3">
            <input
              value={draftAllergen}
              onChange={(event) => setDraftAllergen(event.target.value)}
              placeholder="e.g. Coconut"
              aria-label="Add a custom allergen"
              className="min-w-0 flex-1 rounded-xl border border-espresso/15 bg-cream px-3 py-2.5 text-xs text-espresso placeholder:text-espresso/35 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
            />
            <motion.button
              whileTap={{ scale: 0.92 }}
              transition={spring}
              type="submit"
              disabled={!draftAllergen.trim()}
              className="rounded-xl bg-terracotta px-3.5 text-cream disabled:bg-espresso/10 disabled:text-espresso/35"
              aria-label="Add allergen"
            >
              <Plus className="w-4 h-4" />
            </motion.button>
          </form>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {ALLERGEN_SUGGESTIONS.map((suggestion) => {
              const selected = activeProfile.allergies.some((allergen) => allergen.toLowerCase() === suggestion.toLowerCase());
              return (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => toggleSuggestion(suggestion)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border transition-colors ${
                    selected ? 'border-caramel-dark bg-caramel text-espresso' : 'border-espresso/10 text-espresso/55'
                  }`}
                >
                  {suggestion}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

export function PregnancyBanner({ trimester, craving }: { trimester: string; craving: string | null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springSoft}
      className="rounded-2xl border border-terracotta/30 bg-terracotta/5 px-4 py-3 flex gap-3"
    >
      <Baby className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
      <div className="text-xs leading-relaxed text-espresso/80">
        <span className="font-bold text-terracotta-dark">OB-GYN guidance active — {trimester}.</span>{' '}
        High-contrast warnings and blocks are on for raw fish, raw egg, unpasteurized dairy, deli
        meat and excess caffeine.
        {craving && <span className="block mt-1 font-medium">Craving mode: {craving}</span>}
      </div>
    </motion.div>
  );
}
