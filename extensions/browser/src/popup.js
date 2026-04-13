// ZenMark Browser Extension - Popup Script

document.addEventListener('DOMContentLoaded', init);

async function init() {
  const mainContent = document.getElementById('main-content');
  const setupSection = document.getElementById('setup-section');
  const loading = document.getElementById('loading');
  
  const configured = await isConfigured();
  
  loading.classList.add('hidden');
  
  if (configured) {
    setupSection.classList.add('hidden');
    mainContent.classList.remove('hidden');
    await populateCurrentPage();
  } else {
    setupSection.classList.remove('hidden');
    mainContent.classList.add('hidden');
  }
}

async function populateCurrentPage() {
  const tab = await getCurrentTab();
  
  if (tab.url && tab.url.startsWith('http')) {
    document.getElementById('title').value = tab.title || '';
    document.getElementById('url').value = tab.url || '';
  }
}

async function saveConfig() {
  const apiUrl = document.getElementById('api-url').value.trim();
  
  if (!apiUrl) {
    showStatus('Please enter an API URL', 'error');
    return;
  }
  
  // Validate URL format
  try {
    new URL(apiUrl);
  } catch {
    showStatus('Please enter a valid URL', 'error');
    return;
  }
  
  await saveConfigToStorage({ apiUrl });
  
  // Reload popup
  window.location.reload();
}

async function saveBookmark() {
  const title = document.getElementById('title').value.trim();
  const url = document.getElementById('url').value.trim();
  const note = document.getElementById('note').value.trim();
  const saveBtn = document.getElementById('save-btn');
  
  if (!title) {
    showStatus('Please enter a title', 'error');
    return;
  }
  
  if (!url) {
    showStatus('Please enter a URL', 'error');
    return;
  }
  
  // Validate URL format
  try {
    new URL(url);
  } catch {
    showStatus('Please enter a valid URL', 'error');
    return;
  }
  
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';
  
  const config = await getConfig();
  
  try {
    const response = await fetch(`${config.apiUrl}/api/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'link',
        title,
        url,
        note: note || null
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save bookmark');
    }
    
    showStatus('Bookmark saved!', 'success');
    
    // Clear form after short delay
    setTimeout(() => {
      document.getElementById('title').value = '';
      document.getElementById('url').value = '';
      document.getElementById('note').value = '';
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Bookmark';
    }, 1500);
    
  } catch (error) {
    showStatus(error.message || 'Failed to save bookmark', 'error');
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Bookmark';
  }
}

async function openDashboard() {
  const config = await getConfig();
  if (config.apiUrl) {
    chrome.tabs.create({ url: config.apiUrl });
  }
}

function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    status.className = 'status';
  }, 3000);
}
