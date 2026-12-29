import { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import {
  formatLicenseKeyInput,
  isSupabaseConfigured,
  verifyLicenseKey,
} from '../lib/license';
import type { LicenseState } from '../types';

interface LicenseGateProps {
  onActivated: (state: LicenseState) => void;
}

export function LicenseGate({ onActivated }: LicenseGateProps) {
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const liveSupabase = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await verifyLicenseKey(keyInput);
    setLoading(false);

    if (!result.ok || !result.state) {
      setError(result.error ?? 'Could not verify license key.');
      return;
    }
    onActivated(result.state);
  };

  const handleFillDemo = () => {
    setError(null);
    setKeyInput('DEMO-2026-CHEF');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-5 py-10 bg-[#faf6ee] dark:bg-[#0f171c]">
      <div className="w-full max-w-md mx-auto">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-800 text-amber-300 flex items-center justify-center shadow-lg shadow-emerald-950/15 mb-5">
            <img src="/icon.svg" alt="Global Pantry logo" className="w-14 h-14 rounded-xl" />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-stone-100">
            Global Pantry &amp; Lifestyle Manual
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 max-w-xs">
            Your offline-ready kitchen guide, smart pantry matcher, and role-based meal timetable.
          </p>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#172128] border border-stone-200/80 dark:border-slate-700/70 shadow-xl shadow-stone-900/5 dark:shadow-black/30 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
              <KeyRound className="w-3.5 h-3.5" />
              Buyer Activation
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/40">
              {liveSupabase ? 'Live Supabase' : 'Local Demo Mode'}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="license-key-input"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2"
              >
                License Key
              </label>
              <input
                id="license-key-input"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="XXXX-XXXX-XXXX"
                value={keyInput}
                onChange={(e) => {
                  setError(null);
                  setKeyInput(formatLicenseKeyInput(e.target.value));
                }}
                className="w-full tap-target px-4 rounded-2xl bg-stone-50 dark:bg-[#0f171c] border border-stone-300 dark:border-slate-600 text-center font-mono text-lg font-semibold tracking-[0.18em] text-slate-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 transition"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl px-3.5 py-2.5 text-sm bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-800 dark:text-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || keyInput.length < 14}
              className="w-full tap-target rounded-2xl bg-emerald-800 hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md shadow-emerald-900/20 transition cursor-pointer"
            >
              {loading ? (
                <span>Verifying key…</span>
              ) : (
                <>
                  <span>Unlock Manual</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {!liveSupabase && (
            <button
              type="button"
              onClick={handleFillDemo}
              className="mt-3.5 w-full tap-target rounded-2xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/40 text-amber-900 dark:text-amber-200 text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Use Demo Key: DEMO-2026-CHEF
            </button>
          )}

          <div className="mt-6 pt-5 border-t border-stone-200/70 dark:border-slate-700/60 grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>One-time device binding saved securely</span>
            </div>
            <div className="flex items-start gap-2">
              <WifiOff className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>Works completely offline after unlock</span>
              <a
  href="https://wa.me/2348118708421?text=Hello%20Fortune%20Chuks%2C%20I%20want%20to%20purchase%20the%20full%20300-recipe%20offline%20manual%20license%20key%20(%E2%82%A6500%20New%20Year%20offer)."
  target="_blank"
  rel="noopener noreferrer"
  className="mt-3 block w-full rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
>
  Get Full Access on WhatsApp (₦500 New Year Offer)
</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
