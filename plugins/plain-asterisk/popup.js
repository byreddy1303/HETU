const toggle = document.querySelector('#enabled');
const status = document.querySelector('#site');

async function showSiteSetting() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const key = plainAsteriskSiteKey(tab?.url);
  if (!key) {
    status.textContent = 'Unavailable on this page.';
    return;
  }

  const { hostname } = new URL(tab.url);
  const stored = await chrome.storage.local.get(key);
  toggle.checked = stored[key] !== false;
  status.textContent = hostname;
  toggle.disabled = false;

  toggle.addEventListener('change', async () => {
    const enabled = toggle.checked;
    toggle.disabled = true;
    try {
      if (enabled) {
        await chrome.storage.local.remove(key);
      } else {
        await chrome.storage.local.set({ [key]: false });
      }
      status.textContent = hostname;
    } catch {
      toggle.checked = !enabled;
      status.textContent = `Could not save the setting for ${hostname}.`;
    } finally {
      toggle.disabled = false;
    }
  });
}

showSiteSetting().catch(() => {
  status.textContent = 'Could not load the site setting.';
});
