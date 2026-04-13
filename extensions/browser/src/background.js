// ZenMark Browser Extension - Background Script

// Listen for keyboard shortcut
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'save-bookmark') {
    // Get current tab and save bookmark directly
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0] && tabs[0].url && tabs[0].url.startsWith('http')) {
      await saveBookmarkDirect(tabs[0].url, tabs[0].title);
    }
  }
});

async function saveBookmarkDirect(url, title) {
  const config = await getConfig();
  
  if (!config.apiUrl) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'public/icon-48.png',
      title: 'ZenMark',
      message: 'Please configure your ZenMark API URL first'
    });
    return;
  }
  
  try {
    const response = await fetch(`${config.apiUrl}/api/bookmarks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'link',
        title: title || url,
        url
      })
    });
    
    if (response.ok) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'public/icon-48.png',
        title: 'ZenMark',
        message: 'Bookmark saved!'
      });
    } else {
      throw new Error('Failed to save');
    }
  } catch (error) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'public/icon-48.png',
      title: 'ZenMark',
      message: 'Failed to save bookmark'
    });
  }
}

// Context menu for saving links
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-to-zenmark',
    title: 'Save to ZenMark',
    contexts: ['link']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'save-to-zenmark' && info.linkUrl) {
    await saveBookmarkDirect(info.linkUrl, info.linkUrl);
  }
});

// Helper function to get config
function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['apiUrl'], (result) => {
      resolve({
        apiUrl: result.apiUrl || ''
      });
    });
  });
}
