// Popup Script for Betting Monitor Extension

const SERVER_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
  initializePopup();
  setupEventListeners();
});

async function initializePopup() {
  await checkServerStatus();
  await loadStats();
  await loadRecentActivity();
}

function setupEventListeners() {
  document.getElementById('syncBtn').addEventListener('click', async () => {
    const btn = document.getElementById('syncBtn');
    btn.disabled = true;
    btn.textContent = '⏳ Syncing...';
    
    chrome.runtime.sendMessage({ action: 'syncOfflineData' }, (response) => {
      btn.disabled = false;
      btn.textContent = '🔄 Sync Offline Data';
      if (response) {
        alert(`Synced ${response.synced} items. ${response.remaining} failed.`);
      }
      loadStats();
    });
  });

  document.getElementById('openFolderBtn').addEventListener('click', () => {
    alert('Data saved in: betting-monitor/server/data/');
  });
}

async function checkServerStatus() {
  try {
    const response = await fetch(`${SERVER_URL}/api/status`);
    updateStatus(response.ok, response.ok ? 'Connected' : 'Error');
  } catch (error) {
    updateStatus(false, 'Disconnected');
  }
}

function updateStatus(isConnected, message) {
  const dot = document.getElementById('statusDot');
  const text = document.getElementById('statusText');
  dot.className = isConnected ? 'dot connected' : 'dot disconnected';
  text.textContent = message;
  text.style.color = isConnected ? '#4CAF50' : '#f44336';
}

async function loadStats() {
  try {
    const response = await fetch(`${SERVER_URL}/api/stats/today`);
    if (response.ok) {
      const stats = await response.json();
      document.getElementById('visitCount').textContent = stats.visits || 0;
      document.getElementById('betCount').textContent = stats.bets || 0;
      document.getElementById('dataSize').textContent = (stats.dataSize / 1024 / 1024).toFixed(2) + ' MB';
    }
  } catch (error) { console.error(error); }
}

async function loadRecentActivity() {
  try {
    const response = await fetch(`${SERVER_URL}/api/activity/recent`);
    if (response.ok) {
      const activities = await response.json();
      const list = document.getElementById('activityList');
      if (activities.length === 0) {
        list.innerHTML = '<li class="empty">No recent activity</li>';
        return;
      }
      list.innerHTML = activities.slice(0, 5).map(a => 
        `<li><b>${a.type}</b> - ${new Date(a.timestamp).toLocaleTimeString()}</li>`
      ).join('');
    }
  } catch (error) { console.error(error); }
}