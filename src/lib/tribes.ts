import type {
  IngredientCategory,
  NigerianTribe,
  Recipe,
  RecipeStep,
  RoleType,
} from '../types';

const TRIBE_CATALOGS: Array<{ tribe: NigerianTribe; file: string }> = [
  { tribe: 'Igbo', file: 'igbo' },
  { tribe: 'Hausa', file: 'hausa' },
  { tribe: 'Yoruba', file: 'yoruba' },
  { tribe: 'Itsekiri', file: 'itsekiri' },
  { tribe: 'Etsako', file: 'etsako' },
];

export const DEMO_TRIBE_RECIPE_IDS: Record<NigerianTribe, string> = {
  Igbo: 'igbo-ofe-onugbu',
  Hausa: 'hausa-miyan-kuka',
  Yoruba: 'yoruba-ewedu-soup',
  Itsekiri: 'itsekiri-banga-soup',
  Etsako: 'etsako-08',
};

const ALL_ROLES: RoleType[] = [
  'Footballer',
  'Gymnast',
  'Pregnant',
  'Desk Worker',
  'Manual Labor',
  'Student',
];

const TRIBE_IMAGES: Record<NigerianTribe, string> = {
  Igbo: '/images/egusi-soup.svg',
  Hausa: '/images/okra-soup.svg',
  Yoruba: '/images/efo-riro.svg',
  Itsekiri: '/images/okra-soup.svg',
  Etsako: '/images/yam-egg-sauce.jpg',
};

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${label} must be an object.`);
  }
  return value as Record<string, unknown>;
}

function requiredText(record: Record<string, unknown>, key: string, label: string): string {
  const value = record[key];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${label} is missing ${key}.`);
  }
  return value.trim();
}

function optionalText(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key];
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function parseMinutes(value: unknown, label: string): number {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.round(value);
  }
  if (typeof value === 'string') {
    const match = value.match(/\d+/);
    if (match) return Number(match[0]);
  }
  throw new Error(`${label} has an invalid cooking time.`);
}

