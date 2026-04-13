// ZenMark Browser Extension - Config Management

const DEFAULT_API_URL = '';

// Get configuration
async function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['apiUrl', 'apiKey'], (result) => {
      resolve({
        apiUrl: result.apiUrl || DEFAULT_API_URL,
        apiKey: result.apiKey || ''
      });
    });
  });
}

// Save configuration
function saveConfigToStorage(config) {
  return new Promise((resolve) => {
    chrome.storage.local.set(config, resolve);
  });
}

// Check if extension is configured
async function isConfigured() {
  const config = await getConfig();
  return !!config.apiUrl;
}

// Get current tab URL and title
async function getCurrentTab() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        resolve({
          url: tabs[0].url,
          title: tabs[0].title
        });
      } else {
        resolve({ url: '', title: '' });
      }
    });
  });
}
