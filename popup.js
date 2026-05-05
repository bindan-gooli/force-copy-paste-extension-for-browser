document.addEventListener('DOMContentLoaded', () => {
    const toggleSwitch = document.getElementById('toggleSwitch');
    const statusText = document.getElementById('statusText');

    // Load initial state
    chrome.storage.local.get(['isEnabled'], (result) => {
        const isEnabled = result.isEnabled !== false; // Default to true
        toggleSwitch.checked = isEnabled;
        updateStatusText(isEnabled);
    });

    // Handle toggle change
    toggleSwitch.addEventListener('change', (e) => {
        const isEnabled = e.target.checked;
        chrome.storage.local.set({ isEnabled });
        updateStatusText(isEnabled);
        
        // Notify active tabs
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {action: "toggleState", isEnabled: isEnabled});
            }
        });
    });

    function updateStatusText(isEnabled) {
        if (isEnabled) {
            statusText.textContent = 'Active';
            statusText.classList.remove('disabled');
        } else {
            statusText.textContent = 'Disabled';
            statusText.classList.add('disabled');
        }
    }
});
