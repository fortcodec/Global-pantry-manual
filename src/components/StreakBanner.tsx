import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Flame, Sparkles, X } from 'lucide-react';
import { recordDailyVisit, type StreakState } from '../lib/streak';

const MILESTONE_MESSAGES: Record<number, { title: string; message: string }> = {
  7: {
    title: 'One week of showing up!',
    message: 'Your 7-day streak is a great start. Keep nourishing yourself one day at a time.',
  },
  30: {
    title: 'A month of consistency!',
    message: 'You have built a 30-day streak. Celebrate the habit you are creating.',
  },
  60: {
    title: '60 days strong!',
    message: 'Your 60-day streak is incredible. Keep bringing nourishing meals to your table.',
  },
};

export function StreakBanner() {
  const [streak, setStreak] = useState<StreakState | null>(null);
  const [celebratedMilestone, setCelebratedMilestone] = useState<number | null>(null);
  const hasRecordedVisit = useRef(false);

  useEffect(() => {
    if (hasRecordedVisit.current) return;
    hasRecordedVisit.current = true;
    const result = recordDailyVisit();
    setStreak(result.streak);
    setCelebratedMilestone(result.milestoneHit);
  }, []);

  useEffect(() => {
    if (celebratedMilestone === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCelebratedMilestone(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [celebratedMilestone]);

  const milestone = celebratedMilestone === null
    ? undefined
    : MILESTONE_MESSAGES[celebratedMilestone];

  return (
    <>
      {streak && (
        <span className="inline-flex items-center gap-1 font-semibold text-orange-700 dark:text-orange-300">
          <Flame className="w-3 h-3" />
          {streak.count}-day streak
        </span>
      )}

      {milestone &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
            onClick={() => setCelebratedMilestone(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${celebratedMilestone}-day streak celebration`}
          >
            <div
              className="w-full max-w-sm rounded-3xl bg-[#faf6ee] dark:bg-[#172128] border border-stone-200 dark:border-slate-700 p-6 text-center shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setCelebratedMilestone(null)}
                aria-label="Close celebration"
                className="ml-auto w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition duration-150 active:scale-[0.98]"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-14 h-14 mx-auto -mt-2 mb-3 rounded-2xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-300 flex items-center justify-center">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-stone-100">
                {milestone.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mt-2">
                {milestone.message}
              </p>
              <button
                type="button"
                onClick={() => setCelebratedMilestone(null)}
                className="w-full mt-5 tap-target rounded-2xl bg-emerald-800 hover:bg-emerald-700 text-white font-semibold transition duration-150 active:scale-[0.98]"
              >
                Keep it going
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
