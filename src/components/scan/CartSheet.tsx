import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Lock, Trash2, LockOpen, PartyPopper } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useApp } from '@/context/AppContext';
import { spring, springSoft } from '@/lib/motion';
import type { Meal } from '@/lib/types';
import { findAllergenMatches } from '@/lib/safety';

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, removeFromCart, placeOrder, activeProfile } = useApp();
  const [placed, setPlaced] = useState(false);

  const allergyList = activeProfile?.allergies ?? [];
  const pregnancy = activeProfile?.kind === 'pregnancy';

  const violations = useMemo(() => {
    return cart
      .map((c) => {
        const meal = (Array.isArray(c.meal) ? c.meal[0] : c.meal) as Meal | undefined;
        if (!meal) return null;
        const hits = findAllergenMatches(meal.allergens, allergyList);
        if (hits.length) return { cartId: c.id, name: meal.name, reason: `Contains ${hits.join(', ')} — allergen for ${activeProfile?.name}` };
        if (pregnancy && meal.risky_for_pregnancy) return { cartId: c.id, name: meal.name, reason: meal.risky_reason ?? 'Risky in pregnancy' };
        return null;
      })
      .filter(Boolean) as { cartId: string; name: string; reason: string }[];
  }, [cart, allergyList, pregnancy, activeProfile]);

  const total = cart.reduce((sum, c) => {
    const meal = (Array.isArray(c.meal) ? c.meal[0] : c.meal) as Meal | undefined;
    return sum + (meal ? meal.price * c.qty : 0);
  }, 0);

  const blocked = violations.length > 0;

  return (
    <BottomSheet open={open} onClose={onClose} title="Cart & Checkout">
      {placed ? (
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="py-8 text-center">
          <span className="inline-flex w-16 h-16 rounded-full bg-sage-light items-center justify-center">
            <PartyPopper className="w-7 h-7 text-sage-dark" />
          </span>
          <h3 className="font-display text-xl font-semibold text-espresso mt-4">Order placed</h3>
          <p className="text-sm text-espresso/60 mt-1">Track it live in Health & Family → Orders.</p>
          <motion.button
            whileTap={{ scale: 0.95 }}
            transition={spring}
            onClick={() => { setPlaced(false); onClose(); }}
            className="mt-6 rounded-2xl bg-terracotta text-cream font-bold text-sm px-8 py-3"
          >
            Done
          </motion.button>
        </motion.div>
      ) : (
        <>
          <AnimatePresence>
            {blocked && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={springSoft}
                className="mb-4 rounded-2xl border-2 border-terracotta bg-terracotta/10 p-3.5"
              >
                <p className="flex items-center gap-2 text-xs font-bold text-terracotta-dark uppercase tracking-wide">
                  <Lock className="w-4 h-4" /> Checkout locked — allergen alert
                </p>
                {violations.map((v) => (
                  <div key={v.cartId} className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-cream p-2.5">
                    <div>
                      <p className="text-xs font-bold text-espresso">{v.name}</p>
                      <p className="text-[11px] text-terracotta-dark font-medium">{v.reason}</p>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      transition={spring}
                      onClick={() => removeFromCart(v.cartId)}
                      className="shrink-0 rounded-full bg-terracotta text-cream text-[11px] font-bold px-3 py-1.5 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remove item
                    </motion.button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-2.5">
            <AnimatePresence mode="popLayout">
              {cart.map((c) => {
                const meal = (Array.isArray(c.meal) ? c.meal[0] : c.meal) as Meal | undefined;
                if (!meal) return null;
                return (
                  <motion.div
                    key={c.id}
                    layout
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -32 }}
                    transition={spring}
                    className="flex items-center gap-3 rounded-2xl border border-espresso/10 bg-white/85 p-2.5"
                  >
                    <img src={meal.image_url} alt="" className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-espresso truncate">{meal.name}</p>
                      <p className="text-[11px] text-espresso/50">Qty {c.qty} · ₹{meal.price * c.qty}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(c.id)}
                      className="w-8 h-8 rounded-full bg-espresso/5 flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-espresso/50" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {cart.length === 0 && (
              <p className="text-center text-sm text-espresso/50 py-6">Your cart is empty.</p>
            )}
          </div>

          {cart.length > 0 && (
            <div className="mt-5">
              <div className="flex justify-between text-sm font-bold text-espresso px-1">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
              <motion.button
                whileTap={{ scale: blocked ? 1 : 0.96 }}
                transition={spring}
                disabled={blocked}
                onClick={async () => {
                  await placeOrder();
                  setPlaced(true);
                }}
                className={`mt-3 w-full rounded-2xl py-3.5 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                  blocked ? 'bg-espresso/10 text-espresso/40' : 'bg-terracotta text-cream'
                }`}
              >
                {blocked ? <><Lock className="w-4 h-4" /> Proceed to Pay (locked)</> : <><LockOpen className="w-4 h-4" /> Proceed to Pay · ₹{total}</>}
              </motion.button>
            </div>
          )}
        </>
      )}
    </BottomSheet>
  );
}
