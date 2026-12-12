import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Baby, HeartPulse, PackageCheck, FlaskConical, Package, Truck, Thermometer, Camera, TriangleAlert,
  Clipboard, Star, Sparkles, PackageX, Droplets, ArrowRight,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { RevealOnScroll } from '@/components/ui/Motion';
import { BottomSheet, SheetDelay } from '@/components/ui/BottomSheet';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { PregnancyBanner } from '@/components/ProfileSwitcherSheet';
import { spring, springSoft, pressTap } from '@/lib/motion';
import { ORDER_STAGES, type Order } from '@/lib/types';

const STAGE_ICONS = [PackageCheck, FlaskConical, Package, Truck];

function OrderTracker({ order }: { order: Order }) {
  const { advanceOrder } = useApp();
  const [photoOpen, setPhotoOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const delivered = order.stage >= 4;

  return (
    <div className="rounded-2xl border border-espresso/10 bg-white/90 p-4">
      <p className="text-sm font-bold text-espresso">{order.meal_name}</p>
      <p className="text-[11px] text-espresso/50 mt-0.5">Order #{order.id.slice(0, 8).toUpperCase()}</p>

      {/* 4-stage tracker */}
      <div className="mt-4 flex items-start">
        {ORDER_STAGES.map((label, i) => {
          const Icon = STAGE_ICONS[i];
          const done = order.stage > i + 1;
          const current = order.stage === i + 1;
          return (
            <div key={label} className="flex-1 flex flex-col items-center relative">
              {i < 3 && (
                <div className="absolute top-4 left-1/2 w-full h-0.5 bg-espresso/10">
                  <motion.div
                    className="h-full bg-sage"
                    initial={{ width: 0 }}
                    animate={{ width: order.stage > i + 1 ? '100%' : order.stage === i + 1 ? '50%' : '0%' }}
                    transition={springSoft}
                  />
                </div>
              )}
              <motion.span
                initial={false}
                animate={{
                  scale: current ? 1.15 : 1,
                  backgroundColor: done || current ? '#4A7C59' : '#EDE4DC',
                  color: done || current ? '#FBF1EA' : '#3A201880',
                }}
                transition={spring}
                className="relative w-8 h-8 rounded-full flex items-center justify-center"
              >
                <Icon className="w-4 h-4" strokeWidth={2.2} />
              </motion.span>
              <span className={`text-[9px] font-semibold mt-1.5 text-center leading-tight ${done || current ? 'text-sage-dark' : 'text-espresso/40'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {order.hot_cold_verified && (
        <div className="mt-3 rounded-xl border border-sage/40 bg-sage-light/40 px-3 py-2.5 flex items-center gap-2">
          <Thermometer className="w-4 h-4 text-sage-dark shrink-0" />
          <p className="text-[11px] font-semibold text-sage-dark">Hot & cold bags travel separately — separation verified at seal time.</p>
        </div>
      )}

      <div className="flex gap-2 mt-3">
        <motion.button
          whileTap={pressTap}
          transition={spring}
          onClick={() => setPhotoOpen(true)}
          className="flex-1 rounded-xl border border-espresso/15 py-2.5 text-[11px] font-bold text-espresso/75 flex items-center justify-center gap-1.5"
        >
          <Camera className="w-3.5 h-3.5" /> Sealed bag photo
        </motion.button>
        <motion.button
          whileTap={pressTap}
          transition={spring}
          onClick={() => setReportOpen(true)}
          className="flex-1 rounded-xl border border-terracotta/30 bg-terracotta/5 py-2.5 text-[11px] font-bold text-terracotta flex items-center justify-center gap-1.5"
        >
          <TriangleAlert className="w-3.5 h-3.5" /> Report issue
        </motion.button>
      </div>

      {!delivered && (
        <motion.button
          whileTap={pressTap}
          transition={spring}
          onClick={() => advanceOrder(order.id)}
          className="mt-2 w-full rounded-xl bg-espresso text-cream py-2.5 text-[11px] font-bold flex items-center justify-center gap-1.5"
        >
          Advance to {ORDER_STAGES[order.stage]} <ArrowRight className="w-3.5 h-3.5" />
        </motion.button>
      )}

      {delivered && !order.rated_taste && (
        <div className="mt-3 rounded-xl border border-caramel/50 bg-caramel-light/40 p-3">
          <p className="text-xs font-bold text-espresso">Delivered — rate your experience</p>
          <SplitRatings orderId={order.id} />
        </div>
      )}

      {delivered && order.rated_taste != null && (
        <div className="mt-3 rounded-xl border border-sage/40 bg-sage-light/30 p-3 space-y-2">
          {([
            ['Taste', order.rated_taste ?? 0],
            ['Organic trust', order.rated_trust ?? 0],
            ['Packaging', order.rated_packaging ?? 0],
          ] as const).map(([label, val]) => (
            <div key={label}>
              <div className="flex justify-between text-[11px] font-semibold text-espresso/70">
                <span>{label}</span><span>{val}/5</span>
              </div>
              <ProgressBar value={(val / 5) * 100} tone="sage" />
            </div>
          ))}
        </div>
      )}

      <SealedPhotoModal open={photoOpen} onClose={() => setPhotoOpen(false)} url={order.sealed_photo_url} />
      <ReportIssueModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}

function SealedPhotoModal({ open, onClose, url }: { open: boolean; onClose: () => void; url: string | null }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Sealed bag photo">
      {url && (
        <motion.img
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={springSoft}
          src={url}
          alt="Sealed bag"
          className="rounded-2xl w-full object-cover"
        />
      )}
      <p className="text-xs text-espresso/60 mt-3 pb-2">Tamper-evident seal photographed at handoff. Timestamped and hash-verified.</p>
    </BottomSheet>
  );
}

function ReportIssueModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [issue, setIssue] = useState('');
  const issues = [
    { key: 'Missing item', icon: PackageX, desc: 'Something didn\'t arrive' },
    { key: 'Spill / Cold food', icon: Droplets, desc: 'Leak or temperature failure' },
    { key: 'Wrong item', icon: TriangleAlert, desc: 'Not what you ordered' },
  ];
  return (
    <BottomSheet open={open} onClose={() => { onClose(); setTimeout(() => { setStep(0); setIssue(''); }, 350); }} title="Report an issue">
      {step === 0 && (
        <div className="space-y-2.5 pb-2">
          {issues.map((it, i) => (
            <SheetDelay key={it.key} i={i}>
              <motion.button
                whileTap={pressTap}
                transition={spring}
                onClick={() => { setIssue(it.key); setStep(1); }}
                className="w-full rounded-2xl border border-espresso/10 bg-white/85 p-4 flex items-center gap-3 text-left"
              >
                <span className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center shrink-0">
                  <it.icon className="w-5 h-5 text-terracotta" />
                </span>
                <span>
                  <p className="text-sm font-bold text-espresso">{it.key}</p>
                  <p className="text-[11px] text-espresso/55">{it.desc}</p>
                </span>
              </motion.button>
            </SheetDelay>
          ))}
        </div>
      )}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={springSoft} className="pb-2">
          <p className="text-sm font-semibold text-espresso">{issue}</p>
          <p className="text-xs text-espresso/55 mt-1">Our team auto-attaches your order photo, tracker log and temperature record.</p>
          <motion.button
            whileTap={pressTap}
            transition={spring}
            onClick={() => setStep(2)}
            className="mt-4 w-full rounded-2xl bg-terracotta text-cream py-3.5 text-sm font-bold"
          >
            Confirm & get instant credit
          </motion.button>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="py-8 text-center">
          <span className="inline-flex w-14 h-14 rounded-full bg-sage-light items-center justify-center">
            <Sparkles className="w-6 h-6 text-sage-dark" />
          </span>
          <p className="font-display text-lg font-semibold text-espresso mt-3">Refund issued instantly</p>
          <p className="text-sm text-espresso/60 mt-1">₹ credit for "{issue}" is already on your account. No waiting, no calls.</p>
          <button onClick={() => { onClose(); setTimeout(() => { setStep(0); setIssue(''); }, 350); }} className="mt-5 rounded-2xl bg-espresso text-cream font-bold text-sm px-8 py-3">
            Done
          </button>
        </motion.div>
      )}
    </BottomSheet>
  );
}

function SplitRatings({ orderId }: { orderId: string }) {
  const { saveRating } = useApp();
  const [taste, setTaste] = useState(0);
  const [trust, setTrust] = useState(0);
  const [packaging, setPackaging] = useState(0);
  const rows = [
    { label: 'Taste', value: taste, set: setTaste },
    { label: 'Organic trust', value: trust, set: setTrust },
    { label: 'Packaging', value: packaging, set: setPackaging },
  ] as const;

  return (
    <div className="mt-2 space-y-2">
      {rows.map((r) => (
        <div key={r.label}>
          <p className="text-[11px] font-semibold text-espresso/70">{r.label}</p>
          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <motion.button
                key={n}
                whileTap={{ scale: 0.8 }}
                transition={spring}
                onClick={() => r.set(n)}
                className="shrink-0"
              >
                <Star
                  className={`w-5 h-5 transition-colors ${n <= r.value ? 'text-caramel-dark fill-current' : 'text-espresso/20'}`}
                />
              </motion.button>
            ))}
          </div>
          <motion.div initial={false} animate={{ opacity: r.value ? 1 : 0.3 }}>
            <ProgressBar value={(r.value / 5) * 100} tone={r.label === 'Taste' ? 'caramel' : r.label === 'Organic trust' ? 'sage' : 'terracotta'} />
          </motion.div>
        </div>
      ))}
      <motion.button
        whileTap={pressTap}
        transition={spring}
        disabled={!taste || !trust || !packaging}
        onClick={() => saveRating(orderId, taste, trust, packaging)}
        className={`w-full rounded-xl py-2.5 text-[11px] font-bold ${taste && trust && packaging ? 'bg-terracotta text-cream' : 'bg-espresso/10 text-espresso/40'}`}
      >
        Submit 3-axis rating
      </motion.button>
    </div>
  );
}

const TRIMESTERS = ['Trimester 1', 'Trimester 2', 'Trimester 3'];
const CRAVINGS = ['Gentle / Nausea', 'Iron & Folate', 'Calcium & Protein'];

export function HealthTab() {
  const { activeProfile, orders, notes, saveNote, updateProfilePregnancy } = useApp();
  const [noteOpen, setNoteOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const pregnancy = activeProfile?.kind === 'pregnancy';

  return (
    <div className="px-4 pb-32">
      <RevealOnScroll>
        <section className="rounded-3xl bg-espresso text-cream p-5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest bg-cream/15 rounded-full px-3 py-1">
            <Baby className="w-3.5 h-3.5" /> Active profile
          </span>
          <h1 className="font-display text-2xl font-semibold mt-3">{activeProfile?.name ?? 'No profile'}</h1>
          {activeProfile?.kind === 'pregnancy' && (
            <p className="text-sm text-cream/75 mt-1">{activeProfile.trimester} · {activeProfile.craving_mode ?? 'No craving mode set'}</p>
          )}
          {activeProfile?.allergies.length ? (
            <p className="text-xs text-caramel-light mt-1 font-medium">Allergies watched: {activeProfile.allergies.join(', ')}</p>
          ) : null}
        </section>
      </RevealOnScroll>

      {pregnancy && activeProfile && (
        <RevealOnScroll>
          <section className="mt-5 space-y-3">
            <PregnancyBanner trimester={activeProfile.trimester ?? 'Trimester 1'} craving={activeProfile.craving_mode} />
            <div className="rounded-2xl border border-espresso/10 bg-white/85 p-4">
              <p className="text-sm font-semibold text-espresso">Trimester</p>
              <div className="flex gap-2 mt-2">
                {TRIMESTERS.map((t) => (
                  <motion.button
                    key={t}
                    whileTap={{ scale: 0.93 }}
                    transition={spring}
                    onClick={() => updateProfilePregnancy(activeProfile.id, { trimester: t })}
                    className={`flex-1 rounded-xl py-2 text-[11px] font-bold border transition-colors ${
                      activeProfile.trimester === t ? 'bg-terracotta text-cream border-terracotta' : 'border-espresso/15 text-espresso/70'
                    }`}
                  >
                    {t}
                  </motion.button>
                ))}
              </div>
              <p className="text-sm font-semibold text-espresso mt-4">Craving / need chips</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {CRAVINGS.map((c) => (
                  <motion.button
                    key={c}
                    whileTap={{ scale: 0.93 }}
                    transition={spring}
                    onClick={() => updateProfilePregnancy(activeProfile.id, { craving_mode: c })}
                    className={`rounded-full px-3.5 py-2 text-[11px] font-bold border transition-colors ${
                      activeProfile.craving_mode === c ? 'bg-caramel-dark text-espresso border-caramel-dark' : 'border-espresso/15 text-espresso/70'
                    }`}
                  >
                    {c}
                  </motion.button>
                ))}
              </div>
            </div>
            <motion.button
              whileTap={pressTap}
              transition={spring}
              onClick={() => setNoteOpen(true)}
              className="w-full rounded-2xl border-2 border-terracotta/40 bg-terracotta/5 p-4 flex items-center gap-3 text-left"
            >
              <Clipboard className="w-5 h-5 text-terracotta shrink-0" />
              <span>
                <p className="text-sm font-bold text-terracotta-dark">Doctor Note — pinned notepad</p>
                <p className="text-[11px] text-espresso/60">{notes.length} note{notes.length !== 1 ? 's' : ''} · always one tap away in Pregnancy Mode</p>
              </span>
            </motion.button>
          </section>
        </RevealOnScroll>
      )}

      {activeProfile?.kind === 'heart_health' && (
        <RevealOnScroll>
          <div className="mt-5 rounded-2xl border border-terracotta/30 bg-terracotta/5 px-4 py-3 flex gap-3">
            <HeartPulse className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-espresso/80">
              <span className="font-bold text-terracotta-dark">Heart Health mode active.</span>{' '}
              Meal cards now flag sodium and saturated-fat cautions so you can choose a better portion or swap.
            </div>
          </div>
        </RevealOnScroll>
      )}

      {activeProfile?.kind === 'diabetes' && (
        <RevealOnScroll>
          <div className="mt-5 rounded-2xl border border-sage/40 bg-sage-light/40 px-4 py-3 flex gap-3">
            <Activity className="w-5 h-5 text-sage-dark shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-espresso/80">
              <span className="font-bold text-sage-dark">Diabetes mode active.</span>{' '}
              Meal cards show glycemic index and sugar cautions, with lower-glycemic choices surfaced first.
            </div>
          </div>
        </RevealOnScroll>
      )}

      <RevealOnScroll>
        <section className="mt-6">
          <h2 className="font-display text-lg font-semibold text-espresso mb-3">Live order tracking</h2>
          <div className="space-y-3">
            {orders.length ? (
              orders.map((o) => <OrderTracker key={o.id} order={o} />)
            ) : (
              <p className="text-sm text-espresso/50">No live orders. Place one from Scan & Order to watch the 4-stage tracker.</p>
            )}
          </div>
        </section>
      </RevealOnScroll>

      <BottomSheet open={noteOpen} onClose={() => setNoteOpen(false)} title="Doctor Note">
        <div className="pb-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder="e.g. Take iron tablet 1 hr before dinner. Avoid papaya this month."
            className="w-full rounded-2xl border border-espresso/15 bg-white/85 p-3.5 text-sm text-espresso placeholder:text-espresso/35 focus:outline-none focus:ring-2 focus:ring-terracotta/40"
          />
          <motion.button
            whileTap={pressTap}
            transition={spring}
            onClick={async () => {
              if (!draft.trim()) return;
              await saveNote(draft.trim());
              setDraft('');
            }}
            className="mt-3 w-full rounded-2xl bg-terracotta text-cream py-3.5 text-sm font-bold"
          >
            Pin note
          </motion.button>
          <div className="mt-4 space-y-2">
            <AnimatePresence>
              {notes.map((n) => (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={springSoft}
                  className="rounded-2xl border border-caramel/50 bg-caramel-light/40 p-3.5"
                >
                  <p className="text-xs text-espresso/80 leading-relaxed">{n.body}</p>
                  <p className="text-[10px] text-espresso/45 mt-1.5">
                    {new Date(n.created_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}
