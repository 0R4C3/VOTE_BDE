const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Allowed emails data
const emailsFile = path.join(__dirname, 'emails.json');
let allowedEmails = [];
try {
  allowedEmails = JSON.parse(fs.readFileSync(emailsFile, 'utf8'));
} catch (e) {
  console.log("No emails.json found, allowedEmails empty.");
}

// Votes db: record { email: string, option: string }
const votesFile = path.join(__dirname, 'votes.json');
function getVotes() {
  try {
    if (fs.existsSync(votesFile)) {
      return JSON.parse(fs.readFileSync(votesFile, 'utf8'));
    }
  } catch (e) {}
  return [];
}

function saveVotes(votes) {
  fs.writeFileSync(votesFile, JSON.stringify(votes, null, 2));
}

// Map option IDs to names for the UI/dashboards
const optionsInfo = {
  '1': { title: 'Option 1 (Space Explorer)', icon: '🚀' },
  '2': { title: 'Option 2 (Magic Crystal)', icon: '🔮' },
  '3': { title: 'Option 3 (Ocean Wave)', icon: '🌊' }
};

app.post('/api/vote', (req, res) => {
  const { email, vote } = req.body;
  if (!email || !vote || !optionsInfo[vote]) return res.status(400).json({ error: 'Data invalid' });
  const loweredEmail = email.toLowerCase().trim();
  
  if (!allowedEmails.includes(loweredEmail)) {
    return res.status(403).json({ error: 'mail invalid' });
  }

  const votes = getVotes();
  if (votes.find(v => v.email === loweredEmail)) {
    return res.status(409).json({ error: 'Vous avez déjà voté.' });
  }

  votes.push({ email: loweredEmail, option: vote, timestamp: Date.now() });
  saveVotes(votes);
  return res.json({ success: true, message: 'Vote registered' });
});

app.get('/api/admin/stats', (req, res) => {
  const votes = getVotes();
  
  // Calculate total counts
  const stats = { '1': 0, '2': 0, '3': 0 };
  votes.forEach(v => {
    if(stats[v.option] !== undefined) stats[v.option]++;
  });

  return res.json({
    votes,
    stats,
    optionsInfo
  });
});

app.put('/api/admin/move', (req, res) => {
  const { email, newOption } = req.body;
  if (!email || !newOption || !optionsInfo[newOption]) return res.status(400).json({ error: 'Data invalid' });
  
  const votes = getVotes();
  const target = votes.find(v => v.email === email);
  if (!target) return res.status(404).json({ error: 'Vote not found' });
  
  target.option = newOption;
  saveVotes(votes);
  return res.json({ success: true });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
