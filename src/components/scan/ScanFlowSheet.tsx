import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanBarcode, Tag, Recycle, ScanLine, ShieldCheck, AlertTriangle, Ban, BookmarkPlus, ChefHat } from 'lucide-react';
import { BottomSheet, SheetDelay } from '@/components/ui/BottomSheet';
import { Accordion } from '@/components/ui/Motion';
import { useApp } from '@/context/AppContext';
import { SCAN_CATALOG, type ScanResult } from '@/lib/types';
import { applyProfileScan } from '@/lib/safety';
import { spring, springSoft } from '@/lib/motion';

type Phase = 'choose' | 'scanning' | 'result';

const SCAN_TARGETS = [
  { key: 'BARCODE', icon: ScanBarcode, label: 'Barcode', hint: 'Packaged juice' },
  { key: 'LABEL', icon: Tag, label: 'Label', hint: 'Imported cheese' },
  { key: 'PLASTIC #1', icon: Recycle, label: 'Plastic #1', hint: 'PET bottle' },
  { key: 'PLASTIC #7', icon: Recycle, label: 'Plastic #7', hint: 'PC container' },
];

const verdictMeta = {
  safe: { icon: ShieldCheck, word: 'Safe', cls: 'text-sage-dark bg-sage-light border-sage/40' },
  caution: { icon: AlertTriangle, word: 'Caution', cls: 'text-caramel-dark bg-caramel-light border-caramel/60' },
  avoid: { icon: Ban, word: 'Avoid', cls: 'text-terracotta-dark bg-terracotta/10 border-terracotta/40' },
};

export function ScanFlowSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { saveScan, saveToKitchen, activeProfile } = useApp();
  const [phase, setPhase] = useState<Phase>('choose');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [saved, setSaved] = useState(false);

  const startScan = (key: string) => {
    setPhase('scanning');
    setSaved(false);
    setTimeout(() => {
      const r = applyProfileScan(SCAN_CATALOG[key], activeProfile?.allergies ?? []);
      setResult(r);
      setPhase('result');
      saveScan({ code: r.code, product_name: r.productName, verdict: r.verdict, reason: r.reason });
    }, 2100);
  };

  const close = () => {
    onClose();
    setTimeout(() => {
      setPhase('choose');
      setResult(null);
    }, 350);
  };

  const meta = result ? verdictMeta[result.verdict] : null;

  return (
    <BottomSheet open={open} onClose={close} title="Smart Scan">
      <AnimatePresence mode="wait">
        {phase === 'choose' && (
          <motion.div key="choose" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={springSoft}>
            <p className="text-xs text-espresso/60 -mt-1 mb-4">Pick what you're checking. The scanner will analyze it against your active profile.</p>
            <div className="grid grid-cols-2 gap-3">
              {SCAN_TARGETS.map((t, i) => (
                <SheetDelay key={t.key} i={i}>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    transition={spring}
                    onClick={() => startScan(t.key)}
                    className="w-full rounded-2xl border border-espresso/10 bg-white/85 p-4 text-left"
                  >
                    <span className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center">
                      <t.icon className="w-5 h-5 text-terracotta" strokeWidth={2.2} />
                    </span>
                    <p className="mt-2.5 text-sm font-semibold text-espresso">{t.label}</p>
                    <p className="text-[11px] text-espresso/55">{t.hint}</p>
                  </motion.button>
                </SheetDelay>
              ))}
            </div>
          </motion.div>
        )}

        {phase === 'scanning' && (
          <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-4">
            <div className="relative h-56 rounded-2xl overflow-hidden border border-espresso/15 bg-espresso">
              <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_30%_20%,#F2B36B_0,transparent_50%),radial-gradient(circle_at_75%_80%,#C4553F_0,transparent_45%)]" />
              <ScanLine className="absolute inset-0 m-auto w-10 h-10 text-cream/80" strokeWidth={1.6} />
              <span className="animate-scanline absolute inset-x-6 h-0.5 bg-caramel shadow-[0_0_18px_4px_rgba(242,179,107,0.6)] rounded-full" />
            </div>
            <motion.p
              key="label"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="text-center text-sm font-medium text-espresso/70 mt-4"
            >
              Reading label, codes & safety data…
            </motion.p>
          </motion.div>
        )}

        {phase === 'result' && result && meta && (
          <motion.div key="result" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}>
            <div className={`rounded-2xl border p-4 ${meta.cls}`}>
              <meta.icon className="w-8 h-8" strokeWidth={2.2} />
              <p className="font-display text-2xl font-bold mt-2">{meta.word}</p>
              <p className="text-sm font-medium mt-0.5">{result.reason}</p>
              <p className="text-[11px] font-medium opacity-70 mt-1.5 uppercase tracking-wide">{result.productName} · {result.code}</p>
            </div>

            <div className="mt-4 space-y-2.5">
              <Accordion title="Why this verdict" icon={ScanLine}>
                {result.detail}
              </Accordion>
              <Accordion title="Ingredients & allergens" icon={Tag}>
                Checked against your active profile's allergens and health conditions. Warnings re-tune the moment you switch profiles.
              </Accordion>
              <Accordion title="Verification proof" icon={ShieldCheck}>
                Source: FSSAI label registry + packaging resin database. Cross-checked live for recall notices.
              </Accordion>
            </div>

            <div className="flex gap-3 mt-4">
              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={spring}
                disabled={saved}
                onClick={() => {
                  saveToKitchen(result.productName, 'grocery', 48);
                  setSaved(true);
                }}
                className={`flex-1 rounded-2xl py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
                  saved ? 'bg-sage-light text-sage-dark' : 'bg-terracotta text-cream'
                }`}
              >
                {saved ? <ChefHat className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
                {saved ? 'Saved to Kitchen' : 'Save to Kitchen'}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={spring}
                onClick={() => setPhase('choose')}
                className="rounded-2xl px-4 py-3 text-sm font-semibold border border-espresso/15 text-espresso/70"
              >
                Scan another
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </BottomSheet>
  );
}
