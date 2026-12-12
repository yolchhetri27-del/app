import { useEffect, useState } from 'react';
import { ShieldCheck, ArrowRight, Baby } from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import { BottomNav, TABS, type TabId } from '@/components/BottomNav';
import { TopBar } from '@/components/TopBar';
import { ScanOrderTab } from '@/components/scan/ScanOrderTab';
import { KitchenTab } from '@/components/kitchen/KitchenTab';
import { EatBuyTab } from '@/components/eat/EatBuyTab';
import { HealthTab } from '@/components/health/HealthTab';

const FALLBACK_PROFILES = [
  { id: 'priya', name: 'Priya (Pregnancy)', kind: 'pregnancy' },
  { id: 'aarav', name: 'Aarav (Diabetes)', kind: 'diabetes' },
  { id: 'meera', name: 'Meera (High BP)', kind: 'bp' },
  { id: 'anya', name: 'Infant Aanya (<1 yr)', kind: 'infant' },
  { id: 'rohan', name: 'Rohan (Kidney)', kind: 'kidney' },
  { id: 'general', name: 'General Household', kind: 'general' },
  { id: 'heart', name: 'Heart Health', kind: 'heart' },
];

function Onboarding({ onDone }: { onDone: () => void }) {
  const { profiles, setActiveProfile } = useApp();
  const list = profiles?.length ? profiles : FALLBACK_PROFILES;
  const [picked, setPicked] = useState<string | null>(list[0]?.id ?? null);

  return (
    <div className="w-[390px] shrink-0 min-h-screen bg-cream flex flex-col justify-center px-6 py-10 rounded-3xl border border-espresso/10">
      <div className="w-16 h-16 rounded-3xl bg-terracotta flex items-center justify-center shadow-float">
        <ShieldCheck className="w-8 h-8 text-cream" strokeWidth={2.2} />
      </div>
      <h1 className="font-display text-3xl font-semibold text-espresso mt-5 leading-tight">
        Who are we keeping safe today?
      </h1>
      <p className="text-sm text-espresso/60 mt-2 leading-relaxed">
        Pick a starting profile. Every verdict, warning and block in the app re-tunes to it — and you can switch anytime.
      </p>

      <div className="grid grid-cols-2 gap-2.5 mt-6">
        {list.map((p: any) => (
          <button
            key={p.id}
            onClick={() => {
              setPicked(p.id);
              setActiveProfile?.(p.id);
            }}
            className={`rounded-2xl border p-3.5 text-left transition-colors ${
              picked === p.id ? 'border-terracotta bg-terracotta/5' : 'border-espresso/10 bg-white/85'
            }`}
          >
            <Baby className={`w-[18px] h-[18px] ${p.kind === 'pregnancy' ? 'text-terracotta' : 'text-sage'}`} />
            <p className="text-xs font-bold text-espresso mt-1.5 leading-tight">{p.name}</p>
          </button>
        ))}
      </div>

      <button
        onClick={onDone}
        className="mt-8 w-full rounded-2xl py-4 text-sm font-bold flex items-center justify-center gap-2 bg-terracotta text-cream"
      >
        Enter with {list.find((p: any) => p.id === picked)?.name ?? 'a profile'} <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

function TabColumn({ tab, badge }: { tab: TabId; badge?: number }) {
  return (
    <div className="w-[390px] shrink-0 min-h-[844px] bg-cream relative rounded-3xl border border-espresso/10 overflow-hidden">
      <TopBar tab={tab} />
      <main className="pt-[76px] pb-24">
        {tab === 'scan' && <ScanOrderTab />}
        {tab === 'kitchen' && <KitchenTab />}
        {tab === 'eat' && <EatBuyTab />}
        {tab === 'health' && <HealthTab />}
      </main>
      <BottomNav active={tab} onChange={() => {}} badge={badge} />
    </div>
  );
}

function Shell() {
  const { cart } = useApp();
  const [showAllSideBySide, setShowAllSideBySide] = useState(true);
  const [onboarded, setOnboarded] = useState(false);
  const [tab, setTab] = useState<TabId>('scan');

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  if (showAllSideBySide) {
    return (
      <div className="min-h-screen bg-cream p-6 overflow-x-auto">
        <div className="mb-4 flex items-center gap-3">
          <button
            onClick={() => setShowAllSideBySide(false)}
            className="rounded-xl bg-terracotta text-cream px-3.5 py-2 text-xs font-bold"
          >
            Switch to Normal App Mode
          </button>
        </div>
        <div className="flex flex-row items-start gap-6 w-max">
          <Onboarding onDone={() => setShowAllSideBySide(false)} />
          <TabColumn tab="scan" badge={cart?.length || undefined} />
          <TabColumn tab="kitchen" badge={cart?.length || undefined} />
          <TabColumn tab="eat" badge={cart?.length || undefined} />
          <TabColumn tab="health" badge={cart?.length || undefined} />
        </div>
        <span className="hidden">{TABS.map((t) => t.id).join()}</span>
      </div>
    );
  }

  if (!onboarded) return <Onboarding onDone={() => setOnboarded(true)} />;

  return (
    <div className="min-h-screen bg-cream">
      <TopBar tab={tab} />
      <main className="pt-[76px]">
        {tab === 'scan' && <ScanOrderTab />}
        {tab === 'kitchen' && <KitchenTab />}
        {tab === 'eat' && <EatBuyTab />}
        {tab === 'health' && <HealthTab />}
      </main>
      <BottomNav active={tab} onChange={setTab} badge={cart?.length || undefined} />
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
