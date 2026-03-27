import { kv } from '@vercel/kv';
import allowedEmails from '../data/emails.json' with { type: 'json' };

const optionsInfo = {
  '1': { title: 'Option 1 (Space Explorer)', icon: '🚀' },
  '2': { title: 'Option 2 (Magic Crystal)', icon: '🔮' },
  '3': { title: 'Option 3 (Ocean Wave)', icon: '🌊' }
};

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, vote } = req.body;

    if (!email || !vote || !optionsInfo[vote]) {
      return res.status(400).json({ error: 'Data invalid' });
    }

    const loweredEmail = email.toLowerCase().trim();

    if (!allowedEmails.includes(loweredEmail)) {
      return res.status(403).json({ error: 'mail invalid' });
    }

    // Check if already voted
    const existingVote = await kv.get(`vote:${loweredEmail}`);
    if (existingVote) {
      return res.status(409).json({ error: 'Vous avez déjà voté.' });
    }

    // Store the vote
    const voteData = { email: loweredEmail, option: vote, timestamp: Date.now() };
    await kv.set(`vote:${loweredEmail}`, JSON.stringify(voteData));

    // Also add to the votes list for easy retrieval
    await kv.lpush('votes:list', JSON.stringify(voteData));

    return res.status(200).json({ success: true, message: 'Vote registered' });
  } catch (err) {
    console.error('Vote error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
