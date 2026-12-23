// Advanced Background Service Worker - Raw Data Capture

const SERVER_URL = 'http://localhost:3000';
let serverConnected = true;

// Listen for web requests to capture Headers and Body
chrome.webRequest.onBeforeRequest.addListener(
  async (details) => {
    const siteName = extractSiteName(details.url);
    if (siteName && isRelevantRequest(details)) {
      await captureRequestDetails(details, siteName);
    }
  },
  { urls: ["<all_urls>"] },
  ["requestBody"] // Crucial for capturing POST data (Logins/Bets)
);

// Helper: Extract Site Name
function extractSiteName(url) {
  if (!url) return null;
  const sites = ['1xbet.com', '1xbet.net', 'melbet.com', 'melbet.org'];
  for (const site of sites) {
    if (url.includes(site)) return site.replace('.', '_');
  }
  return null;
}

// Helper: Filter relevant requests
function isRelevantRequest(details) {
  // Capture everything for now to ensure nothing is missed
  return true; 
}

// Capture Request Details (Headers + Body)
async function captureRequestDetails(details, siteName) {
  try {
    let requestBody = null;
    
    // Decode Request Body (Form Data or JSON)
    if (details.requestBody) {
      if (details.requestBody.formData) {
        requestBody = details.requestBody.formData;
      } else if (details.requestBody.raw) {
        try {
          const decoder = new TextDecoder('utf-8');
          requestBody = decoder.decode(details.requestBody.raw[0].bytes);
        } catch (e) {
          requestBody = '[Binary Data]';
        }
      }
    }

    const networkData = {
      type: 'network_request_raw',
      site: siteName,
      timestamp: new Date().toISOString(),
      requestId: details.requestId,
      method: details.method,
      url: details.url,
      requestHeaders: details.requestHeaders || [], // Includes Auth Tokens/Cookies in headers
      requestBody: requestBody, // Includes Passwords/Form Data
      tabId: details.tabId
    };

    await sendDataToServer(networkData);
    
  } catch (error) {
    console.error('[Monitor] Error capturing request:', error);
  }
}

// Send Data to Local Server
async function sendDataToServer(data) {
  try {
    const response = await fetch(`${SERVER_URL}/api/save-data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error(`Server returned ${response.status}`);
    serverConnected = true;
  } catch (error) {
    serverConnected = false;
    console.warn('[Monitor] Server offline. Queuing data.');
    const existing = await chrome.storage.local.get(['offlineQueue']);
    const queue = existing.offlineQueue || [];
    queue.push(data);
    await chrome.storage.local.set({ offlineQueue: queue });
  }
}

// Sync Offline Data when server is back
async function syncOfflineData() {
  const existing = await chrome.storage.local.get(['offlineQueue']);
  const queue = existing.offlineQueue || [];
  const remaining = [];

  for (const data of queue) {
    try {
      await sendDataToServer(data);
    } catch (error) {
      remaining.push(data);
    }
  }

  await chrome.storage.local.set({ offlineQueue: remaining });
  return { synced: queue.length - remaining.length, remaining: remaining.length };
}

// Message Listener
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'captureData') {
    // Data from Content Script (DOM/Storage)
    const siteName = extractSiteName(sender.tab?.url || message.data.url || '') || 'unknown';
    sendDataToServer({ ...message.data, site: siteName }).then(() => sendResponse({ success: true }));
    return true;
  }
  if (message.action === 'syncOfflineData') {
    syncOfflineData().then(sendResponse);
    return true;
  }
  if (message.action === 'getStatus') {
    sendResponse({ connected: serverConnected });
  }
});

console.log('[Monitor Pro] Background worker started. Capturing RAW data.');