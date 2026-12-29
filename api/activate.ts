import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method not allowed' });
  }

  if (!supabaseUrl || !supabaseServiceKey) {
    return res.status(500).json({ ok: false, message: 'Server configuration error' });
  }

  const { code, deviceHash } = req.body ?? {};
  const cleanedCode = String(code ?? '').trim().toUpperCase();
  const cleanedHash = String(deviceHash ?? '').trim();

  if (!cleanedCode || !cleanedHash) {
    return res.status(400).json({ ok: false, message: 'License key and device ID are required.' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const { data: license, error } = await supabase
    .from('licenses')
    .select('*')
    .eq('code', cleanedCode)
    .single();

  if (error || !license) {
    return res.status(404).json({ ok: false, message: 'Invalid license key.' });
  }

  if (license.status === 'revoked') {
    return res.status(403).json({ ok: false, message: 'This license key has been revoked.' });
  }

  // First-time activation: bind to this device
  if (license.status === 'unused' || !license.device_hash) {
    const { error: updateError } = await supabase
      .from('licenses')
      .update({
        status: 'active',
        device_hash: cleanedHash,
        activated_at: new Date().toISOString(),
      })
      .eq('id', license.id);

    if (updateError) {
      return res.status(500).json({ ok: false, message: 'Could not activate key. Try again.' });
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
}