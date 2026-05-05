let isEnabled = true;

// Prevent websites from intercepting and blocking copy, cut, paste, and selection events
const forceAllow = (e) => {
    if (!isEnabled) return;
    e.stopImmediatePropagation();
};

const events = ['copy', 'cut', 'paste', 'selectstart', 'contextmenu', 'dragstart'];
events.forEach(evt => {
    window.addEventListener(evt, forceAllow, true); // Use window for absolute top priority in capture phase
});

// Specifically protect Ctrl+C, Ctrl+V, Cmd+C, Cmd+V, etc.
window.addEventListener('keydown', (e) => {
    if (!isEnabled) return;
    if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a', 'C', 'V', 'X', 'A'].includes(e.key)) {
        e.stopImmediatePropagation();
    }
}, true);

// Update document HTML element attribute for CSS injection
const updateHtmlAttribute = () => {
    if (isEnabled) {
        document.documentElement.setAttribute('data-force-copy-enabled', 'true');
    } else {
        document.documentElement.removeAttribute('data-force-copy-enabled');
    }
};

// Initial state fetch
chrome.storage.local.get(['isEnabled'], (result) => {
    isEnabled = result.isEnabled !== false;
    updateHtmlAttribute();
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "toggleState") {
        isEnabled = request.isEnabled;
        updateHtmlAttribute();
    }
});

// Advanced: Try to remove annoying anti-selection elements on active
const cleanupAnnoyances = () => {
    if (!isEnabled) return;
    
    // Clean body attributes
    const body = document.body;
    if (body) {
        body.onselectstart = null;
        body.oncopy = null;
        body.oncut = null;
        body.onpaste = null;
        body.oncontextmenu = null;
        body.ondragstart = null;
    }

    // Clean inline styles that use !important which CSS can't override
    const allElements = document.querySelectorAll('*');
    for (let i = 0; i < allElements.length; i++) {
        const el = allElements[i];
        if (el.style) {
            if (el.style.getPropertyValue('user-select') === 'none') {
                el.style.setProperty('user-select', 'text', 'important');
            }
            if (el.style.getPropertyValue('-webkit-user-select') === 'none') {
                el.style.setProperty('-webkit-user-select', 'text', 'important');
            }
        }
    }
};

// Run immediately and periodically to catch dynamically added restrictions
cleanupAnnoyances();
setInterval(cleanupAnnoyances, 2000);
