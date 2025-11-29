// Background service worker for Bookmark Manager Extension

// Handle installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Bookmark Manager Extension installed');
    // Open welcome page or setup wizard
  } else if (details.reason === 'update') {
    console.log('Bookmark Manager Extension updated');
  }
});

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'quick-add') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && tab.url && tab.title) {
      // Send message to popup to add current page
      chrome.runtime.sendMessage({
        type: 'QUICK_ADD_BOOKMARK',
        data: {
          url: tab.url,
          title: tab.title,
          favicon: tab.favIconUrl,
        },
      });
    }
  }
});

// Handle messages from popup/content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CURRENT_TAB') {
    chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
      sendResponse({ tab });
    });
    return true; // Keep channel open for async response
  }

  if (message.type === 'CHECK_URL_STATUS') {
    fetch(message.url, { method: 'HEAD', mode: 'no-cors' })
      .then((response) => {
        if (response.ok || response.type === 'opaque') {
          sendResponse({ status: 'valid' });
        } else {
          sendResponse({ status: 'broken' });
        }
      })
      .catch(() => {
        sendResponse({ status: 'broken' });
      });
    return true;
  }
});

// Periodic tasks (e.g., broken link checking, cleanup old trash items)
chrome.alarms.create('daily-maintenance', { periodInMinutes: 1440 }); // 24 hours

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'daily-maintenance') {
    console.log('Running daily maintenance tasks');
    // Cleanup trash items older than retention period
    // Check for broken links if enabled
    // Auto-backup if enabled
  }
});

export {};
