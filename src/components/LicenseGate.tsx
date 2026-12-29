import { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, Sparkles, WifiOff } from 'lucide-react';
import { formatLicenseKeyInput, verifyLicenseKey } from '../lib/license';
import type { LicenseState } from '../types';

interface LicenseGateProps {
  onActivated: (state: LicenseState) => void;
}

const WHATSAPP_URL =
  'https://wa.me/2348118708421?text=' +
  encodeURIComponent(
    'Hello Fortune Chuks, I want to get the ₦500 New Year license key for Global Pantry & Lifestyle Manual with Igbo, Hausa, Yoruba, Itsekiri, and Etsako delicacies.'
  );

export function LicenseGate({ onActivated }: LicenseGateProps) {
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleDemoPreview = async () => {
    setError(null);
    setLoading(true);
    const result = await verifyLicenseKey('DEMO-2026-CHEF');
    setLoading(false);
    if (result.ok && result.state) {
      onActivated(result.state);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col justify-center px-4 py-8 bg-[#0f171c] text-slate-100">
      <div className="w-full max-w-md mx-auto space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-emerald-900/70 border border-emerald-500/30 flex items-center justify-center overflow-hidden">
            <img
              src="/icon.svg"
              alt="Global Pantry logo"
              className="w-12 h-12 object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Global Pantry &amp; Lifestyle Manual
          </h1>
          <p className="text-sm text-slate-300 max-w-xs">
            Nigerian delicacies from Igbo, Hausa, Yoruba, Itsekiri, and Etsako, plus a smart pantry matcher and meal timetable.
          </p>
        </div>

        {/* Primary Conversion Card */}
        <div className="rounded-2xl border border-white/10 bg-[#162127] p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Sparkles className="w-3.5 h-3.5" />
              New Year Promo
            </span>
            <span className="text-xs text-slate-400">
              <s className="mr-1.5">₦2,500</s>
              <strong className="text-amber-300 text-sm">₦500</strong>
            </span>
          </div>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold py-3.5 px-4 text-sm transition"
          >
            Buy License on WhatsApp (₦500)
            <ArrowRight className="w-4 h-4 shrink-0" />
          </a>

          <button
            type="button"
            onClick={handleDemoPreview}
            disabled={loading}
            className="w-full rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium py-2.5 px-4 transition"
          >
            Try Free Demo Preview First
          </button>

          <div className="relative py-1">
            <div className="border-t border-white/10" />
            <span className="absolute left-1/2 -translate-x-1/2 -top-2 bg-[#162127] px-2 text-[11px] uppercase tracking-wider text-slate-400">
              Already paid?
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block text-xs font-medium text-slate-300">
              Enter your license key
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(formatLicenseKeyInput(e.target.value))}
                placeholder="FC-XXXX-XXXX-XXXX"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="w-full rounded-xl border border-white/15 bg-[#0f171c] pl-10 pr-4 py-3 text-sm tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              />
            </div>

            {error && (
              <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !keyInput.trim()}
              className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-semibold py-3 px-4 text-sm transition"
            >
              {loading ? 'Verifying...' : 'Unlock Manual'}
            </button>
          </form>
        </div>

        {/* Trust Row (constrained to 2 equal columns) */}
        <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="flex items-start gap-2 rounded-xl bg-white/5 p-3 border border-white/10">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>One-time device binding</span>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-white/5 p-3 border border-white/10">
            <WifiOff className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>Works offline after unlock</span>
          </div>
        </div>
      </div>
    </div>
  );
}