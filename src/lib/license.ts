import type { LicenseState } from '../types';

const STORAGE_KEY = 'fc_license_state_v1';
const DEVICE_KEY = 'fc_device_hash_v1';

/** Generates or retrieves a stable, anonymous device ID for this browser/PWA */
export function getDeviceHash(): string {
  if (typeof window === 'undefined') return 'server';
  let existing = localStorage.getItem(DEVICE_KEY);
  if (!existing) {
    const raw =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    existing = raw.replace(/-/g, '').toUpperCase();
    localStorage.setItem(DEVICE_KEY, existing);
  }
  return existing;
}

/** Formats license key input as FC-XXXX-XXXX-XXXX (and preserves DEMO-2026-CHEF) */
export function formatLicenseKeyInput(value: string): string {
  const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, '');

  // Keep demo preview key intact
  if (cleaned.startsWith('DEMO')) {
    return cleaned
      .slice(0, 12)
      .replace(/^(.{4})(.{0,4})(.{0,4})$/, (_, a, b, c) =>
        [a, b, c].filter(Boolean).join('-')
      );
  }

  // Format standard FC-XXXX-XXXX-XXXX keys
  if (cleaned.startsWith('FC')) {
    const rest = cleaned.slice(2, 14);
    const parts = rest.match(/.{1,4}/g) ?? [];
    return parts.length ? `FC-${parts.join('-')}` : 'FC';
  }

  return cleaned.slice(0, 16).replace(/(.{4})(?=.)/g, '$1-');
}
/** Indicates live server verification is active via /api/activate */
export function isSupabaseConfigured(): boolean {
  return true;
}

/** Verifies a license key against /api/activate (or local demo preview) */
export async function verifyLicenseKey(
  rawCode: string
): Promise<{ ok: boolean; error?: string; state?: LicenseState }> {
  const code = rawCode.trim().toUpperCase();
  const deviceHash = getDeviceHash();

  if (!code) {
    return { ok: false, error: 'Please enter your license key.' };
  }

  // Local-only demo preview key (never unlocks full server access)
  if (code === 'DEMO-2026-CHEF') {
    const demoState: LicenseState = {
      isActive: true,
      mode: 'demo',
      key: code,
      deviceId: deviceHash,
      activatedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoState));
    return { ok: true, state: demoState };
  }

  try {
    const res = await fetch('/api/activate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, deviceHash }),
    });

    const data = (await res.json()) as { ok?: boolean; message?: string };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.message ?? 'Invalid or already bound license key.',
      };
    }

    const fullState: LicenseState = {
      isActive: true,
      mode: 'supabase',
      key: code,
      deviceId: deviceHash,
      activatedAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(fullState));
    return { ok: true, state: fullState };
  } catch {
    return {
      ok: false,
      error: 'Could not reach the server. Check your internet connection and try again.',
    };
  }
}

    /** Loads persisted license state from localStorage for App.tsx */
export function loadLicenseState(): LicenseState | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const mode =
      parsed.mode === 'demo'
        ? 'demo'
        : parsed.mode === 'supabase' || parsed.mode === 'full'
          ? 'supabase'
          : null;
    const key =
      typeof parsed.key === 'string'
        ? parsed.key
        : typeof parsed.licenseKey === 'string'
          ? parsed.licenseKey
          : null;
    const deviceId = typeof parsed.deviceId === 'string' ? parsed.deviceId : null;
    const activatedAt = typeof parsed.activatedAt === 'string' ? parsed.activatedAt : null;

    if (!mode || !key || !deviceId || !activatedAt) return null;
    return {
      isActive: parsed.isActive === true || parsed.isActivated === true,
      mode,
      key,
      deviceId,
      activatedAt,
      ...(typeof parsed.lastSyncedAt === 'string'
        ? { lastSyncedAt: parsed.lastSyncedAt }
        : {}),
    };
  } catch {
    return null;
  }
}

/** Clears persisted license state from localStorage for App.tsx */
export function clearLicenseState(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

/** Masks a license key for safe display in SettingsSheet.tsx */
export function maskLicenseKey(key?: string | null): string {
  if (!key) return 'Not activated';
  const cleaned = key.trim().toUpperCase();
  if (cleaned.length <= 6) return cleaned;
  return `${cleaned.slice(0, 4)}••••${cleaned.slice(-4)}`;
}