import { useEffect } from 'react';
import {
  CheckCircle2,
  LogOut,
  Moon,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Sun,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { maskLicenseKey } from '../lib/license';
import type { LicenseState } from '../types';

interface SettingsSheetProps {
  license: LicenseState;
  datasetVersion: string;
  isOnline: boolean;
  darkMode: boolean;
  syncing: boolean;
  syncMessage: string | null;
  onToggleDarkMode: () => void;
  onSyncUpdates: () => void;
  onResetLicense: () => void;
  onClose: () => void;
}

export function SettingsSheet({
  license,
  datasetVersion,
  isOnline,
  darkMode,
  syncing,
  syncMessage,
  onToggleDarkMode,
  onSyncUpdates,
  onResetLicense,
  onClose,
}: SettingsSheetProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#faf6ee] dark:bg-[#172128] border border-stone-200 dark:border-slate-700 p-5 pb-8 sm:pb-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-stone-100">
            Settings &amp; License
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-10 h-10 rounded-full bg-stone-200/70 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* License Status Card */}
        <div className="rounded-2xl bg-white dark:bg-[#0f171c] border border-stone-200/80 dark:border-slate-700/80 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                license.mode === 'demo'
                  ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                  : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {license.mode === 'demo' ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              {license.mode === 'demo' ? 'Demo Preview' : 'License Active'}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              {license.mode === 'demo' ? 'Demo Mode' : 'Verified'}
            </span>
          </div>
          <div className="text-sm font-mono font-semibold text-slate-900 dark:text-stone-100">
            {maskLicenseKey(license.key)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Device: {license.deviceId}</span>
            <span>Data v{datasetVersion}</span>
          </div>
        </div>

        {/* Sync Updates Button */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={onSyncUpdates}
            disabled={syncing}
            className="w-full tap-target rounded-2xl bg-emerald-800 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Checking for updates…' : 'Sync Updates'}
          </button>
          {syncMessage && (
            <p className="text-xs text-center font-medium text-emerald-800 dark:text-emerald-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {syncMessage}
            </p>
          )}
        </div>

        {/* Status & Theme Controls */}
        <div className="space-y-2.5">
          <div className="h-12 px-4 rounded-2xl bg-white dark:bg-[#0f171c] border border-stone-200/80 dark:border-slate-700/80 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-medium">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-emerald-600" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-600" />
              )}
              Network Status
            </span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {isOnline ? 'Online · Cached' : 'Offline Mode'}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full h-12 px-4 rounded-2xl bg-white dark:bg-[#0f171c] border border-stone-200/80 dark:border-slate-700/80 flex items-center justify-between text-sm font-medium text-slate-800 dark:text-stone-100 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {darkMode ? (
                <Moon className="w-4 h-4 text-amber-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-600" />
              )}
              Appearance
            </span>
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
              {darkMode ? 'Deep Slate Dark' : 'Warm Cream Light'}
            </span>
          </button>
        </div>

        {/* Reset / Sign out key */}
        <button
          type="button"
          onClick={onResetLicense}
          className="w-full h-11 rounded-2xl border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Deactivate License on This Device
        </button>
      </div>
    </div>
  );
}