function requiredNumber(record: Record<string, unknown>, key: string, label: string): number {
  const value = record[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${label} is missing a valid ${key} value.`);
  }
  return value;
}

function normalizeCategory(value: unknown): IngredientCategory {
  const category = typeof value === 'string' ? value.toLowerCase() : '';
  if (/produce|vegetable|fruit|leaf|herb/.test(category)) return 'produce';
  if (/protein|meat|fish|seafood|egg/.test(category)) return 'protein';
  if (/grain|starch|tuber|yam|rice|cassava|flour/.test(category)) return 'grain';
  if (/legume|bean|nut|pea/.test(category)) return 'legume';
  if (/dairy|milk/.test(category)) return 'dairy';
  if (/spice|season/.test(category)) return 'spice';
  return 'pantry';
}

function normalizeRole(value: unknown): value is RoleType {
  return ALL_ROLES.includes(value as RoleType);
}

function normalizeSteps(
  record: Record<string, unknown>,
  label: string
): RecipeStep[] {
  const rawSteps = Array.isArray(record.steps) ? record.steps : record.instructions;
  if (!Array.isArray(rawSteps) || rawSteps.length === 0) {
    throw new Error(`${label} has no preparation steps.`);
  }

  return rawSteps.map((rawStep, index) => {
    if (typeof rawStep === 'string') {
      return { step: index + 1, title: `Step ${index + 1}`, instruction: rawStep };
    }
    const step = asRecord(rawStep, `${label} step ${index + 1}`);
    return {
      step: typeof step.step === 'number' ? step.step : index + 1,
      title: optionalText(step, 'title') ?? `Step ${index + 1}`,
      instruction: requiredText(step, 'instruction', `${label} step ${index + 1}`),
      ...(typeof step.timerMinutes === 'number' ? { timerMinutes: step.timerMinutes } : {}),
    };
  });
}

function normalizeTribeRecipe(value: unknown, tribe: NigerianTribe): Recipe {
  const record = asRecord(value, `${tribe} recipe`);
  const label = requiredText(record, 'title', `${tribe} recipe`);
  const id = requiredText(record, 'id', label);
  const rawMacros = asRecord(record.macros, label);
  const rawIngredients = record.ingredients;
  if (!Array.isArray(rawIngredients) || rawIngredients.length === 0) {
    throw new Error(`${label} has no ingredients.`);
  }

  const ingredients = rawIngredients.map((value, index) => {
    const ingredient = asRecord(value, `${label} ingredient ${index + 1}`);
    const name = requiredText(ingredient, 'name', `${label} ingredient ${index + 1}`);
    const key = optionalText(ingredient, 'key') ?? name.toLowerCase();
    const quantity = optionalText(ingredient, 'quantity') ?? 'As needed';
    return {
      name,
      key,
      quantity,
      category: normalizeCategory(ingredient.category),
    };
  });

  const rawAllergens = Array.isArray(record.allergens) ? record.allergens : [];
  const allergens = rawAllergens.filter((item): item is string => typeof item === 'string');
  const rawTags = Array.isArray(record.dietaryTags) ? record.dietaryTags : [];
  const dietaryTags = rawTags.filter((item): item is string => typeof item === 'string');
  const rawRoles = Array.isArray(record.roles) ? record.roles : [];
  const roles = rawRoles.filter(normalizeRole);
  const rawFoodSafety = record.foodSafety ? asRecord(record.foodSafety, `${label} food safety`) : {};
  const category = optionalText(record, 'category') ?? '';
  const subtitle =
    optionalText(record, 'subtitle') ??
    `${tribe} ${category ? `${category.toLowerCase()} · ` : ''}Nigerian delicacy`;
  const macros = {
    calories: requiredNumber(rawMacros, 'calories', label),
    protein: requiredNumber(rawMacros, 'protein', label),
    carbs: requiredNumber(rawMacros, 'carbs', label),
    fat: requiredNumber(rawMacros, 'fat', label),
    fiber: requiredNumber(rawMacros, 'fiber', label),
  };
  const rawDifficulty = optionalText(record, 'difficulty');
  const rawMealType = optionalText(record, 'mealType');
  const rawBudgetTier = optionalText(record, 'budgetTier');

  return {
    id,
    title: label,
    subtitle,
    region: 'West African',
    country: 'Nigeria',
    tribe,
    image: optionalText(record, 'image') ?? TRIBE_IMAGES[tribe],
    prepMinutes: parseMinutes(record.prepMinutes ?? record.prepTime, label),
    cookMinutes: parseMinutes(record.cookMinutes ?? record.cookTime, label),
    servings:
      typeof record.servings === 'number' && Number.isFinite(record.servings)
        ? record.servings
        : 4,
    difficulty: rawDifficulty === 'Moderate' ? 'Moderate' : 'Easy',
    budgetTier:
      rawBudgetTier === 'budget' || rawBudgetTier === 'flexible'
        ? rawBudgetTier
        : 'balanced',
    mealType:
      rawMealType === 'breakfast' || rawMealType === 'lunch' || rawMealType === 'dinner'
        ? rawMealType
        : /drink|snack/i.test(`${label} ${category}`)
          ? 'breakfast'
          : 'dinner',
    roles: roles.length > 0 ? roles : ALL_ROLES,
    dietaryTags,
    allergens,
    macros,
    foodSafety: {
      general:
        optionalText(rawFoodSafety, 'general') ??
        'Wash produce and cook all ingredients thoroughly before serving.',
      pregnancyNote:
        optionalText(rawFoodSafety, 'pregnancyNote') ??
        optionalText(record, 'pregnancySafetyNote') ??
        'Cook all ingredients thoroughly and check for personal food allergies.',
      pregnancySafe: rawFoodSafety.pregnancySafe === true,
    },
    ingredients,
    steps: normalizeSteps(record, label),
  };
}

export async function fetchNigerianTribeRecipes(): Promise<Recipe[]> {
  const catalogs = await Promise.all(
    TRIBE_CATALOGS.map(async ({ tribe, file }) => {
      const response = await fetch(`/data/tribes/${file}.json`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Could not load ${tribe} recipes (HTTP ${response.status}).`);
      }

      const catalog = asRecord(await response.json(), `${tribe} recipe catalog`);
      if (catalog.tribe !== tribe || !Array.isArray(catalog.recipes)) {
        throw new Error(`${tribe} recipe catalog has an invalid format.`);
      }
      return catalog.recipes.map((recipe) => normalizeTribeRecipe(recipe, tribe));
    })
  );

  const recipes = catalogs.flat();
  const missingDemoMeals = Object.entries(DEMO_TRIBE_RECIPE_IDS).filter(([tribe, id]) =>
    !recipes.some((recipe) => recipe.id === id && recipe.tribe === tribe)
  );
  if (missingDemoMeals.length > 0) {
    throw new Error(
      `Missing demo recipe data for ${missingDemoMeals.map(([tribe]) => tribe).join(', ')}.`
    );
  }
  return recipes;
}

export function getDemoTribeRecipes(recipes: Recipe[]): Recipe[] {
  return Object.values(DEMO_TRIBE_RECIPE_IDS).flatMap((id) => {
    const recipe = recipes.find((item) => item.id === id);
    return recipe ? [recipe] : [];
  });
}
