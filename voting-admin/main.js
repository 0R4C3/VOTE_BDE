document.addEventListener('DOMContentLoaded', () => {
  const statsContainer = document.getElementById('stats-container');
  const votesList = document.getElementById('votes-list');
  const totalCountEl = document.getElementById('total-count');

  let optionsGlobal = {};

  async function fetchStats() {
    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const res = await fetch(API_URL + '/api/admin/stats');
      const data = await res.json();
      
      optionsGlobal = data.optionsInfo;
      renderDashboard(data);
    } catch (e) {
      console.error('Failed to fetch stats:', e);
    }
  }

  function renderDashboard(data) {
    const { votes, stats, optionsInfo } = data;
    
    // Render Stats grid
    statsContainer.innerHTML = '';
    for (const [id, info] of Object.entries(optionsInfo)) {
      const card = document.createElement('div');
      card.className = 'stat-card';
      const count = stats[id] || 0;
      card.innerHTML = `
        <h3>${info.icon} ${info.title}</h3>
        <div class="count">${count}</div>
      `;
      statsContainer.appendChild(card);
    }

    // Render Table
    totalCountEl.textContent = votes.length;
    votesList.innerHTML = '';
    
    if (votes.length === 0) {
      votesList.innerHTML = '<tr><td colspan="4"><div class="empty-state">No votes recorded yet.</div></td></tr>';
      return;
    }

    // Sort by timestamp newest first
    const sortedVotes = [...votes].sort((a,b) => b.timestamp - a.timestamp);

    sortedVotes.forEach(v => {
      const tr = document.createElement('tr');
      const date = new Date(v.timestamp).toLocaleString();
      const currentOpt = optionsInfo[v.option] || {title: 'Unknown', icon: '?'};
      
      tr.innerHTML = `
        <td><strong>${v.email}</strong></td>
        <td style="color: var(--text-muted); font-size: 13px;">${date}</td>
        <td>
          <div class="vote-chip">
            <span>${currentOpt.icon}</span> ${currentOpt.title}
          </div>
        </td>
        <td>
           <span class="status-verified">✓ Enregistré</span>
        </td>
      `;
      votesList.appendChild(tr);
    });
  }

  // Initial load
  fetchStats();

  // Real-time auto refresh every 3 seconds to feel instantly responsive
  setInterval(fetchStats, 3000);
});
