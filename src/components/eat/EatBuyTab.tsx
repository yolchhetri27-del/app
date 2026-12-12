import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck, Award, MapPin, ShieldCheck, Flag, Star, Leaf, ChevronRight, TriangleAlert, CalendarCheck,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { RevealOnScroll } from '@/components/ui/Motion';
import { BottomSheet, SheetDelay } from '@/components/ui/BottomSheet';
import { Tappable } from '@/components/ui/Tappable';
import { spring, springSoft } from '@/lib/motion';
import type { Restaurant } from '@/lib/types';

function HygieneBadge({ rating, validUntil }: { rating: number; validUntil: string }) {
  const expired = new Date(validUntil).getTime() < Date.now();
  const tone = expired || rating < 3.5 ? 'text-terracotta' : 'text-sage-dark';
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${tone}`}>
      <Star className="w-3.5 h-3.5 fill-current" strokeWidth={0} />
      {rating.toFixed(1)} hygiene
      <span className="text-espresso/40 font-medium">· valid to {new Date(validUntil).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
    </span>
  );
}

function CertificateModal({ restaurant, onClose }: { restaurant: Restaurant | null; onClose: () => void }) {
  return (
    <BottomSheet open={!!restaurant} onClose={onClose} title="Organic Certificate">
      {restaurant && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={springSoft}
          className="rounded-2xl border-2 border-dashed border-sage/50 bg-sage-light/30 p-5 text-center"
        >
          <BadgeCheck className="w-12 h-12 text-sage mx-auto" />
          <p className="font-display text-lg font-semibold text-espresso mt-2">{restaurant.name}</p>
          <p className="text-xs text-espresso/60 mt-1">Certified 100% Organic Kitchen</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-left">
            <div className="rounded-xl bg-white/80 border border-espresso/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wide text-espresso/50 font-semibold">Certification</p>
              <p className="text-xs font-bold text-espresso">India Organic · NPOP</p>
            </div>
            <div className="rounded-xl bg-white/80 border border-espresso/10 p-2.5">
              <p className="text-[10px] uppercase tracking-wide text-espresso/50 font-semibold">Cert #</p>
              <p className="text-xs font-bold text-espresso">ORG-{restaurant.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="rounded-xl bg-white/80 border border-espresso/10 p-2.5 col-span-2">
              <p className="text-[10px] uppercase tracking-wide text-espresso/50 font-semibold">Audited by</p>
              <p className="text-xs font-bold text-espresso">Independent FPO inspection · quarterly residue testing</p>
            </div>
          </div>
        </motion.div>
      )}
    </BottomSheet>
  );
}

function FlagModal({ restaurant, onClose }: { restaurant: Restaurant | null; onClose: () => void }) {
  const { submitFlag } = useApp();
  const [issue, setIssue] = useState('Hygiene concern');
  const [detail, setDetail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <BottomSheet open={!!restaurant} onClose={() => { onClose(); setTimeout(() => setSent(false), 350); }} title="Flag a concern">
      {sent ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="py-8 text-center">
          <span className="inline-flex w-14 h-14 rounded-full bg-sage-light items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-sage-dark" />
          </span>
          <p className="font-display text-lg font-semibold text-espresso mt-3">Report received</p>
          <p className="text-sm text-espresso/60 mt-1">Our safety team will review within 24 hours.</p>
        </motion.div>
      ) : (
        <div className="pb-2">
          <p className="text-xs text-espresso/60 -mt-1 mb-3">Tell us what went wrong at {restaurant?.name}. Reports are anonymous.</p>
          <div className="flex flex-wrap gap-2">
            {['Hygiene concern', 'Expired ingredients', 'Wrong organic claim', 'Packaging issue'].map((opt) => (
              <button
                key={opt}
                onClick={() => setIssue(opt)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors ${
                  issue === opt ? 'bg-terracotta text-cream border-terracotta' : 'bg-white/85 border-espresso/15 text-espresso/70'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <textarea
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="What did you notice?"
            rows={3}
            className="mt-3 w-full rounded-2xl border border-espresso/15 bg-white/85 p-3 text-sm text-espresso placeholder:text-espresso/35 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
          />
          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={spring}
            onClick={() => {
              if (restaurant) submitFlag(restaurant.name, issue, detail || 'No detail provided');
              setSent(true);
            }}
            className="mt-3 w-full rounded-2xl bg-terracotta text-cream py-3.5 text-sm font-bold"
          >
            Submit report
          </motion.button>
        </div>
      )}
    </BottomSheet>
  );
}

export function EatBuyTab() {
  const { restaurants } = useApp();
  const [certFor, setCertFor] = useState<Restaurant | null>(null);
  const [flagFor, setFlagFor] = useState<Restaurant | null>(null);

  const verified = restaurants.filter((r) => r.organic_status === 'verified');
  const claimed = restaurants.filter((r) => r.organic_status === 'claim_only');
  const rest = restaurants.filter((r) => r.organic_status === 'none');

  return (
    <div className="px-4 pb-32">
      <RevealOnScroll>
        <section>
          <h2 className="font-display text-xl font-semibold text-espresso flex items-center gap-2">
            <Leaf className="w-5 h-5 text-sage" /> 100% Verified Organic Kitchens
          </h2>
          <p className="text-xs text-espresso/55 mt-0.5">Farm-to-FPO traceability with live certificates on file.</p>
          <div className="mt-3 space-y-3">
            {verified.map((r, i) => (
              <SheetDelay key={r.id} i={i}>
                <motion.div layout className="rounded-2xl border border-sage/35 bg-white/90 overflow-hidden">
                  <div className="relative h-32">
                    <img src={r.image_url} alt={r.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 bg-cream/95 rounded-full px-2.5 py-1 text-[10px] font-bold text-sage-dark">
                      <BadgeCheck className="w-3.5 h-3.5" /> 100% Verified Organic
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="text-sm font-bold text-espresso">{r.name}</p>
                    <p className="text-[11px] text-espresso/55 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {r.location} · {r.cuisine}
                    </p>
                    <div className="flex items-center justify-between mt-2.5">
                      <HygieneBadge rating={r.hygiene_rating} validUntil={r.hygiene_valid_until} />
                      <FlagButton onClick={() => setFlagFor(r)} />
                    </div>
                    <Tappable
                      onClick={() => setCertFor(r)}
                      className="mt-3 w-full rounded-xl bg-sage text-cream text-xs font-bold py-2.5 flex items-center justify-center gap-1.5"
                    >
                      <CalendarCheck className="w-4 h-4" /> View certificate & farm trace
                    </Tappable>
                  </div>
                </motion.div>
              </SheetDelay>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      <RevealOnScroll>
        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-espresso flex items-center gap-2">
            <Award className="w-4.5 h-4.5 w-[18px] h-[18px] text-caramel-dark" /> Claimed Organic — Unverified
          </h2>
          <p className="text-xs text-espresso/55 mt-0.5">The seller says "organic" but no certification body backs it. Decide accordingly.</p>
          <div className="mt-3 space-y-2.5">
            {claimed.map((r) => (
              <div key={r.id} className="rounded-2xl border border-caramel/50 bg-caramel-light/30 p-3.5 flex gap-3">
                <img src={r.image_url} alt="" className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-espresso">{r.name}</p>
                  <p className="text-[11px] text-espresso/55">{r.location} · {r.cuisine}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <HygieneBadge rating={r.hygiene_rating} validUntil={r.hygiene_valid_until} />
                    <FlagButton onClick={() => setFlagFor(r)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {rest.length > 0 && (
        <RevealOnScroll>
          <section className="mt-6">
            <h2 className="font-display text-lg font-semibold text-espresso flex items-center gap-2">
              <TriangleAlert className="w-4.5 h-4.5 w-[18px] h-[18px] text-terracotta" /> All other kitchens
            </h2>
            <p className="text-xs text-espresso/55 mt-0.5">No organic claim. Hygiene rating still verified.</p>
            <div className="mt-3 space-y-2.5">
              {rest.map((r) => (
                <div key={r.id} className="rounded-2xl border border-espresso/10 bg-white/85 p-3.5 flex gap-3">
                  <img src={r.image_url} alt="" className="w-16 h-16 rounded-xl object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-espresso">{r.name}</p>
                    <p className="text-[11px] text-espresso/55">{r.location} · {r.cuisine}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <HygieneBadge rating={r.hygiene_rating} validUntil={r.hygiene_valid_until} />
                      <FlagButton onClick={() => setFlagFor(r)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>
      )}

      <CertificateModal restaurant={certFor} onClose={() => setCertFor(null)} />
      <FlagModal restaurant={flagFor} onClose={() => setFlagFor(null)} />
    </div>
  );
}

function FlagButton({ onClick }: { onClick: () => void }) {
  return (
    <Tappable
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full border border-terracotta/30 bg-terracotta/5 px-2.5 py-1 text-[10px] font-bold text-terracotta"
    >
      <Flag className="w-3 h-3" /> Flag concern
      <ChevronRight className="w-3 h-3" />
    </Tappable>
  );
}
