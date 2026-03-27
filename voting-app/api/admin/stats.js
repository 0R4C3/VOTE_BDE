import { kv } from '@vercel/kv';

const optionsInfo = {
  '1': { title: 'Option 1 (Space Explorer)', icon: '🚀' },
  '2': { title: 'Option 2 (Magic Crystal)', icon: '🔮' },
  '3': { title: 'Option 3 (Ocean Wave)', icon: '🌊' }
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get all votes from the list
    const rawVotes = await kv.lrange('votes:list', 0, -1);
    const votes = rawVotes.map(v => typeof v === 'string' ? JSON.parse(v) : v);

    // Calculate stats
    const stats = { '1': 0, '2': 0, '3': 0 };
    votes.forEach(v => {
      if (stats[v.option] !== undefined) stats[v.option]++;
    });

    return res.status(200).json({ votes, stats, optionsInfo });
  } catch (err) {
    console.error('Stats error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
