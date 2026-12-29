import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  ChefHat,
  Globe2,
  Settings,
  Sparkles,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { GlobalKitchenTab } from './components/GlobalKitchenTab';
import { LicenseGate } from './components/LicenseGate';
import { PantryMatchTab } from './components/PantryMatchTab';
import { RecipeDetailView } from './components/RecipeDetailView';
import { SettingsSheet } from './components/SettingsSheet';
import { StreakBanner } from './components/StreakBanner';
import { TimetableTab } from './components/TimetableTab';
import { UpdateToast } from './components/UpdateToast';
import { clearLicenseState, loadLicenseState } from './lib/license';
import {
  checkForRecipeUpdate,
  fetchLatestDataset,
  getCachedDataset,
  saveCachedDataset,
} from './lib/recipes';
import { fetchNigerianTribeRecipes } from './lib/tribes';
import type {
  LicenseState,
  LifestyleProfile,
  Recipe,
  RecipeDataset,
} from './types';

type TabKey = 'kitchen' | 'pantry' | 'timetable';

const OWNED_STORAGE_KEY = 'gp_owned_ingredients_v1';
const PROFILE_STORAGE_KEY = 'gp_lifestyle_profile_v1';
const THEME_STORAGE_KEY = 'gp_theme_v1';

export default function App() {
  const [license, setLicense] = useState<LicenseState | null>(() => loadLicenseState());
  const [dataset, setDataset] = useState<RecipeDataset | null>(() => getCachedDataset());
  const [tribeRecipes, setTribeRecipes] = useState<Recipe[]>([]);
  const [tribeRecipesLoading, setTribeRecipesLoading] = useState(true);
  const [tribeRecipesError, setTribeRecipesError] = useState<string | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<RecipeDataset | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('kitchen');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [ownedIngredients, setOwnedIngredients] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(OWNED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['egg', 'tomato', 'onion', 'rice'];
    } catch {
      return ['egg', 'tomato', 'onion', 'rice'];
    }
  });

  const [profile, setProfile] = useState<LifestyleProfile | null>(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as LifestyleProfile) : null;
    } catch {
      return null;
    }
  });

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  // Network online/offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!license) return;

    let active = true;
    fetchNigerianTribeRecipes()
      .then((loadedRecipes) => {
        if (active) {
          setTribeRecipesError(null);
          setTribeRecipes(loadedRecipes);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error ? error.message : 'An unexpected recipe loading error occurred.';
        setTribeRecipesError(message);
        console.error('Failed to load Nigerian tribe recipes:', error);
      })
      .finally(() => {
        if (active) setTribeRecipesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [license]);

  // Load initial seed dataset + stale-while-revalidate update check
  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const cached = getCachedDataset();
      if (!cached) {
        const fresh = await fetchLatestDataset();
        if (active && fresh) {
          saveCachedDataset(fresh);
          setDataset(fresh);
        }
        return;
      }

      const { hasUpdate, dataset: latest } = await checkForRecipeUpdate(cached.version);
      if (active && hasUpdate && latest) {
        setPendingUpdate(latest);
      }
    };

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Listen for Service Worker update notifications
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const onMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'RECIPES_UPDATE_AVAILABLE') {
        const latest = await fetchLatestDataset();
        if (latest && (!dataset || latest.version !== dataset.version)) {
          setPendingUpdate(latest);
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => navigator.serviceWorker.removeEventListener('message', onMessage);
  }, [dataset]);

  const handleApplyUpdate = useCallback(() => {
    if (!pendingUpdate) return;
    saveCachedDataset(pendingUpdate);
    setDataset(pendingUpdate);
    setPendingUpdate(null);
    setSyncMessage(`Updated to edition v${pendingUpdate.version}`);
  }, [pendingUpdate]);

  const handleSyncUpdates = useCallback(async () => {
    setSyncing(true);
    setSyncMessage(null);
    const currentVersion = dataset?.version ?? '0.0.0';
    const { hasUpdate, dataset: latest } = await checkForRecipeUpdate(currentVersion);
    setSyncing(false);

    if (!latest) {
      setSyncMessage('Offline — using saved local manual.');
      return;
    }

    if (hasUpdate) {
      saveCachedDataset(latest);
      setDataset(latest);
      setPendingUpdate(null);
      setSyncMessage(`Synced new edition v${latest.version}!`);
    } else {
      setSyncMessage(`Up to date (v${latest.version}).`);
    }
  }, [dataset]);

  const handleChangeOwned = (next: string[]) => {
    setOwnedIngredients(next);
    try {
      localStorage.setItem(OWNED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleSaveProfile = (next: LifestyleProfile) => {
    setProfile(next);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleResetLicense = () => {
    clearLicenseState();
    setLicense(null);
    setSettingsOpen(false);
  };

  const handleLicenseActivated = (state: LicenseState) => {
    setTribeRecipesLoading(true);
    setTribeRecipesError(null);
    setLicense(state);
  };

  // Gate app behind buyer license activation on first launch
  if (!license) {
    return <LicenseGate onActivated={handleLicenseActivated} />;
  }

  const recipes = dataset?.recipes ?? [];
  const nigerianRecipes = [
    ...recipes.filter((recipe) => recipe.country === 'Nigeria'),
    ...tribeRecipes,
  ];

  return (
    <div className="min-h-screen bg-[#faf6ee] dark:bg-[#0f171c] text-slate-900 dark:text-stone-100">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#faf6ee]/90 dark:bg-[#0f171c]/90 backdrop-blur-md border-b border-stone-200/70 dark:border-slate-800/80">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/icon.svg" alt="" className="w-9 h-9 rounded-xl shrink-0" />
            <div className="min-w-0">
              <h1 className="font-display text-base font-bold leading-tight truncate text-slate-900 dark:text-stone-100">
                Global Pantry
              </h1>
              <div className="flex items-center gap-2 text-[11px]">
                {license.mode === 'demo' ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300">
                    <Sparkles className="w-3 h-3" />
                    Demo Preview
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-400">
                    <ShieldCheck className="w-3 h-3" />
                    License Active
                  </span>
                )}
                <StreakBanner />
                {!isOnline && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                    <WifiOff className="w-3 h-3" />
                    Offline
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {license.mode === 'demo' && (
              <button
                type="button"
                onClick={handleResetLicense}
                aria-label="Back to license screen"
                className="h-11 px-3 rounded-2xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition duration-150 active:scale-[0.98] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setSyncMessage(null);
                setSettingsOpen(true);
              }}
              aria-label="Open settings and license info"
              className="w-11 h-11 rounded-2xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-emerald-500 active:scale-95 transition cursor-pointer shrink-0"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 pt-5 pb-28">
        {!dataset ? (
          <div className="rounded-3xl bg-white dark:bg-[#172128] border border-stone-200 dark:border-slate-700 p-10 text-center text-sm text-slate-600 dark:text-slate-300">
            Loading Global Pantry manual…
          </div>
        ) : activeTab === 'kitchen' ? (
          <GlobalKitchenTab
            recipes={nigerianRecipes}
            mode={license.mode}
            loadingTribeRecipes={tribeRecipesLoading}
            tribeRecipesError={tribeRecipesError}
            onSelectRecipe={setSelectedRecipe}
          />
        ) : activeTab === 'pantry' ? (
          <PantryMatchTab
            recipes={recipes}
            ownedIngredients={ownedIngredients}
            onChangeOwned={handleChangeOwned}
            onSelectRecipe={setSelectedRecipe}
          />
        ) : (
          <TimetableTab
            recipes={recipes}
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onSelectRecipe={setSelectedRecipe}
          />
        )}
      </main>

      {/* Bottom Toast Update Banner */}
      {pendingUpdate && (
        <UpdateToast
          newVersion={pendingUpdate.version}
          onUpdate={handleApplyUpdate}
          onDismiss={() => setPendingUpdate(null)}
        />
      )}

      {/* Bottom Mobile Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#141e24]/95 backdrop-blur-md border-t border-stone-200/80 dark:border-slate-800 pb-safe"
      >
        <div className="max-w-2xl mx-auto grid grid-cols-3 px-2 pt-2 gap-1">
          {(
            [
              { id: 'kitchen', label: 'Nigerian Kitchen', Icon: Globe2 },
              { id: 'pantry', label: 'Pantry Match', Icon: ChefHat },
              { id: 'timetable', label: 'Timetable', Icon: CalendarDays },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className="text-[11px] leading-none">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <RecipeDetailView
          recipe={selectedRecipe}
          onClose={() => setSelectedRecipe(null)}
        />
      )}

      {/* Settings & License Sheet */}
      {settingsOpen && (
        <SettingsSheet
          license={license}
          datasetVersion={dataset?.version ?? '1.0.0'}
          isOnline={isOnline}
          darkMode={darkMode}
          syncing={syncing}
          syncMessage={syncMessage}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onSyncUpdates={handleSyncUpdates}
          onResetLicense={handleResetLicense}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
