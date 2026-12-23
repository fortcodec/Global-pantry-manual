import type { DayPlan, GroceryItem, LifestyleProfile, Recipe } from '../types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const ROLE_FOCUS: Record<LifestyleProfile['role'], string[]> = {
  Footballer: [
    'High-carb match prep',
    'Protein recovery',
    'Glycogen reload',
    'Light agility fuel',
    'Pre-match energy',
    'Post-match repair',
    'Active rest balance',
  ],
  Gymnast: [
    'Lean power & agility',
    'Anti-inflammatory fuel',
    'Steady core energy',
    'Recovery & iron focus',
    'Precision light meals',
    'Weekend strength fuel',
    'Mobility rest day',
  ],
  Pregnant: [
    'Folate & iron support',
    'Omega-3 & fully cooked',
    'Gentle steady energy',
    'Calcium & fiber focus',
    'Iron + Vitamin C pairing',
    'Balanced nourishment',
    'Comfort & hydration',
  ],
  'Desk Worker': [
    'Brain-food focus',
    'Low-crash steady lunch',
    'Quick weeknight reset',
    'Omega-3 clarity',
    'Light colorful finish',
    'Batch-friendly prep',
    'Restorative comfort',
  ],
  'Manual Labor': [
    'Sustained shift fuel',
    'Hearty iron recovery',
    'High-calorie stamina',
    'Double-shift durability',
    'High-protein repair',
    'Slow-release carbs',
    'Recharge & batch cook',
  ],
  Student: [
    'Budget pantry starter',
    'Fast 20-min study fuel',
    'No-fuss batch bowl',
    'Brain & wallet balance',
    'One-pan Friday ease',
    'Weekend cook-up',
    'Low-cost reset',
  ],
};

function matchesConstraints(recipe: Recipe, constraints: string[]): boolean {
  for (const c of constraints) {
    if (c === 'Vegetarian' && !recipe.dietaryTags.includes('Vegetarian')) return false;
    if (c === 'Gluten-Free' && !recipe.dietaryTags.includes('Gluten-Free')) return false;
    if (c === 'Dairy-Free' && !recipe.dietaryTags.includes('Dairy-Free')) return false;
    if (c === 'Nut-Free' && recipe.allergens.includes('Nuts')) return false;
    if (c === 'Egg-Free' && recipe.allergens.includes('Eggs')) return false;
    if (c === 'Fish-Free' && recipe.allergens.includes('Fish')) return false;
    if (c === 'Soy-Free' && recipe.allergens.includes('Soy')) return false;
  }
  return true;
}

function scoreRecipe(recipe: Recipe, profile: LifestyleProfile): number {
  let score = 0;
  if (recipe.roles.includes(profile.role)) score += 6;
  if (profile.role === 'Pregnant' && recipe.foodSafety.pregnancySafe) score += 3;
  if (profile.budget === 'budget' && recipe.budgetTier === 'budget') score += 4;
  if (profile.budget === 'balanced' && recipe.budgetTier !== 'flexible') score += 2;
  if (profile.budget === 'flexible') score += 1;

  if (profile.load === 'heavy' && recipe.macros.calories >= 500) score += 3;
  if (profile.load === 'light' && recipe.macros.calories <= 500) score += 3;
  if (profile.load === 'moderate') score += 2;

  return score;
}

export function generateTimetable(recipes: Recipe[], profile: LifestyleProfile): {
  days: DayPlan[];
  groceryList: GroceryItem[];
  relaxedConstraints: boolean;
} {
  let pool = recipes.filter((r) => matchesConstraints(r, profile.constraints));
  let relaxedConstraints = false;

  if (pool.length < 3) {
    pool = [...recipes];
    relaxedConstraints = true;
  }

  const ranked = [...pool].sort((a, b) => scoreRecipe(b, profile) - scoreRecipe(a, profile));

  const breakfasts = ranked.filter((r) => r.mealType === 'breakfast');
  const lunches = ranked.filter((r) => r.mealType === 'lunch');
  const dinners = ranked.filter((r) => r.mealType === 'dinner');

  const pick = (preferred: Recipe[], fallback: Recipe[], idx: number): Recipe => {
    const list = preferred.length > 0 ? preferred : fallback;
    return list[idx % list.length];
  };

  const days: DayPlan[] = DAYS.map((day, idx) => {
    const breakfast = pick(breakfasts, ranked, idx);
    const lunch = pick(lunches, ranked, idx);
    const dinner = pick(dinners, ranked, idx + 1);
    return {
      day,
      focus: ROLE_FOCUS[profile.role][idx],
      breakfast,
      lunch,
      dinner,
    };
  });

  // Compile unique weekly grocery checklist
  const map = new Map<string, GroceryItem>();
  days.forEach((d) => {
    [d.breakfast, d.lunch, d.dinner].forEach((recipe) => {
      recipe.ingredients.forEach((ing) => {
        const existing = map.get(ing.key);
        if (existing) {
          existing.occurrences += 1;
          if (!existing.quantities.includes(ing.quantity)) {
            existing.quantities.push(ing.quantity);
          }
        } else {
          map.set(ing.key, {
            key: ing.key,
            name: ing.name,
            category: ing.category,
            occurrences: 1,
            quantities: [ing.quantity],
          });
        }
      });
    });
  });

  const groceryList = Array.from(map.values()).sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.name.localeCompare(b.name);
  });

  return { days, groceryList, relaxedConstraints };
}

export interface PantryMatchResult {
  recipe: Recipe;
  matchPercent: number;
  matched: string[];
  missing: string[];
}

function expandIngredientTokens(raw: string): string[] {
  return raw
    .toLowerCase()
    .split(/[/()]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

export function matchRecipesToPantry(
  recipes: Recipe[],
  ownedKeys: string[]
): PantryMatchResult[] {
  const normalizedOwned = Array.from(
    new Set(ownedKeys.map((k) => k.trim().toLowerCase()).filter(Boolean))
  );
  if (normalizedOwned.length === 0) return [];

  const ownedTokens = normalizedOwned.flatMap((o) => expandIngredientTokens(o));

  return recipes
    .map((recipe) => {
      const matched: string[] = [];
      const missing: string[] = [];

      recipe.ingredients.forEach((ing) => {
        const keyTokens = expandIngredientTokens(ing.key);
        const nameLower = ing.name.toLowerCase();
        const isHit = ownedTokens.some(
          (token) =>
            keyTokens.some((kt) => kt === token || kt.includes(token) || token.includes(kt)) ||
            nameLower.includes(token)
        );
        if (isHit) {
          matched.push(ing.name);
        } else {
          missing.push(ing.name);
        }
      });

      const matchPercent = Math.round((matched.length / Math.max(1, recipe.ingredients.length)) * 100);
      return { recipe, matchPercent, matched, missing };
    })
    .filter((entry) => entry.matched.length > 0)
    .sort((a, b) => {
      if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
      return a.missing.length - b.missing.length;
    });
}
