// Content script for Ultimate Productivity Extension
console.log('Ultimate Productivity Extension content script loaded');

// State management
let focusModeActive = false;
let originalBodyStyle = '';
let distractionElements = [];

// Initialize content script
function initializeContentScript() {
    console.log('Initializing Ultimate Productivity content script');
    
    // Listen for messages from popup and background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        switch (request.action) {
            case 'toggleFocusMode':
                toggleFocusMode();
                sendResponse({ success: true, focusModeActive });
                break;
                
            case 'activateFocusMode':
                if (!focusModeActive) {
                    activateFocusMode();
                }
                sendResponse({ success: true, focusModeActive });
                break;
                
            case 'deactivateFocusMode':
                if (focusModeActive) {
                    deactivateFocusMode();
                }
                sendResponse({ success: true, focusModeActive });
                break;
                
            case 'activateYouTubeFocus':
                activateYouTubeFocus();
                sendResponse({ success: true });
                break;
                
            case 'blockYouTubeShorts':
                blockYouTubeShorts();
                sendResponse({ success: true });
                break;
                
            case 'getFocusModeState':
                sendResponse({ focusModeActive });
                break;
        }
    });
    
    // Check if focus mode should be active on page load
    chrome.storage.local.get(['focusModeActive'], (result) => {
        if (result.focusModeActive) {
            activateFocusMode();
        }
    });
}

// Toggle focus mode
function toggleFocusMode() {
    if (focusModeActive) {
        deactivateFocusMode();
    } else {
        activateFocusMode();
    }
}

// Activate focus mode
function activateFocusMode() {
    if (focusModeActive) return;
    
    console.log('Activating focus mode');
    focusModeActive = true;
    
    // Store original body style
    originalBodyStyle = document.body.style.cssText;
    
    // Apply focus mode styles
    applyFocusModeStyles();
    
    // Hide distracting elements
    hideDistractingElements();
    
    // Add focus mode indicator
    addFocusModeIndicator();
    
    // Update storage
    chrome.storage.local.set({ focusModeActive: true });
    
    // Show notification
    showFocusModeNotification('Focus mode activated! 🎯');
}

// Deactivate focus mode
function deactivateFocusMode() {
    if (!focusModeActive) return;
    
    console.log('Deactivating focus mode');
    focusModeActive = false;
    
    // Restore original body style
    document.body.style.cssText = originalBodyStyle;
    
    // Show hidden elements
    showDistractingElements();
    
    // Remove focus mode indicator
    removeFocusModeIndicator();
    
    // Update storage
    chrome.storage.local.set({ focusModeActive: false });
    
    // Show notification
    showFocusModeNotification('Focus mode deactivated');
}

// Apply focus mode styles
function applyFocusModeStyles() {
    const focusStyles = `
        body {
            background-color: #f8f9fa !important;
            color: #333 !important;
        }
        
        /* Dim non-essential content */
        .advertisement, .ad, .ads, .sidebar, .social-media, 
        .comments, .related-posts, .newsletter, .popup, 
        .modal, .overlay, .cookie-notice, .banner {
            opacity: 0.3 !important;
            filter: blur(2px) !important;
            pointer-events: none !important;
        }
        
        /* Highlight main content */
        main, article, .content, .post-content, .entry-content {
            background-color: white !important;
            box-shadow: 0 0 20px rgba(0,0,0,0.1) !important;
            border-radius: 8px !important;
            padding: 20px !important;
            margin: 20px auto !important;
            max-width: 800px !important;
        }
        
        /* Hide distracting elements */
        .social-share, .share-buttons, .follow-us, .subscribe,
        .newsletter-signup, .related-articles, .trending,
        .most-popular, .recommended, .suggested {
            display: none !important;
        }
    `;
    
    // Create and inject styles
    const styleSheet = document.createElement('style');
    styleSheet.id = 'ultimate-productivity-focus-styles';
    styleSheet.textContent = focusStyles;
    document.head.appendChild(styleSheet);
}

// Hide distracting elements
function hideDistractingElements() {
    const distractingSelectors = [
        '.advertisement', '.ad', '.ads', '.sidebar', '.social-media',
        '.comments', '.related-posts', '.newsletter', '.popup',
        '.modal', '.overlay', '.cookie-notice', '.banner',
        '.social-share', '.share-buttons', '.follow-us', '.subscribe',
        '.newsletter-signup', '.related-articles', '.trending',
        '.most-popular', '.recommended', '.suggested',
        '[class*="ad-"]', '[class*="advertisement"]', '[id*="ad-"]',
        '[class*="social"]', '[class*="share"]', '[class*="follow"]'
    ];
    
    distractingSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            if (element.style.display !== 'none') {
                element.setAttribute('data-ultimate-productivity-hidden', 'true');
                element.style.display = 'none';
                distractionElements.push(element);
            }
        });
    });
}

