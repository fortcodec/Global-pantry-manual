import { useMemo, useState } from 'react';
import { CheckCircle2, Plus, Sparkles, X } from 'lucide-react';
import { matchRecipesToPantry } from '../lib/planner';
import type { Recipe } from '../types';

const QUICK_STAPLES = [
  'egusi',
  'palm oil',
  'okra',
  'crayfish',
  'stockfish',
  'spaghetti',
  'green peas',
  'carrots',
  'ugu/spinach',
  'locust beans (iru)',
  'plantain',
  'yam',
  'beans',
  'rice',
  'egg',
  'tomato',
  'onion',
  'bell pepper',
  'chicken',
  'beef',
  'garlic',
  'oil',
  'chickpeas',
  'lentils',
  'avocado',
  'lime',
  'lemon',
  'tofu',
  'salmon',
];

interface PantryMatchTabProps {
  recipes: Recipe[];
  ownedIngredients: string[];
  onChangeOwned: (next: string[]) => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

export function PantryMatchTab({
  recipes,
  ownedIngredients,
  onChangeOwned,
  onSelectRecipe,
}: PantryMatchTabProps) {
  const [inputValue, setInputValue] = useState('');

  const addIngredient = (raw: string) => {
    const cleaned = raw.trim().toLowerCase();
    if (!cleaned || ownedIngredients.includes(cleaned)) return;
    onChangeOwned([...ownedIngredients, cleaned]);
    setInputValue('');
  };

  const toggleIngredient = (key: string) => {
    if (ownedIngredients.includes(key)) {
      onChangeOwned(ownedIngredients.filter((item) => item !== key));
    } else {
      onChangeOwned([...ownedIngredients, key]);
    }
  };

  const results = useMemo(
    () => matchRecipesToPantry(recipes, ownedIngredients),
    [recipes, ownedIngredients]
  );

  const readyNow = results.filter((r) => r.matchPercent === 100);
  const almostThere = results.filter(
    (r) => r.matchPercent < 100 && r.missing.length <= 2
  );
  const otherMatches = results.filter(
    (r) => r.matchPercent < 100 && r.missing.length > 2
  );

  const renderCard = (entry: (typeof results)[number], badgeClass: string, label: string) => (
    <button
      key={entry.recipe.id}
      type="button"
      onClick={() => onSelectRecipe(entry.recipe)}
      className="w-full text-left rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 p-3.5 flex gap-3.5 shadow-sm hover:border-emerald-500 active:scale-[0.99] transition cursor-pointer"
    >
      <img
        src={entry.recipe.image}
        alt={entry.recipe.title}
        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-stone-200 dark:bg-slate-800"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${badgeClass}`}>
            {entry.matchPercent}% · {label}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            {entry.recipe.region}
          </span>
        </div>
        <h4 className="font-display font-bold text-base text-slate-900 dark:text-stone-100 mt-1 leading-snug truncate">
          {entry.recipe.title}
        </h4>
        {entry.missing.length === 0 ? (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mt-1.5 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            All ingredients on hand
          </p>
        ) : (
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              Missing:
            </span>
            {entry.missing.slice(0, 3).map((m) => (
              <span
                key={m}
                className="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-200/70 dark:border-amber-800/40"
              >
                {m}
              </span>
            ))}
            {entry.missing.length > 3 && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                +{entry.missing.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>
    </button>
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-stone-100">
          Pantry Match
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Tap or type what you already have to rank meals you can cook right now.
        </p>
      </div>

      {/* Add Ingredient Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addIngredient(inputValue);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add ingredient (e.g., spinach, yam)…"
          aria-label="Add pantry ingredient"
          className="flex-1 tap-target px-4 rounded-2xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 text-sm text-slate-900 dark:text-stone-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-sm"
        />
        <button
          type="submit"
          aria-label="Add ingredient"
          className="tap-target px-5 rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </form>

      {/* Active Selected Ingredients */}
      {ownedIngredients.length > 0 && (
        <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-800/40 p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
              In Your Kitchen ({ownedIngredients.length})
            </span>
            <button
              type="button"
              onClick={() => onChangeOwned([])}
              className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {ownedIngredients.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleIngredient(item)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-emerald-800 text-white text-xs font-semibold capitalize cursor-pointer"
              >
                {item}
                <X className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Pick Staples */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
          Quick-Pick Staples
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_STAPLES.map((staple) => {
            const selected = ownedIngredients.includes(staple);
            return (
              <button
                key={staple}
                type="button"
                onClick={() => toggleIngredient(staple)}
                className={`h-10 px-3.5 rounded-full text-xs font-semibold capitalize border transition cursor-pointer ${
                  selected
                    ? 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-400 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-[#172128] border-stone-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                }`}
              >
                {selected ? `✓ ${staple}` : staple}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {ownedIngredients.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#172128] border border-dashed border-stone-300 dark:border-slate-700 p-7 text-center">
          <Sparkles className="w-6 h-6 mx-auto text-amber-500 mb-2" />
          <p className="font-semibold text-slate-900 dark:text-stone-100">
            Select ingredients above to start matching
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            We will show Ready Now (100%) and Almost There meals with exact missing chips.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {readyNow.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-400">
                Ready Now (100%) · {readyNow.length}
              </h3>
              {readyNow.map((entry) =>
                renderCard(
                  entry,
                  'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200',
                  'Ready Now'
                )
              )}
            </section>
          )}

          {almostThere.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-sm font-bold text-amber-800 dark:text-amber-400">
                Almost There (missing 1–2 items) · {almostThere.length}
              </h3>
              {almostThere.map((entry) =>
                renderCard(
                  entry,
                  'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200',
                  `Missing ${entry.missing.length}`
                )
              )}
            </section>
          )}

          {otherMatches.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300">
                Partial Matches · {otherMatches.length}
              </h3>
              {otherMatches.map((entry) =>
                renderCard(
                  entry,
                  'bg-stone-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
                  `Missing ${entry.missing.length}`
                )
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
