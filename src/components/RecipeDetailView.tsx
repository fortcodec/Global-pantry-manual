import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Baby,
  Check,
  Clock,
  Flame,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { Recipe } from '../types';
import { IngredientVisualStrip } from './IngredientVisualStrip';

interface RecipeDetailViewProps {
  recipe: Recipe;
  onClose: () => void;
}

export function RecipeDetailView({ recipe, onClose }: RecipeDetailViewProps) {
  const storageKey = `gp_steps_${recipe.id}`;
  const [checkedSteps, setCheckedSteps] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedSteps));
    } catch {
      // Ignore storage errors
    }
  }, [checkedSteps, storageKey]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const toggleStep = (stepNum: number) => {
    setCheckedSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((n) => n !== stepNum) : [...prev, stepNum]
    );
  };

  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;
  const progressPct = Math.round((checkedSteps.length / Math.max(1, recipe.steps.length)) * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#faf6ee] dark:bg-[#0f171c] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={recipe.title}
    >
      <div className="max-w-2xl mx-auto pb-20">
        {/* Hero Image Header */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-stone-200 dark:bg-slate-800">
          <img
            src={recipe.image}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Back to recipes"
            className="absolute top-4 left-4 w-12 h-12 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-900 dark:text-stone-100 backdrop-blur-md flex items-center justify-center shadow-lg active:scale-95 transition cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-700/90 backdrop-blur-sm mb-2">
              {recipe.tribe ?? (recipe.country === 'Nigeria' ? 'Nigeria' : recipe.region)}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {recipe.title}
            </h2>
          </div>
        </div>

        <div className="px-5 pt-5 space-y-6">
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {recipe.subtitle}
          </p>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 p-3 text-center">
              <Clock className="w-4 h-4 mx-auto text-emerald-700 dark:text-emerald-400 mb-1" />
              <div className="text-sm font-bold text-slate-900 dark:text-stone-100">
                {totalMinutes} min
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {recipe.prepMinutes}p · {recipe.cookMinutes}c
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 p-3 text-center">
              <Flame className="w-4 h-4 mx-auto text-amber-600 dark:text-amber-400 mb-1" />
              <div className="text-sm font-bold text-slate-900 dark:text-stone-100">
                {recipe.difficulty}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {recipe.budgetTier} tier
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 p-3 text-center">
              <Users className="w-4 h-4 mx-auto text-emerald-700 dark:text-emerald-400 mb-1" />
              <div className="text-sm font-bold text-slate-900 dark:text-stone-100">
                {recipe.servings} serv
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                {recipe.mealType}
              </div>
            </div>
          </div>

          {/* Macro Estimates */}
          <section className="rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Macro Estimates (per serving)
            </h3>
            <div className="grid grid-cols-5 gap-2 text-center">
              <div>
                <div className="text-base font-bold text-slate-900 dark:text-stone-100">
                  {recipe.macros.calories}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">kcal</div>
              </div>
              <div>
                <div className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {recipe.macros.protein}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Protein</div>
              </div>
              <div>
                <div className="text-base font-bold text-amber-700 dark:text-amber-400">
                  {recipe.macros.carbs}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Carbs</div>
              </div>
              <div>
                <div className="text-base font-bold text-slate-900 dark:text-stone-100">
                  {recipe.macros.fat}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Fat</div>
              </div>
              <div>
                <div className="text-base font-bold text-slate-900 dark:text-stone-100">
                  {recipe.macros.fiber}g
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Fiber</div>
              </div>
            </div>
          </section>

          {/* Allergen Tags */}
          <div className="flex flex-wrap items-center gap-2">
            {recipe.allergens.length === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/40">
                <ShieldCheck className="w-3.5 h-3.5" />
                Top-Allergen Free
              </span>
            ) : (
              recipe.allergens.map((allergen) => (
                <span
                  key={allergen}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border border-rose-200/80 dark:border-rose-900/50"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Contains {allergen}
                </span>
              ))
            )}
            {recipe.dietaryTags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="text-xs font-medium px-2.5 py-1.5 rounded-full bg-stone-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Food Safety & Pregnancy Note */}
          <section className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/90 dark:border-amber-800/40 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-sm">
              <Baby className="w-4 h-4 shrink-0" />
              <span>Pregnancy &amp; Food Safety Notes</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-amber-950/90 dark:text-amber-100/90">
              {recipe.foodSafety.pregnancyNote}
            </p>
            <p className="text-xs leading-relaxed text-amber-900/75 dark:text-amber-200/75 pt-1 border-t border-amber-200/70 dark:border-amber-800/40">
              <strong className="font-semibold">Kitchen safety:</strong> {recipe.foodSafety.general}
            </p>
          </section>

          {/* Horizontal Ingredient Visual Strip */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-stone-100">
                Ingredients
              </h3>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {recipe.ingredients.length} items · Swipe strip
              </span>
            </div>
            <IngredientVisualStrip ingredients={recipe.ingredients} />
          </section>

          {/* Step-by-step Instructions */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-stone-100">
                  Cooking Steps
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tap each step to track progress ({checkedSteps.length}/{recipe.steps.length})
                </p>
              </div>
              {checkedSteps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedSteps([])}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 px-3 py-2 rounded-xl bg-stone-100 dark:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>

            {/* Progress Bar */}
            <div className="h-2 rounded-full bg-stone-200 dark:bg-slate-800 overflow-hidden mb-4">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ol className="space-y-3">
              {recipe.steps.map((s) => {
                const done = checkedSteps.includes(s.step);
                return (
                  <li key={s.step}>
                    <button
                      type="button"
                      onClick={() => toggleStep(s.step)}
                      className={`w-full text-left tap-target rounded-2xl p-4 border transition flex items-start gap-3.5 cursor-pointer active:scale-[0.99] ${
                        done
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-300/80 dark:border-emerald-800/60'
                          : 'bg-white dark:bg-[#172128] border-stone-200/80 dark:border-slate-700/80 hover:border-emerald-400'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm font-bold transition mt-0.5 ${
                          done
                            ? 'bg-emerald-700 text-white'
                            : 'bg-stone-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : s.step}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-semibold text-sm sm:text-base ${
                              done
                                ? 'line-through text-emerald-900/70 dark:text-emerald-200/70'
                                : 'text-slate-900 dark:text-stone-100'
                            }`}
                          >
                            {s.title}
                          </span>
                          {s.timerMinutes && (
                            <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100/90 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300">
                              {s.timerMinutes}m
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-1 text-sm leading-relaxed ${
                            done
                              ? 'text-emerald-900/60 dark:text-emerald-200/60'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {s.instruction}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
