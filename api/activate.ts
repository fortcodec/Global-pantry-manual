import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

function cleanEnv(value: string | undefined): string {
  return (value ?? '').trim().replace(/^["']|["']$/g, '');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  const supabaseUrl = cleanEnv(process.env.SUPABASE_URL);
  const supabaseServiceKey = cleanEnv(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase server environment variables.');
    return res.status(500).json({ ok: false, message: 'Server configuration error' });
  }

  const body =
    typeof req.body === 'string'
      ? (() => {
          try {
            return JSON.parse(req.body);
          } catch {
            return {};
          }
        })()
      : (req.body ?? {});

  const cleanedCode = String(body.code ?? '').trim().toUpperCase();
  const cleanedHash = String(body.deviceHash ?? '').trim();

  if (!cleanedCode || !cleanedHash) {
    return res.status(400).json({ ok: false, message: 'License key and device ID are required.' });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: license, error } = await supabase
      .from('licenses')
      .select('id, code, status, device_hash')
      .eq('code', cleanedCode)
      .maybeSingle();

    if (error) {
      console.error('License lookup error:', error.message);
      return res.status(500).json({ ok: false, message: 'Could not verify license key.' });
    }

    if (!license) {
      return res.status(404).json({ ok: false, message: 'Invalid license key.' });
    }

    if (license.status === 'revoked') {
      return res.status(403).json({ ok: false, message: 'This license key has been revoked.' });
    }

    // First-time activation: bind to this device
    if (license.status === 'unused' || !license.device_hash) {
      const { data: updated, error: updateError } = await supabase
        .from('licenses')
        .update({
          status: 'active',
          device_hash: cleanedHash,
          activated_at: new Date().toISOString(),
        })
        .eq('id', license.id)
        .is('device_hash', null)
        .select('id, device_hash')
        .maybeSingle();

      if (updateError) {
        console.error('License activation update error:', updateError.message);
        return res.status(500).json({ ok: false, message: 'Could not activate key. Try again.' });
      }

      if (!updated) {
        // Re-check in case another request just bound this key
        const { data: latest } = await supabase
          .from('licenses')
          .select('device_hash')
          .eq('id', license.id)
          .maybeSingle();

        if (latest?.device_hash === cleanedHash) {
          return res.status(200).json({ ok: true, mode: 'full', message: 'Device verified. Welcome back!' });
        }

        return res.status(403).json({
          ok: false,
          message: 'This key is already bound to another device.',
        });
      }

      return res.status(200).json({ ok: true, mode: 'full', message: 'Manual unlocked permanently!' });
    }

    // Already active: only allow if same device
    if (license.device_hash === cleanedHash) {
      return res.status(200).json({ ok: true, mode: 'full', message: 'Device verified. Welcome back!' });
    }

    return res.status(403).json({
      ok: false,
      message: 'This key is already bound to another device.',
    });
  } catch (err) {
    console.error('Unexpected /api/activate error:', err);
    return res.status(500).json({ ok: false, message: 'Could not activate key. Try again.' });
  }
}