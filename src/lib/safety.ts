import type { Meal, ProfileKind, ScanResult, Verdict } from '@/lib/types';

export interface ContextSafety {
  verdict: Verdict;
  reason: string;
}

const PROFILE_FILTERS: ProfileKind[] = [
  'pregnancy',
  'diabetes',
  'high_bp',
  'kidney',
  'heart_health',
  'allergies',
];

export function normalizeAllergen(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function findAllergenMatches(labels: string[], allergies: string[]): string[] {
  return labels.filter((label) =>
    allergies.some((allergy) => {
      const normalizedLabel = normalizeAllergen(label);
      const normalizedAllergy = normalizeAllergen(allergy);
      return (
        normalizedLabel === normalizedAllergy ||
        normalizedLabel.includes(normalizedAllergy) ||
        normalizedAllergy.includes(normalizedLabel)
      );
    }),
  );
}

export function getSafetyContext(
  activeProfileKind: ProfileKind | undefined,
  filters: string[],
): ProfileKind | undefined {
  const filterContext = [...filters].reverse().find((filter) =>
    PROFILE_FILTERS.includes(filter as ProfileKind),
  );
  return (filterContext as ProfileKind | undefined) ?? activeProfileKind;
}

function nutritionValue(meal: Meal, key: string): number | null {
  const value = meal.nutrition[key];
  if (!value) return null;
  const match = value.replace(',', '').match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function getDiabetesSafety(meal: Meal): ContextSafety {
  const glycemicIndex = nutritionValue(meal, 'glycemic_index');
  const sugar = nutritionValue(meal, 'sugar');
  const warnings: string[] = [];

  if (glycemicIndex !== null && glycemicIndex >= 56) {
    warnings.push(`glycemic index ${glycemicIndex}`);
  }
  if (sugar !== null && sugar >= 10) {
    warnings.push(`${sugar}g sugar`);
  }

  if (warnings.length) {
    return {
      verdict: 'caution',
      reason: `${warnings.join(' + ')} — choose a smaller portion and pair with protein or fiber.`,
    };
  }

  return {
    verdict: 'safe',
    reason: `Lower glycemic choice${glycemicIndex !== null ? ` · GI ${glycemicIndex}` : ''}${sugar !== null ? ` · ${sugar}g sugar` : ''}.`,
  };
}

function getHeartHealthSafety(meal: Meal): ContextSafety {
  const sodium = nutritionValue(meal, 'sodium');
  const saturatedFat = nutritionValue(meal, 'saturated_fat');
  const warnings: string[] = [];

  if (sodium !== null && sodium >= 700) {
    warnings.push(`${sodium}mg sodium`);
  }
  if (saturatedFat !== null && saturatedFat >= 6) {
    warnings.push(`${saturatedFat}g saturated fat`);
  }

  if (warnings.length) {
    return {
      verdict: 'caution',
      reason: `${warnings.join(' + ')} — choose a smaller portion and limit added salt or rich toppings.`,
    };
  }

  return {
    verdict: 'safe',
    reason: `Heart-aware choice${sodium !== null ? ` · ${sodium}mg sodium` : ''}${saturatedFat !== null ? ` · ${saturatedFat}g saturated fat` : ''}.`,
  };
}

export function getContextSafety(meal: Meal, context?: ProfileKind): ContextSafety {
  if (context === 'diabetes') {
    return getDiabetesSafety(meal);
  }

  if (context === 'heart_health') {
    return getHeartHealthSafety(meal);
  }

  if (context === 'kidney' && meal.tags.includes('kidney_safe')) {
    const renalCaution = /spinach|sprout|feta|seed|leafy green/i.test(meal.ingredients);
    if (renalCaution) {
      return {
        verdict: 'caution',
        reason: 'Higher potassium and phosphorus from leafy greens, seeds and feta — keep to a renal-plan portion.',
      };
    }

    return {
      verdict: 'safe',
      reason: 'Tagged kidney-aware and prepared without a high-sodium finish.',
    };
  }

  if (context === 'pregnancy' && meal.risky_for_pregnancy) {
    return {
      verdict: 'avoid',
      reason: meal.risky_reason ?? 'This dish contains an ingredient that is not advised during pregnancy.',
    };
  }

  return {
    verdict: meal.verdict,
    reason: meal.verdict_reason,
  };
}

export function applyProfileScan(result: ScanResult, allergies: string[]): ScanResult {
  const matches = findAllergenMatches(result.allergens ?? [], allergies);
  if (!matches.length) return result;

  return {
    ...result,
    verdict: 'avoid',
    reason: `Contains ${matches.join(', ')} — matches an allergen in your active profile.`,
    detail: `${result.detail} Your active profile lists ${matches.join(', ')} as an allergen, so this item is blocked before it reaches checkout.`,
  };
}
