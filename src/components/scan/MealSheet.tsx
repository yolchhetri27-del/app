import { motion } from 'framer-motion';
import { ListTree, Flame, BadgeCheck, Award, MapPin, AlertTriangle, ShoppingBag, X } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Accordion, RevealOnScroll } from '@/components/ui/Motion';
import { VerdictBadge } from '@/components/ui/VerdictBadge';
import { useApp } from '@/context/AppContext';
import { spring, springSoft } from '@/lib/motion';
import type { Meal, ProfileKind } from '@/lib/types';
import { getContextSafety } from '@/lib/safety';

export function MealSheet({
  meal,
  context,
  onClose,
}: {
  meal: Meal | null;
  context?: ProfileKind;
  onClose: () => void;
}) {
  const { addToCart, activeProfile } = useApp();
  const blocked = !!(activeProfile?.kind === 'pregnancy' && meal?.risky_for_pregnancy);
  const safety = meal ? getContextSafety(meal, context) : null;

  return (
    <BottomSheet open={!!meal} onClose={onClose}>
      {meal && (
        <div className="pb-2">
          <div className="relative h-44 -mx-5 -mt-1 mb-4 overflow-hidden">
            <img src={meal.image_url} alt={meal.name} className="w-full h-full object-cover" />
            <button
              onClick={onClose}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-cream/95 flex items-center justify-center active:scale-90 transition-transform"
            >
              <X className="w-4 h-4 text-espresso" />
            </button>
          </div>
          <h3 className="font-display text-xl font-semibold text-espresso">{meal.name}</h3>
          <p className="text-xs text-espresso/55 mt-0.5">{meal.restaurant_name} · ⭐ {meal.rating} · {meal.prep_minutes} min</p>

          <div className="mt-3">
            {safety && <VerdictBadge verdict={safety.verdict} reason={safety.reason} />}
          </div>

          {blocked && meal.risky_reason && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={springSoft}
              className="mt-3 rounded-2xl border-2 border-terracotta bg-terracotta/10 p-3.5 flex gap-2.5"
            >
              <AlertTriangle className="w-5 h-5 text-terracotta shrink-0" strokeWidth={2.4} />
              <p className="text-xs font-semibold text-terracotta-dark leading-relaxed">
                Blocked in Pregnancy Mode: {meal.risky_reason}
              </p>
            </motion.div>
          )}

          <div className="mt-4 space-y-2.5">
            <Accordion title="Ingredients" icon={ListTree}>{meal.ingredients}</Accordion>
            <Accordion title="Allergens" icon={AlertTriangle}>
              {meal.allergens.length ? meal.allergens.join(' · ') : 'No declared allergens'}
            </Accordion>
            <Accordion title="Nutrition (per serving)" icon={Flame}>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(meal.nutrition).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-white/80 border border-espresso/10 px-3 py-2">
                    <p className="text-[10px] uppercase tracking-wide text-espresso/50 font-semibold">{k}</p>
                    <p className="text-sm font-bold text-espresso">{v}</p>
                  </div>
                ))}
              </div>
            </Accordion>
            <Accordion title="Verification proof" icon={BadgeCheck}>
              {meal.is_organic_verified ? (
                <div className="space-y-2">
                  <p className="flex items-start gap-2"><MapPin className="w-4 h-4 text-sage mt-0.5 shrink-0" />{meal.farm_name} — {meal.farm_location}</p>
                  <p>Harvest date: {meal.harvest_date} · FPO certificate on file (India Organic / NPOP).</p>
                  <div className="rounded-xl border border-dashed border-sage/50 bg-sage-light/40 p-3 text-center">
                    <BadgeCheck className="w-6 h-6 text-sage mx-auto" />
                    <p className="text-xs font-bold text-sage-dark mt-1">Organic Certificate Preview</p>
                    <p className="text-[10px] text-espresso/55">Cert #OG-{meal.id.slice(0, 8).toUpperCase()} · Valid</p>
                  </div>
                </div>
              ) : meal.organic_claim_only ? (
                <p className="flex items-start gap-2 text-caramel-dark font-medium">
                  <Award className="w-4 h-4 shrink-0 mt-0.5" />
                  "Organic" is claimed by the seller but not verified by a certification body. Treat as conventional.
                </p>
              ) : (
                <p>Not an organic claim item. Sourced from standard regulated supply.</p>
              )}
            </Accordion>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={spring}
            disabled={blocked}
            onClick={async () => {
              await addToCart(meal.id);
              onClose();
            }}
            className={`mt-5 w-full rounded-2xl py-3.5 text-sm font-bold flex items-center justify-center gap-2 ${
              blocked ? 'bg-espresso/10 text-espresso/40' : 'bg-terracotta text-cream'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {blocked ? 'Blocked for active profile' : `Add to cart · ₹${meal.price}`}
          </motion.button>
        </div>
      )}
    </BottomSheet>
  );
}
