import { createClient } from '@supabase/supabase-js';
import type { LicenseState } from '../types';

const STORAGE_KEY = 'gp_license_state_v1';
const DEVICE_ID_KEY = 'gp_device_id_v1';
const KEY_REGEX = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

// Valid local mock keys for offline/DEV testing before connecting Supabase
export const DEMO_KEYS = new Set(['DEMO-2026-CHEF', 'CHEF-HOME-2026', 'OPEN-GATE-2026']);

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false },
      })
    : null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabase);
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;

    const generated =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? `dev-${crypto.randomUUID().slice(0, 12)}`
        : `dev-${Math.random().toString(36).slice(2, 14)}`;

    localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return `dev-ephemeral-${Date.now().toString(36)}`;
  }
}

export function formatLicenseKeyInput(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const parts = cleaned.match(/.{1,4}/g);
  return parts ? parts.join('-') : cleaned;
}

export function loadLicenseState(): LicenseState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LicenseState;
    if (!parsed?.isActive || !parsed?.key || !parsed?.deviceId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLicenseState(state: LicenseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearLicenseState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface VerifyLicenseResult {
  ok: boolean;
  state?: LicenseState;
  error?: string;
}

/**
 * Verifies a buyer license key (format: XXXX-XXXX-XXXX) against the Supabase
 * `license_keys` table (columns: `key`, `is_active`, `activated_at`, `device_id`).
 *
 * When Supabase environment variables are not configured, safely falls back to
 * local DEV/MOCK verification (e.g., `DEMO-2026-CHEF`).
 */
export async function verifyLicenseKey(rawKey: string): Promise<VerifyLicenseResult> {
  const normalizedKey = formatLicenseKeyInput(rawKey);
  if (!KEY_REGEX.test(normalizedKey)) {
    return {
      ok: false,
      error: 'Please enter a valid 12-character key in XXXX-XXXX-XXXX format.',
    };
  }

  const deviceId = getOrCreateDeviceId();
  const now = new Date().toISOString();

  // Live Supabase mode
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('license_keys')
        .select('key, is_active, activated_at, device_id')
        .eq('key', normalizedKey)
        .maybeSingle();

      if (error) {
        return {
          ok: false,
          error: 'Could not reach license server. Check your internet connection and retry.',
        };
      }

      if (!data || !data.is_active) {
        return {
          ok: false,
          error: 'License key not found or inactive. Double-check your receipt code.',
        };
      }

      if (data.device_id && data.device_id !== deviceId) {
        return {
          ok: false,
          error: 'This license key is already bound to another device.',
        };
      }

      if (!data.device_id || !data.activated_at) {
        await supabase
          .from('license_keys')
          .update({ device_id: deviceId, activated_at: now })
          .eq('key', normalizedKey);
      }

      const state: LicenseState = {
        isActive: true,
        key: normalizedKey,
        deviceId,
        activatedAt: data.activated_at ?? now,
        mode: 'supabase',
        lastSyncedAt: now,
      };
      saveLicenseState(state);
      return { ok: true, state };
    } catch {
      return {
        ok: false,
        error: 'Network error while verifying license. Please try again when online.',
      };
    }
  }

  // Local DEV/MOCK fallback mode
  await new Promise((resolve) => setTimeout(resolve, 450));

  if (!DEMO_KEYS.has(normalizedKey)) {
    return {
      ok: false,
      error: 'Invalid demo key. Use DEMO-2026-CHEF to explore offline preview mode.',
    };
  }

  const state: LicenseState = {
    isActive: true,
    key: normalizedKey,
    deviceId,
    activatedAt: now,
    mode: 'demo',
    lastSyncedAt: now,
  };
  saveLicenseState(state);
  return { ok: true, state };
}

export function maskLicenseKey(key: string): string {
  const parts = key.split('-');
  if (parts.length !== 3) return '••••-••••-••••';
  return `${parts[0]}-••••-${parts[2]}`;
}
