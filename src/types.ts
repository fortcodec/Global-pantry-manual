export type Region =
  | 'West African'
  | 'Asian'
  | 'European'
  | 'Latin American'
  | 'Middle Eastern';

export const NIGERIAN_TRIBES = ['Igbo', 'Hausa', 'Yoruba', 'Itsekiri', 'Etsako'] as const;
export type NigerianTribe = (typeof NIGERIAN_TRIBES)[number];

export type RoleType =
  | 'Footballer'
  | 'Gymnast'
  | 'Pregnant'
  | 'Desk Worker'
  | 'Manual Labor'
  | 'Student';

export type TrainingLoad = 'light' | 'moderate' | 'heavy';
export type BudgetTier = 'budget' | 'balanced' | 'flexible';
export type IngredientCategory =
  | 'produce'
  | 'protein'
  | 'grain'
  | 'legume'
  | 'dairy'
  | 'pantry'
  | 'spice';

export interface Ingredient {
  name: string;
  key: string;
  quantity: string;
  category: IngredientCategory;
  image?: string;
}

export interface RecipeStep {
  step: number;
  title: string;
  instruction: string;
  timerMinutes?: number;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle: string;
  region: Region;
  country?: 'Nigeria';
  tribe?: NigerianTribe;
  image: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Moderate';
  budgetTier: BudgetTier;
  mealType: 'breakfast' | 'lunch' | 'dinner';
  roles: RoleType[];
  dietaryTags: string[];
  allergens: string[];
  macros: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  foodSafety: {
    general: string;
    pregnancyNote: string;
    pregnancySafe: boolean;
  };
  ingredients: Ingredient[];
  steps: RecipeStep[];
}

export interface RecipeDataset {
  version: string;
  updatedAt: string;
  releaseNotes?: string;
  tribes?: Record<
    string,
    {
      name: string;
      region: string;
      path: string;
      count: number;
      version: string;
    }
  >;
  recipes: Recipe[];
}

export interface LicenseState {
  isActive: boolean;
  key: string;
  deviceId: string;
  activatedAt: string;
  mode: 'supabase' | 'demo';
  lastSyncedAt?: string;
}

export interface LifestyleProfile {
  role: RoleType;
  load: TrainingLoad;
  constraints: string[];
  budget: BudgetTier;
}

export interface DayPlan {
  day: string;
  focus: string;
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
}

export interface GroceryItem {
  key: string;
  name: string;
  category: IngredientCategory;
  occurrences: number;
  quantities: string[];
}
