import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import type {
  HealthProfile,
  Meal,
  Restaurant,
  KitchenItem,
  CartItem,
  Order,
  ScanEntry,
  DoctorNote,
} from '@/lib/types';

interface AppContextValue {
  profiles: HealthProfile[];
  activeProfile: HealthProfile | null;
  setActiveProfile: (id: string) => void;
  updateProfilePregnancy: (id: string, patch: { trimester?: string; craving_mode?: string }) => void;
  updateProfileAllergies: (id: string, allergies: string[]) => Promise<void>;
  meals: Meal[];
  restaurants: Restaurant[];
  kitchenItems: KitchenItem[];
  cart: CartItem[];
  orders: Order[];
  scans: ScanEntry[];
  notes: DoctorNote[];
  addToCart: (mealId: string) => Promise<void>;
  removeFromCart: (cartId: string) => Promise<void>;
  placeOrder: () => Promise<void>;
  advanceOrder: (orderId: string) => Promise<void>;
  saveRating: (orderId: string, taste: number, trust: number, packaging: number) => Promise<void>;
  saveScan: (entry: { code: string; product_name: string; verdict: string; reason: string }) => Promise<void>;
  saveToKitchen: (name: string, kind: string, hoursFromNow: number) => Promise<void>;
  removeKitchenItem: (id: string) => Promise<void>;
  saveNote: (body: string) => Promise<void>;
  submitFlag: (restaurantName: string, issue: string, detail: string) => Promise<void>;
  loading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<HealthProfile[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [kitchenItems, setKitchenItems] = useState<KitchenItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [scans, setScans] = useState<ScanEntry[]>([]);
  const [notes, setNotes] = useState<DoctorNote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [p, m, r, k, c, o, s, n] = await Promise.all([
        supabase.from('health_profiles').select('*').order('id'),
        supabase.from('meals').select('*').order('name'),
        supabase.from('restaurants').select('*').order('hygiene_rating', { ascending: false }),
        supabase.from('kitchen_items').select('*').order('expires_at'),
        supabase.from('cart_items').select('*, meal:meals(*)'),
        supabase.from('orders').select('*').order('placed_at', { ascending: false }).limit(1),
        supabase.from('scan_history').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('doctor_notes').select('*').order('created_at', { ascending: false }).limit(10),
      ]);
      if (p.data) setProfiles(p.data);
      if (m.data) setMeals(m.data);
      if (r.data) setRestaurants(r.data);
      if (k.data) setKitchenItems(k.data);
      if (c.data) setCart(c.data as CartItem[]);
      if (o.data) setOrders(o.data);
      if (s.data) setScans(s.data);
      if (n.data) setNotes(n.data);
      setLoading(false);
    })();
  }, []);

  const setActiveProfile = async (id: string) => {
    setProfiles((prev) => prev.map((p) => ({ ...p, is_active: p.id === id })));
    await supabase.from('health_profiles').update({ is_active: false }).neq('id', '');
    await supabase.from('health_profiles').update({ is_active: true }).eq('id', id);
  };

  const updateProfilePregnancy = async (
    id: string,
    patch: { trimester?: string; craving_mode?: string },
  ) => {
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    await supabase.from('health_profiles').update(patch).eq('id', id);
  };

  const updateProfileAllergies = async (id: string, allergies: string[]) => {
    const cleaned = allergies.map((allergy) => allergy.trim()).filter(Boolean);
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, allergies: cleaned } : p)));
    await supabase.from('health_profiles').update({ allergies: cleaned }).eq('id', id);
  };

  const addToCart = async (mealId: string) => {
    const existing = cart.find((c) => c.meal_id === mealId);
    if (existing) {
      await supabase.from('cart_items').update({ qty: existing.qty + 1 }).eq('id', existing.id);
      setCart((prev) =>
        prev.map((c) => (c.id === existing.id ? { ...c, qty: c.qty + 1 } : c)),
      );
    } else {
      const { data } = await supabase
        .from('cart_items')
        .insert({ meal_id: mealId, qty: 1 })
        .select('*, meal:meals(*)');
      if (data) setCart((prev) => [...prev, ...(data as CartItem[])]);
    }
  };

  const removeFromCart = async (cartId: string) => {
    await supabase.from('cart_items').delete().eq('id', cartId);
    setCart((prev) => prev.filter((c) => c.id !== cartId));
  };

  const placeOrder = async () => {
    if (!cart.length) return;
    const names = cart.map((c) => {
      const meal = Array.isArray(c.meal) ? c.meal[0] : c.meal;
      return meal ? `${meal.name}${c.qty > 1 ? ` x${c.qty}` : ''}` : '';
    });
    const { data } = await supabase
      .from('orders')
      .insert({
        meal_name: names.join(', '),
        stage: 1,
        hot_cold_verified: true,
        sealed_photo_url: 'https://images.pexels.com/photos/5425893/pexels-photo-5425893.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      })
      .select();
    if (data) setOrders((prev) => [...data, ...prev]);
    await supabase.from('cart_items').delete().neq('id', '');
    setCart([]);
  };

  const advanceOrder = async (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.stage >= 4) return;
    const next = order.stage + 1;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, stage: next } : o)));
    await supabase.from('orders').update({ stage: next }).eq('id', orderId);
  };

  const saveRating = async (orderId: string, taste: number, trust: number, packaging: number) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, rated_taste: taste, rated_trust: trust, rated_packaging: packaging } : o)),
    );
    await supabase
      .from('orders')
      .update({ rated_taste: taste, rated_trust: trust, rated_packaging: packaging })
      .eq('id', orderId);
    await supabase.from('split_ratings').insert({ order_id: orderId, taste, trust, packaging });
  };

  const saveScan = async (entry: { code: string; product_name: string; verdict: string; reason: string }) => {
    const { data } = await supabase.from('scan_history').insert(entry).select();
    if (data) setScans((prev) => [data[0], ...prev].slice(0, 5));
  };

  const saveToKitchen = async (name: string, kind: string, hoursFromNow: number) => {
    const { data } = await supabase
      .from('kitchen_items')
      .insert({
        name,
        kind,
        expires_at: new Date(Date.now() + hoursFromNow * 3600_000).toISOString(),
        total_shelf_hours: hoursFromNow,
      })
      .select();
    if (data) {
      setKitchenItems((prev) =>
        [...prev, ...data].sort(
          (a, b) => new Date(a.expires_at).getTime() - new Date(b.expires_at).getTime(),
        ),
      );
    }
  };

  const removeKitchenItem = async (id: string) => {
    await supabase.from('kitchen_items').delete().eq('id', id);
    setKitchenItems((prev) => prev.filter((k) => k.id !== id));
  };

  const saveNote = async (body: string) => {
    const { data } = await supabase.from('doctor_notes').insert({ body }).select();
    if (data) setNotes((prev) => [data[0], ...prev]);
  };

  const submitFlag = async (restaurantName: string, issue: string, detail: string) => {
    await supabase.from('flag_reports').insert({ restaurant_name: restaurantName, issue, detail });
  };

  const activeProfile = profiles.find((p) => p.is_active) ?? null;

  return (
    <AppContext.Provider
      value={{
        profiles,
        activeProfile,
        setActiveProfile,
        updateProfilePregnancy,
        updateProfileAllergies,
        meals,
        restaurants,
        kitchenItems,
        cart,
        orders,
        scans,
        notes,
        addToCart,
        removeFromCart,
        placeOrder,
        advanceOrder,
        saveRating,
        saveScan,
        saveToKitchen,
        removeKitchenItem,
        saveNote,
        submitFlag,
        loading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
