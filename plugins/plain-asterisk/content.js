(() => {
  let enabled = false;

  function canInsertText(target) {
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      return (
        !target.readOnly &&
        !target.matches(':disabled') &&
        (target.selectionStart !== null || target.type === 'email')
      );
    }
    return target instanceof HTMLElement && target.isContentEditable;
  }

  window.addEventListener(
    'keydown',
    (e) => {
      if (!enabled || e.key !== '*' || e.isComposing || e.metaKey) return;
      if ((e.ctrlKey || e.altKey) && !e.getModifierState('AltGraph')) return;
      if (!canInsertText(e.composedPath()[0])) return;

      e.stopImmediatePropagation();
      e.preventDefault();
      // Use Chromium's editing command to replace the selection, keep undo,
      // and notify the editor of the change without a second keyboard event.
      document.execCommand('insertText', false, '*');
    },
    { capture: true }
  );

  async function loadSiteSetting() {
    const key =
      window === window.top
        ? plainAsteriskSiteKey(location.href)
        : await chrome.runtime.sendMessage('plain-asterisk:get-site-key');
    if (!key) return;

    let receivedChange = false;
    chrome.storage.local.onChanged.addListener((changes) => {
      if (!Object.hasOwn(changes, key)) return;
      receivedChange = true;
      enabled = changes[key].newValue !== false;
    });
    const stored = await chrome.storage.local.get(key);
    if (!receivedChange) enabled = stored[key] !== false;
  }

  loadSiteSetting().catch((error) => {
    console.warn('Plain Asterisk could not load the site setting.', error);
  });
})();
