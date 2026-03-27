import { createClient } from '@supabase/supabase-js';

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
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { email, newOption } = req.body;
    if (!email || !newOption || !optionsInfo[newOption]) return res.status(400).json({ error: 'Data invalid' });

    const { error } = await supabase
      .from('votes')
      .update({ option: newOption })
      .eq('email', email);

    if (error) throw error;

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Move error:', err);
    return res.status(500).json({ error: 'Erreur Move: ' + err.message });
  }
}
