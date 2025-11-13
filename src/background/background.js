// Background script for Notion Meeting Exporter

chrome.action.onClicked.addListener(async (tab) => {
  // Check if the current tab is a Notion page
  if (tab.url.includes('notion.site') || tab.url.includes('notion.so')) {
    // Send message to content script to show modal
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'showModal' });
    } catch (error) {
      console.error('Error showing modal:', error);
    }
  } else {
    // Show error for non-Notion pages using an alert
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          alert('Notion Meeting Exporter\n\nThis extension only works on Notion pages.\n\nPlease navigate to a Notion meeting notes page (notion.site or notion.so).');
        }
      });
    } catch (error) {
      console.log('Cannot show alert on this page type');
    }
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'download') {
    // Handle file download
    chrome.downloads.download({
      url: request.url,
      filename: request.filename,
      saveAs: false
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, downloadId: downloadId });
      }
    });
    return true;
  }
});
