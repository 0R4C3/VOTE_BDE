import { kv } from '@vercel/kv';
import { allowedEmails } from './emails.js';

const optionsInfo = {
  '1': { title: 'The Bees', icon: '🐝' },
  '2': { title: 'Olympus', icon: '🏛️' },
  '3': { title: 'Vote Blanc', icon: '⚪' }
};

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

    // Vérification via le module JS importé
    if (!allowedEmails.includes(loweredEmail)) return res.status(403).json({ error: 'mail invalid' });

    // Test de connexion KV
    if (!process.env.KV_URL) {
      return res.status(500).json({ error: "KV Store non détecté. Connecte Redis dans l'onglet Storage sur Vercel." });
    }

    const existingVote = await kv.get(`vote:${loweredEmail}`);
    if (existingVote) return res.status(409).json({ error: 'Vous avez déjà voté.' });

    const voteData = { email: loweredEmail, option: vote, timestamp: Date.now() };
    await kv.set(`vote:${loweredEmail}`, JSON.stringify(voteData));
    await kv.lpush('votes:list', JSON.stringify(voteData));

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Vote error:', err);
    return res.status(500).json({ error: 'Erreur Serveur: ' + err.message });
  }
}
