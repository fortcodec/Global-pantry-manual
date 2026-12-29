import { useMemo, useState } from 'react';
import { Clock, Search, X } from 'lucide-react';
import { NIGERIAN_TRIBES, type NigerianTribe, type Recipe } from '../types';
import { getDemoTribeRecipes } from '../lib/tribes';

const FILTERS: Array<'All' | NigerianTribe> = [
  'All',
  ...NIGERIAN_TRIBES,
];

interface GlobalKitchenTabProps {
  recipes: Recipe[];
  mode: 'supabase' | 'demo';
  loadingTribeRecipes: boolean;
  tribeRecipesError: string | null;
  onSelectRecipe: (recipe: Recipe) => void;
}

export function GlobalKitchenTab({
  recipes,
  mode,
  loadingTribeRecipes,
  tribeRecipesError,
  onSelectRecipe,
}: GlobalKitchenTabProps) {
  const [query, setQuery] = useState('');
  const [activeTribe, setActiveTribe] = useState<'All' | NigerianTribe>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const nigerianRecipes =
      mode === 'demo' ? getDemoTribeRecipes(recipes) : recipes;
    return nigerianRecipes.filter((r) => {
      if (r.country !== 'Nigeria') return false;
      if (activeTribe !== 'All' && r.tribe !== activeTribe) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        (r.tribe ?? 'Nigeria').toLowerCase().includes(q) ||
        r.dietaryTags.some((t) => t.toLowerCase().includes(q)) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [recipes, query, activeTribe, mode]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-stone-100">
          Nigerian Kitchen
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Explore nourishing delicacies from across Nigeria.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search meals, tribes, staples…"
          aria-label="Search recipes"
          className="w-full tap-target pl-12 pr-11 rounded-2xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 text-sm text-slate-900 dark:text-stone-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition duration-150 active:scale-[0.98] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Region Filter Strip */}
      <div className="-mx-4 px-4 overflow-x-auto no-scrollbar scroll-smooth">
        <div className="flex gap-2 pb-1">
          {FILTERS.map((tribe) => {
            const active = activeTribe === tribe;
            return (
              <button
                key={tribe}
                type="button"
                onClick={() => setActiveTribe(tribe)}
                className={`shrink-0 h-11 px-4 rounded-full text-sm font-semibold transition duration-150 active:scale-[0.98] cursor-pointer ${
                  active
                    ? 'bg-emerald-800 text-white shadow-sm'
                    : 'bg-white dark:bg-[#172128] text-slate-700 dark:text-slate-300 border border-stone-200 dark:border-slate-700 hover:border-emerald-500'
                }`}
              >
                {tribe}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipe Cards */}
      {tribeRecipesError ? (
        <div className="rounded-3xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-8 text-center">
          <p className="font-semibold text-rose-900 dark:text-rose-200">
            Nigerian recipes could not be loaded
          </p>
          <p className="text-sm text-rose-800 dark:text-rose-300 mt-1">{tribeRecipesError}</p>
        </div>
      ) : loadingTribeRecipes ? (
        <div className="rounded-3xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 p-8 text-center">
          <p className="font-semibold text-slate-800 dark:text-stone-100">
            Loading Nigerian delicacies…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 p-8 text-center">
          <p className="font-semibold text-slate-800 dark:text-stone-100">No recipes match</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing your search or choosing another tribe.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((recipe) => (
            <button
              key={recipe.id}
              type="button"
              onClick={() => onSelectRecipe(recipe)}
              className="group text-left rounded-3xl overflow-hidden bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md transition duration-150 active:scale-[0.98] flex flex-col cursor-pointer"
            >
              <div className="relative h-44 w-full overflow-hidden bg-stone-200 dark:bg-slate-800">
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/92 dark:bg-slate-900/90 text-slate-900 dark:text-stone-100 backdrop-blur-sm">
                  {recipe.tribe ?? 'Nigeria'}
                </span>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/65 text-white backdrop-blur-sm">
                  <Clock className="w-3 h-3" />
                  {recipe.prepMinutes + recipe.cookMinutes}m
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-display text-lg font-bold leading-snug text-slate-900 dark:text-stone-100">
                  {recipe.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2 flex-1">
                  {recipe.subtitle}
                </p>

                <div className="mt-3 pt-3 border-t border-stone-100 dark:border-slate-700/60 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-400">
                    {recipe.macros.protein}g protein · {recipe.macros.calories} kcal
                  </span>
                  <span className="capitalize text-slate-500 dark:text-slate-400">
                    {recipe.difficulty}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