// Show distracting elements
function showDistractingElements() {
    distractionElements.forEach(element => {
        element.style.display = '';
        element.removeAttribute('data-ultimate-productivity-hidden');
    });
    distractionElements = [];
    
    // Remove focus styles
    const focusStyles = document.getElementById('ultimate-productivity-focus-styles');
    if (focusStyles) {
        focusStyles.remove();
    }
}

// Add focus mode indicator
function addFocusModeIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'ultimate-productivity-indicator';
    indicator.innerHTML = '🎯 Focus Mode Active';
    indicator.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 10px 15px;
        border-radius: 25px;
        font-size: 14px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        cursor: pointer;
        transition: all 0.3s ease;
    `;
    
    // Add click handler to toggle focus mode
    indicator.addEventListener('click', toggleFocusMode);
    
    document.body.appendChild(indicator);
}

// Remove focus mode indicator
function removeFocusModeIndicator() {
    const indicator = document.getElementById('ultimate-productivity-indicator');
    if (indicator) {
        indicator.remove();
    }
}

// Show focus mode notification
function showFocusModeNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0,0,0,0.9);
        color: white;
        padding: 20px 30px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: 600;
        z-index: 10001;
        animation: fadeInOut 3s ease;
        pointer-events: none;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add CSS animation for notification
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
        20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
    }
`;
document.head.appendChild(notificationStyle);

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
    // Ctrl/Cmd + Shift + F to toggle focus mode
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'F') {
        event.preventDefault();
        toggleFocusMode();
    }
});

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeContentScript);
} else {
    initializeContentScript();
}

// YouTube-specific functions
function activateYouTubeFocus() {
    console.log('Activating YouTube Focus Mode');
    
    // Hide distracting elements on YouTube
    const distractingSelectors = [
        '#secondary', // Sidebar
        '#comments', // Comments section
        '#related', // Related videos
        '.ytd-reel-shelf-renderer', // Shorts shelf
        '.ytd-shorts', // Shorts videos
        '#masthead-ad', // Header ads
        '.ytd-promoted-sparkles-web-renderer', // Promoted content
        '.ytd-video-masthead-ad-renderer', // Video ads
        '.ytd-compact-promoted-video-renderer', // Promoted videos
        '.ytd-rich-shelf-renderer[is-shorts]' // Shorts shelves
    ];
    
    distractingSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            element.style.display = 'none';
            element.setAttribute('data-youtube-focus-hidden', 'true');
        });
    });
    
    // Add YouTube focus overlay
    addYouTubeFocusOverlay();
    
    showFocusModeNotification('YouTube Focus Mode activated! 🎥');
}

function blockYouTubeShorts() {
    console.log('Blocking YouTube Shorts');
    
    // Block Shorts tab
    const shortsTab = document.querySelector('a[href*="/shorts/"]');
    if (shortsTab) {
        shortsTab.style.display = 'none';
    }
    
    // Block Shorts shelf
    const shortsShelves = document.querySelectorAll('.ytd-reel-shelf-renderer');
    shortsShelves.forEach(shelf => {
        shelf.style.display = 'none';
    });
    
    // Block individual Shorts videos
    const shortsVideos = document.querySelectorAll('.ytd-shorts');
    shortsVideos.forEach(video => {
        video.style.display = 'none';
    });
    
    // Block Shorts in search results
    const shortsInSearch = document.querySelectorAll('ytd-video-renderer[is-shorts]');
    shortsInSearch.forEach(video => {
        video.style.display = 'none';
    });
    
    showFocusModeNotification('YouTube Shorts blocked! 🚫');
}

function addYouTubeFocusOverlay() {
    // Remove existing overlay if any
    const existingOverlay = document.getElementById('youtube-focus-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
    }
    
    const overlay = document.createElement('div');
    overlay.id = 'youtube-focus-overlay';
    overlay.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #ff0000 0%, #cc0000 100%);
            color: white;
            padding: 12px 20px;
            border-radius: 25px;
            font-size: 14px;
            font-weight: 600;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            cursor: pointer;
            transition: all 0.3s ease;
        ">
            🎥 YouTube Focus Active
        </div>
    `;
    
    // Add click handler to remove focus mode
    overlay.addEventListener('click', () => {
        removeYouTubeFocus();
    });
    
    document.body.appendChild(overlay);
}

function removeYouTubeFocus() {
    // Show hidden elements
    const hiddenElements = document.querySelectorAll('[data-youtube-focus-hidden="true"]');
    hiddenElements.forEach(element => {
        element.style.display = '';
        element.removeAttribute('data-youtube-focus-hidden');
    });
    
    // Remove overlay
    const overlay = document.getElementById('youtube-focus-overlay');
    if (overlay) {
        overlay.remove();
    }
    
    showFocusModeNotification('YouTube Focus Mode deactivated');
}

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        toggleFocusMode,
        activateFocusMode,
        deactivateFocusMode,
        focusModeActive,
        activateYouTubeFocus,
        blockYouTubeShorts,
        removeYouTubeFocus
    };
}
