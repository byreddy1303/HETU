(() => {
  let enabled = false;
  let insertingLiteral = false;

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

  function isProseMirror(target) {
    return (
      target instanceof HTMLElement &&
      target.isContentEditable &&
      target.classList.contains('ProseMirror')
    );
  }

  function pasteText(target, text) {
    // ProseMirror applies typing rules to native DOM edits. Its paste handler
    // updates the editor model directly. This payload stays off the clipboard.
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', text);
    return !target.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        composed: true,
        clipboardData
      })
    );
  }

  function blockHasAsterisk(target) {
    const selection = target.getRootNode().getSelection();
    if (!selection?.rangeCount) return false;
    const node = selection.getRangeAt(0).startContainer;
    if (!target.contains(node)) return false;
    const element = node instanceof Element ? node : node.parentElement;
    const block = element.closest('p, h1, h2, h3, h4, h5, h6, pre, li, td, th, blockquote');
    return (target.contains(block) ? block : target).textContent.includes('*');
  }

  function insertLiteral(target) {
    if (isProseMirror(target) && pasteText(target, '*')) return;
    insertingLiteral = true;
    try {
      // The native edit keeps the caret, selection, and undo history in sync.
      document.execCommand('insertText', false, '*');
    } finally {
      insertingLiteral = false;
    }
  }

  window.addEventListener(
    'beforeinput',
    (e) => {
      if (!enabled || !e.cancelable || e.isComposing || e.inputType !== 'insertText' || !e.data)
        return;
      const target = e.composedPath()[0];
      // Typing after an asterisk can make the editor reinterpret earlier text.
      if (!isProseMirror(target) || !blockHasAsterisk(target) || !pasteText(target, e.data)) return;
      e.stopImmediatePropagation();
      e.preventDefault();
    },
    { capture: true }
  );

  window.addEventListener(
    'input',
    (e) => {
      if (!insertingLiteral || !e.isTrusted || e.inputType !== 'insertText' || e.data !== '*') {
        return;
      }

      e.stopImmediatePropagation();
      // Notify the page that the value changed without replaying typed input.
      e.composedPath()[0].dispatchEvent(
        new InputEvent('input', {
          inputType: 'insertReplacementText',
          bubbles: true,
          composed: true
        })
      );
    },
    { capture: true }
  );

  window.addEventListener(
    'keydown',
    (e) => {
      if (!enabled || e.key !== '*' || e.isComposing || e.metaKey) return;
      if ((e.ctrlKey || e.altKey) && !e.getModifierState('AltGraph')) return;
      const target = e.composedPath()[0];
      if (!canInsertText(target)) return;

      e.stopImmediatePropagation();
      e.preventDefault();
      insertLiteral(target);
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
