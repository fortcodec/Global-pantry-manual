import { Sparkles, X } from 'lucide-react';

interface UpdateToastProps {
  newVersion: string;
  onUpdate: () => void;
  onDismiss: () => void;
}

export function UpdateToast({ newVersion, onUpdate, onDismiss }: UpdateToastProps) {
  return (
    <div
      className="fixed left-4 right-4 bottom-24 z-40 max-w-md mx-auto"
      role="status"
      aria-live="polite"
    >
      <div className="rounded-2xl bg-slate-900 dark:bg-emerald-950 text-white border border-emerald-500/40 shadow-xl px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onUpdate}
          className="flex-1 flex items-center gap-2.5 text-left cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold leading-snug">
              New recipes &amp; timetables available — Tap to update.
            </p>
            <p className="text-[11px] text-emerald-300">
              Edition v{newVersion} ready to load offline
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss update banner"
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
