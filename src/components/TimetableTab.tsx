import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronRight,
  Info,
  RefreshCw,
  ShoppingBasket,
} from 'lucide-react';
import { generateTimetable } from '../lib/planner';
import type {
  BudgetTier,
  LifestyleProfile,
  Recipe,
  RoleType,
  TrainingLoad,
} from '../types';

const ROLES: RoleType[] = [
  'Footballer',
  'Gymnast',
  'Pregnant',
  'Desk Worker',
  'Manual Labor',
  'Student',
];

const LOADS: { id: TrainingLoad; label: string; hint: string }[] = [
  { id: 'light', label: 'Light', hint: 'Low-impact or desk day' },
  { id: 'moderate', label: 'Moderate', hint: 'Active daily routine' },
  { id: 'heavy', label: 'Heavy', hint: 'Intense training or labor' },
];

const CONSTRAINTS = [
  'Vegetarian',
  'Gluten-Free',
  'Dairy-Free',
  'Egg-Free',
  'Fish-Free',
  'Soy-Free',
];

const BUDGETS: { id: BudgetTier; label: string; hint: string }[] = [
  { id: 'budget', label: 'Budget', hint: 'Pantry staples & batch cooks' },
  { id: 'balanced', label: 'Balanced', hint: 'Everyday fresh + protein' },
  { id: 'flexible', label: 'Flexible', hint: 'Includes premium fish & cuts' },
];

interface TimetableTabProps {
  recipes: Recipe[];
  profile: LifestyleProfile | null;
  onSaveProfile: (profile: LifestyleProfile) => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

export function TimetableTab({
  recipes,
  profile,
  onSaveProfile,
  onSelectRecipe,
}: TimetableTabProps) {
  const [editing, setEditing] = useState(!profile);
  const [draft, setDraft] = useState<LifestyleProfile>(
    profile ?? {
      role: 'Desk Worker',
      load: 'moderate',
      constraints: [],
      budget: 'balanced',
    }
  );
  const [subView, setSubView] = useState<'schedule' | 'grocery'>('schedule');
  const [checkedGrocery, setCheckedGrocery] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('gp_grocery_checked_v1');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const plan = useMemo(() => {
    if (!profile) return null;
    return generateTimetable(recipes, profile);
  }, [recipes, profile]);

  const toggleConstraint = (c: string) => {
    setDraft((prev) => ({
      ...prev,
      constraints: prev.constraints.includes(c)
        ? prev.constraints.filter((item) => item !== c)
        : [...prev.constraints, c],
    }));
  };

  const toggleGrocery = (key: string) => {
    setCheckedGrocery((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      try {
        localStorage.setItem('gp_grocery_checked_v1', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleGenerate = () => {
    onSaveProfile(draft);
    setEditing(false);
    setSubView('schedule');
  };

  if (editing || !profile || !plan) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-stone-100">
            Lifestyle Timetable
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Answer 4 quick questions to generate your weekly meal schedule and grocery checklist.
          </p>
        </div>

        {/* Q1: Role */}
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-stone-100">
            1. What best describes your role?
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {ROLES.map((role) => {
              const active = draft.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, role }))}
                  className={`tap-target px-3.5 rounded-2xl text-sm font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-800 border-emerald-800 text-white shadow-sm'
                      : 'bg-white dark:bg-[#172128] border-stone-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </section>

        {/* Q2: Training / Shift Load */}
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-stone-100">
            2. Training or shift load?
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {LOADS.map((load) => {
              const active = draft.load === load.id;
              return (
                <button
                  key={load.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, load: load.id }))}
                  className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-800 border-emerald-800 text-white shadow-sm'
                      : 'bg-white dark:bg-[#172128] border-stone-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
                  }`}
                >
                  <div className="text-sm font-bold">{load.label}</div>
                  <div
                    className={`text-[11px] leading-tight mt-0.5 ${
                      active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {load.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Q3: Dietary Constraints */}
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-stone-100">
            3. Dietary constraints or allergies? <span className="font-normal text-slate-500">(optional)</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {CONSTRAINTS.map((c) => {
              const active = draft.constraints.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleConstraint(c)}
                  className={`h-11 px-4 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-amber-100 dark:bg-amber-900/50 border-amber-500 text-amber-950 dark:text-amber-100'
                      : 'bg-white dark:bg-[#172128] border-stone-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {active ? `✓ ${c}` : c}
                </button>
              );
            })}
          </div>
        </section>

        {/* Q4: Budget Tier */}
        <section className="space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-stone-100">
            4. Weekly budget tier?
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {BUDGETS.map((b) => {
              const active = draft.budget === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, budget: b.id }))}
                  className={`p-3 rounded-2xl text-left border transition cursor-pointer ${
                    active
                      ? 'bg-emerald-800 border-emerald-800 text-white shadow-sm'
                      : 'bg-white dark:bg-[#172128] border-stone-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
                  }`}
                >
                  <div className="text-sm font-bold">{b.label}</div>
                  <div
                    className={`text-[11px] leading-tight mt-0.5 ${
                      active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {b.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <button
          type="button"
          onClick={handleGenerate}
          className="w-full tap-target rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-base shadow-md shadow-emerald-900/20 active:scale-[0.99] transition cursor-pointer"
        >
          Generate 7-Day Timetable
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-stone-100">
            {profile.role} Plan
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 capitalize">
            {profile.load} load · {profile.budget} budget
            {profile.constraints.length > 0 ? ` · ${profile.constraints.join(', ')}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(profile);
            setEditing(true);
          }}
          className="shrink-0 h-10 px-3.5 rounded-xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>

