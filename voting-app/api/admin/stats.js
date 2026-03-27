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
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { data: votes, error } = await supabase
      .from('votes')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) throw error;

    const stats = { '1': 0, '2': 0, '3': 0 };
    votes.forEach(v => {
      if (stats[v.option] !== undefined) stats[v.option]++;
    });

    return res.status(200).json({ votes, stats, optionsInfo });
  } catch (err) {
    console.error('Stats error:', err);
    return res.status(500).json({ error: 'Erreur Stats: ' + err.message });
  }
}
