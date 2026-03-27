import { createClient } from '@supabase/supabase-js';
import { allowedEmails } from './emails.js';

const optionsInfo = {
  '1': { title: 'The Bees', icon: '🐝' },
  '2': { title: 'Olympus', icon: '🏛️' },
  '3': { title: 'Vote Blanc', icon: '⚪' }
};

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { email, vote } = req.body;
    if (!email || !vote || !optionsInfo[vote]) return res.status(400).json({ error: 'Data invalid' });
    const loweredEmail = email.toLowerCase().trim();

    if (!allowedEmails.includes(loweredEmail)) return res.status(403).json({ error: 'mail invalid' });

    // Check if voter already in Supabase
    const { data: existing, error: e1 } = await supabase
      .from('votes')
      .select('email')
      .eq('email', loweredEmail)
      .single();

    if (existing) return res.status(409).json({ error: 'Vous avez déjà voté.' });

    // Insert vote in Supabase
    const { error: e2 } = await supabase
      .from('votes')
      .insert([{ email: loweredEmail, option: vote, timestamp: new Date().toISOString() }]);

    if (e2) throw e2;

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Supabase error:', err);
    return res.status(500).json({ error: 'Erreur Supabase: ' + err.message });
  }
}
