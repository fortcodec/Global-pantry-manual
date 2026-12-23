import type { RecipeDataset } from '../types';

const DATASET_STORAGE_KEY = 'gp_recipes_dataset_v1';
const RECIPES_URL = '/data/recipes.json';

export function getCachedDataset(): RecipeDataset | null {
  try {
    const raw = localStorage.getItem(DATASET_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RecipeDataset;
    if (!parsed?.version || !Array.isArray(parsed.recipes)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCachedDataset(dataset: RecipeDataset): void {
  try {
    localStorage.setItem(DATASET_STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchLatestDataset(): Promise<RecipeDataset | null> {
  try {
    const res = await fetch(RECIPES_URL, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as RecipeDataset;
    if (!data?.version || !Array.isArray(data.recipes)) return null;
    return data;
  } catch {
    return null;
  }
}

export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Loads cached recipes immediately for instant offline startup, then checks
 * for a newer `version` of `/data/recipes.json` in the background.
 */
export async function checkForRecipeUpdate(
  currentVersion: string
): Promise<{ hasUpdate: boolean; dataset: RecipeDataset | null }> {
  const latest = await fetchLatestDataset();
  if (!latest) return { hasUpdate: false, dataset: null };
  if (compareVersions(latest.version, currentVersion) > 0) {
    return { hasUpdate: true, dataset: latest };
  }
  return { hasUpdate: false, dataset: latest };
}