      {/* Sub-view switcher */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-stone-200/70 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setSubView('schedule')}
          className={`h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            subView === 'schedule'
              ? 'bg-white dark:bg-[#172128] text-emerald-800 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          7-Day Meals
        </button>
        <button
          type="button"
          onClick={() => setSubView('grocery')}
          className={`h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            subView === 'grocery'
              ? 'bg-white dark:bg-[#172128] text-emerald-800 dark:text-emerald-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <ShoppingBasket className="w-4 h-4" />
          Grocery ({plan.groceryList.length})
        </button>
      </div>

      {plan.relaxedConstraints && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 p-3 text-xs text-amber-900 dark:text-amber-200">
          Your exact filter combination had fewer than 3 matches, so we broadened the weekly schedule while prioritizing your role. Check allergen tags before cooking.
        </div>
      )}

      {subView === 'schedule' ? (
        <div className="space-y-3">
          {plan.days.map((d) => (
            <div
              key={d.day}
              className="rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 p-4 shadow-sm"
            >
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-stone-100">
                  {d.day}
                </h3>
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400">
                  {d.focus}
                </span>
              </div>

              <div className="space-y-2">
                {(
                  [
                    ['Breakfast', d.breakfast],
                    ['Lunch', d.lunch],
                    ['Dinner', d.dinner],
                  ] as const
                ).map(([slot, recipe]) => (
                  <button
                    key={`${d.day}-${slot}`}
                    type="button"
                    onClick={() => onSelectRecipe(recipe)}
                    className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-stone-50 dark:bg-[#0f171c] hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 flex items-center justify-between gap-2 text-left transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                        {slot}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-stone-100 truncate block">
                        {recipe.title}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/80 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-stone-100 dark:border-slate-700/70 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Weekly Checklist
            </span>
            {checkedGrocery.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCheckedGrocery([]);
                  localStorage.removeItem('gp_grocery_checked_v1');
                }}
                className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 underline cursor-pointer"
              >
                Uncheck all
              </button>
            )}
          </div>
          <ul className="divide-y divide-stone-100 dark:divide-slate-700/60">
            {plan.groceryList.map((item) => {
              const checked = checkedGrocery.includes(item.key);
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => toggleGrocery(item.key)}
                    className="w-full min-h-[52px] px-4 py-2.5 flex items-center gap-3 text-left hover:bg-stone-50 dark:hover:bg-slate-800/40 transition cursor-pointer"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition ${
                        checked
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'border-stone-300 dark:border-slate-600'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span
                        className={`text-sm font-semibold block ${
                          checked
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-stone-100'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
                        {item.category} · used in {item.occurrences} meal{item.occurrences > 1 ? 's' : ''}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Clean General Nutrition Disclaimer */}
      <div className="rounded-2xl bg-stone-100/90 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 p-3.5 flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
        <p>
          <strong>General Nutrition Disclaimer:</strong> Schedules and macro estimates are educational lifestyle guidance, not medical advice. If you are pregnant, managing allergies, or have specific health conditions, consult a registered dietitian or clinician.
        </p>
      </div>
    </div>
  );
}
