import { kv } from '@vercel/kv';

const optionsInfo = {
  '1': { title: 'Option 1 (Space Explorer)', icon: '🚀' },
  '2': { title: 'Option 2 (Magic Crystal)', icon: '🔮' },
  '3': { title: 'Option 3 (Ocean Wave)', icon: '🌊' }
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, newOption } = req.body;

    if (!email || !newOption || !optionsInfo[newOption]) {
      return res.status(400).json({ error: 'Data invalid' });
    }

    // Get existing vote
    const existingVote = await kv.get(`vote:${email}`);
    if (!existingVote) {
      return res.status(404).json({ error: 'Vote not found' });
    }

    const voteData = typeof existingVote === 'string' ? JSON.parse(existingVote) : existingVote;

    // Update the vote in the key-value store
    voteData.option = newOption;
    await kv.set(`vote:${email}`, JSON.stringify(voteData));

    // Also update in the list (rebuild the list)
    const rawVotes = await kv.lrange('votes:list', 0, -1);
    const votes = rawVotes.map(v => typeof v === 'string' ? JSON.parse(v) : v);
    const updatedVotes = votes.map(v => {
      if (v.email === email) {
        return { ...v, option: newOption };
      }
      return v;
    });

    // Clear and rebuild the list
    await kv.del('votes:list');
    if (updatedVotes.length > 0) {
      for (const v of updatedVotes) {
        await kv.lpush('votes:list', JSON.stringify(v));
      }
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Move error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
