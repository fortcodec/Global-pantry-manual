export interface StreakState {
  count: number;
  lastDate: string; // YYYY-MM-DD
  celebratedMilestones: number[];
}

const STREAK_KEY = 'fc_streak_v1';
export const MILESTONES = [7, 30, 60] as const;

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Updates the user's daily streak and returns any newly hit milestone */
export function recordDailyVisit(): {
  streak: StreakState;
  milestoneHit: number | null;
} {
  if (typeof window === 'undefined') {
    return {
      streak: { count: 1, lastDate: getTodayKey(), celebratedMilestones: [] },
      milestoneHit: null,
    };
  }

  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  let current: StreakState = {
    count: 0,
    lastDate: '',
    celebratedMilestones: [],
  };

  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (raw) current = JSON.parse(raw) as StreakState;
  } catch {
    // ignore corrupt storage
  }

  // Already checked in today
  if (current.lastDate === today) {
    return { streak: current, milestoneHit: null };
  }

  const nextCount = current.lastDate === yesterday ? current.count + 1 : 1;
  let milestoneHit: number | null = null;
  const celebrated = [...(current.celebratedMilestones ?? [])];

  if (
    MILESTONES.includes(nextCount as (typeof MILESTONES)[number]) &&
    !celebrated.includes(nextCount)
  ) {
    milestoneHit = nextCount;
    celebrated.push(nextCount);
  }

  const updated: StreakState = {
    count: nextCount,
    lastDate: today,
    celebratedMilestones: celebrated,
  };

  localStorage.setItem(STREAK_KEY, JSON.stringify(updated));
  return { streak: updated, milestoneHit };
}