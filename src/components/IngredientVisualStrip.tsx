import { useState } from 'react';
import {
  Bean,
  Beef,
  Droplets,
  Flame,
  Leaf,
  Milk,
  Wheat,
} from 'lucide-react';
import type { Ingredient, IngredientCategory } from '../types';

const CATEGORY_STYLE: Record<
  IngredientCategory,
  { bg: string; iconColor: string; Icon: typeof Leaf }
> = {
  produce: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/40',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    Icon: Leaf,
  },
  protein: {
    bg: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/40',
    iconColor: 'text-rose-700 dark:text-rose-300',
    Icon: Beef,
  },
  grain: {
    bg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/40',
    iconColor: 'text-amber-700 dark:text-amber-300',
    Icon: Wheat,
  },
  legume: {
    bg: 'bg-orange-50 dark:bg-orange-950/50 border-orange-200/70 dark:border-orange-800/40',
    iconColor: 'text-orange-700 dark:text-orange-300',
    Icon: Bean,
  },
  dairy: {
    bg: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/70 dark:border-sky-800/40',
    iconColor: 'text-sky-700 dark:text-sky-300',
    Icon: Milk,
  },
  pantry: {
    bg: 'bg-stone-100 dark:bg-slate-800 border-stone-200/80 dark:border-slate-700',
    iconColor: 'text-stone-700 dark:text-slate-300',
    Icon: Droplets,
  },
  spice: {
    bg: 'bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200/80 dark:border-yellow-800/40',
    iconColor: 'text-yellow-700 dark:text-yellow-300',
    Icon: Flame,
  },
};

function IngredientThumb({ ingredient }: { ingredient: Ingredient }) {
  const [imgFailed, setImgFailed] = useState(false);
  const style = CATEGORY_STYLE[ingredient.category];
  const Icon = style.Icon;

  return (
    <div className="shrink-0 w-[108px] rounded-2xl bg-white dark:bg-[#1b2730] border border-stone-200/80 dark:border-slate-700/80 p-2.5 flex flex-col items-center text-center shadow-sm">
      <div
        className={`w-14 h-14 rounded-xl border flex items-center justify-center overflow-hidden mb-2 ${style.bg}`}
      >
        {ingredient.image && !imgFailed ? (
          <img
            src={ingredient.image}
            alt={ingredient.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon className={`w-6 h-6 ${style.iconColor}`} strokeWidth={1.9} />
        )}
      </div>
      <span className="text-xs font-semibold leading-tight text-slate-900 dark:text-stone-100 line-clamp-2">
        {ingredient.name}
      </span>
      <span className="mt-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-400 line-clamp-1">
        {ingredient.quantity}
      </span>
    </div>
  );
}

export function IngredientVisualStrip({ ingredients }: { ingredients: Ingredient[] }) {
  return (
    <div className="-mx-5 px-5 overflow-x-auto no-scrollbar">
      <div className="flex gap-2.5 pb-2">
        {ingredients.map((ing) => (
          <IngredientThumb key={`${ing.key}-${ing.name}`} ingredient={ing} />
        ))}
      </div>
    </div>
  );
}
