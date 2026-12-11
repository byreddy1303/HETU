importScripts('settings.js');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message === 'plain-asterisk:get-site-key') {
    // Editors inside frames use the setting for the site shown in the tab.
    sendResponse(plainAsteriskSiteKey(sender.tab?.url));
  }
});
