export type Verdict = 'safe' | 'caution' | 'avoid';

export type ProfileKind =
  | 'pregnancy'
  | 'diabetes'
  | 'high_bp'
  | 'low_bp'
  | 'kidney'
  | 'heart_health'
  | 'infant'
  | 'allergies'
  | 'general';

export interface HealthProfile {
  id: string;
  name: string;
  kind: ProfileKind;
  allergies: string[];
  trimester: string | null;
  craving_mode: string | null;
  is_active: boolean;
}

export interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  prep_minutes: number;
  verdict: Verdict;
  verdict_reason: string;
  is_organic_verified: boolean;
  organic_claim_only: boolean;
  allergens: string[];
  tags: string[];
  risky_for_pregnancy: boolean;
  risky_reason: string | null;
  ingredients: string;
  nutrition: Record<string, string>;
  farm_name: string | null;
  farm_location: string | null;
  harvest_date: string | null;
  stock: number;
  image_url: string;
  restaurant_name: string;
  category: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  hygiene_rating: number;
  hygiene_valid_until: string;
  organic_status: 'verified' | 'claim_only' | 'none';
  flagged: boolean;
  image_url: string;
  location: string;
}

export interface KitchenItem {
  id: string;
  name: string;
  kind: 'grocery' | 'leftover';
  expires_at: string;
  total_shelf_hours: number;
  added_at: string;
}

export interface CartItem {
  id: string;
  qty: number;
  meal_id: string;
  meal: Meal | Meal[];
}

export interface Order {
  id: string;
  meal_name: string;
  stage: number;
  hot_cold_verified: boolean;
  sealed_photo_url: string | null;
  placed_at: string;
  rated_taste: number | null;
  rated_trust: number | null;
  rated_packaging: number | null;
}

export interface ScanEntry {
  id: string;
  code: string;
  product_name: string;
  verdict: Verdict;
  reason: string;
  created_at: string;
}

export interface DoctorNote {
  id: string;
  body: string;
  created_at: string;
}

export const ORDER_STAGES = ['Ordered', 'Prepping', 'Sealed', 'On the Way'] as const;

export interface ScanResult {
  productName: string;
  code: string;
  verdict: Verdict;
  reason: string;
  detail: string;
  allergens?: string[];
}

export const SCAN_CATALOG: Record<string, ScanResult> = {
  BARCODE: {
    productName: 'Cold-Pressed Orange Juice (750ml)',
    code: '8901234567890',
    verdict: 'caution',
    reason: 'Unpasteurized — boil before drinking during pregnancy.',
    detail:
      'Label shows "not pasteurized". Raw juice can carry E. coli and salmonella; unsafe for pregnancy, infant and low-immunity profiles unless heated.',
    allergens: [],
  },
  'PLASTIC #1': {
    productName: 'PET Water Bottle',
    code: 'Plastic #1 (PET)',
    verdict: 'safe',
    reason: 'Single-use PET is food-safe; do not refill or reuse.',
    detail:
      'PET is intended for one-time use. Reuse causes micro-cracking and bacterial growth. Recycle after use; keep away from heat.',
  },
  'PLASTIC #7': {
    productName: 'Polycarbonate Container',
    code: 'Plastic #7 (PC/Other)',
    verdict: 'avoid',
    reason: 'May leach BPA — never microwave or store hot food.',
    detail:
      'Code 7 is a mixed category that includes polycarbonate, which can release BPA when heated or scratched. Avoid for infant milk, reheating and oily foods.',
    allergens: [],
  },
  LABEL: {
    productName: 'Imported Soft Cheese Brie',
    code: 'Ingredient label',
    verdict: 'avoid',
    reason: 'Soft ripened cheese — likely unpasteurized, listeria risk.',
    detail:
      'Ingredient list shows "raw milk brie, surface ripened". Soft mold-ripened cheeses from raw milk carry listeria monocytogenes and are blocked in Pregnancy and Infant profiles.',
    allergens: ['Dairy'],
  },
};
