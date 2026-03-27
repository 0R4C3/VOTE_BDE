import { kv } from '@vercel/kv';

const optionsInfo = {
  '1': { title: 'The Bees', icon: '🐝' },
  '2': { title: 'Olympus', icon: '🏛️' },
  '3': { title: 'Vote Blanc', icon: '⚪' }
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { email, newOption } = req.body;
    if (!email || !newOption || !optionsInfo[newOption]) return res.status(400).json({ error: 'Data invalid' });

    const existingVote = await kv.get(`vote:${email}`);
    if (!existingVote) return res.status(404).json({ error: 'Vote not found' });

    const voteData = typeof existingVote === 'string' ? JSON.parse(existingVote) : existingVote;
    voteData.option = newOption;
    await kv.set(`vote:${email}`, JSON.stringify(voteData));

    // Rebuild the list for the dashboard
    const rawVotes = await kv.lrange('votes:list', 0, -1);
    const votes = rawVotes.map(v => typeof v === 'string' ? JSON.parse(v) : v);
    const updatedVotes = votes.map(v => v.email === email ? { ...v, option: newOption } : v);

    await kv.del('votes:list');
    for (const v of updatedVotes) {
      await kv.lpush('votes:list', JSON.stringify(v));
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Redis Move error:', err);
    return res.status(500).json({ error: 'Erreur Move: ' + err.message });
  }
}
