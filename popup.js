// Popup script for Ultimate Productivity Extension
document.addEventListener('DOMContentLoaded', function() {
	// Initialize the popup
	initializePopup();
	
	// Set up event listeners
	setupEventListeners();
	
	// Load saved data
	loadSavedData();
});

function initializePopup() {
	console.log('Ultimate Productivity Extension popup initialized');
}

function setupEventListeners() {
	// Study Mode toggle
	document.getElementById('study-mode-toggle').addEventListener('click', function() {
		toggleStudyMode();
	});
	
	// YouTube controls
	document.getElementById('youtube-focus').addEventListener('click', function() {
		activateYouTubeFocus();
	});
	
	document.getElementById('youtube-block-shorts').addEventListener('click', function() {
		blockYouTubeShorts();
	});
	
	document.getElementById('youtube-study-playlist').addEventListener('click', function() {
		openStudyPlaylist();
	});
	
	// Blocked sites management
	document.getElementById('add-site-btn').addEventListener('click', function() {
		addBlockedSite();
	});
	
	document.getElementById('new-site-input').addEventListener('keypress', function(e) {
		if (e.key === 'Enter') {
			e.preventDefault(); // Prevent any default form submission behavior
			addBlockedSite();
		}
	});
	
	// Focus Mode button
	document.getElementById('focus-mode').addEventListener('click', function() {
		toggleFocusMode();
	});
	
	// Save Tab button
	document.getElementById('save-tab').addEventListener('click', function() {
		saveCurrentTab();
	});
	
	// Quick Notes button
	document.getElementById('quick-notes').addEventListener('click', function() {
		openQuickNotes();
	});
	
	// Dark Mode toggle
	document.getElementById('dark-mode').addEventListener('change', function() {
		toggleDarkMode(this.checked);
	});
	
	// Notifications toggle
	document.getElementById('notifications').addEventListener('change', function() {
		toggleNotifications(this.checked);
	});
}

async function toggleFocusMode() {
	try {
		// Get current active tab
		const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
		
		// Send message to content script to toggle focus mode
		await chrome.tabs.sendMessage(tab.id, { action: 'toggleFocusMode' });
		
		// Update button text
		const button = document.getElementById('focus-mode');
		button.innerHTML = '<span class="icon">🎯</span>Focus Mode Active';
		button.style.background = '#28a745';
		button.style.color = 'white';
		
		// Show notification
		showNotification('Focus mode activated!', 'success');
		
	} catch (error) {
		console.error('Error toggling focus mode:', error);
		showNotification('Error activating focus mode', 'error');
	}
}

async function saveCurrentTab() {
	try {
		// Get current active tab
		const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
		
		// Create saved item object
		const savedItem = {
			id: Date.now(),
			title: tab.title,
			url: tab.url,
			timestamp: new Date().toISOString()
		};
		
		// Save to storage
		const result = await chrome.storage.local.get(['savedTabs']);
		const savedTabs = result.savedTabs || [];
		savedTabs.push(savedItem);
		
		await chrome.storage.local.set({ savedTabs: savedTabs });
		
		// Update UI
		updateSavedItemsList(savedTabs);
		
		// Show notification
		showNotification('Tab saved successfully!', 'success');
		
	} catch (error) {
		console.error('Error saving tab:', error);
		showNotification('Error saving tab', 'error');
	}
}

function openQuickNotes() {
	// Create a simple notes interface
	const notesHtml = `
        <div style="padding: 20px;">
            <h3>Quick Notes</h3>
            <textarea id="quick-notes-text" placeholder="Write your notes here..." 
                style="width: 100%; height: 200px; margin: 10px 0; padding: 10px; border: 1px solid #ddd; border-radius: 4px;"></textarea>
            <div style="display: flex; gap: 10px;">
                <button id="save-notes" style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">Save</button>
                <button id="close-notes" style="padding: 8px 16px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
        </div>
    `;
	
	// For now, just show an alert with notes functionality
	const notes = prompt('Quick Notes:\n\nEnter your notes here:');
	if (notes) {
		saveNotes(notes);
	}
}

async function saveNotes(notes) {
	try {
		const result = await chrome.storage.local.get(['quickNotes']);
		const savedNotes = result.quickNotes || [];
		savedNotes.push({
			id: Date.now(),
			content: notes,
			timestamp: new Date().toISOString()
		});
		
		await chrome.storage.local.set({ quickNotes: savedNotes });
		showNotification('Notes saved successfully!', 'success');
	} catch (error) {
		console.error('Error saving notes:', error);
		showNotification('Error saving notes', 'error');
	}
}

async function toggleDarkMode(enabled) {
	try {
		await chrome.storage.local.set({ darkMode: enabled });
		
		if (enabled) {
			document.body.classList.add('dark-mode');
		} else {
			document.body.classList.remove('dark-mode');
		}
		
		showNotification(enabled ? 'Dark mode enabled' : 'Dark mode disabled', 'info');
	} catch (error) {
		console.error('Error toggling dark mode:', error);
	}
}

async function toggleNotifications(enabled) {
	try {
		await chrome.storage.local.set({ notifications: enabled });
		showNotification(enabled ? 'Notifications enabled' : 'Notifications disabled', 'info');
	} catch (error) {
		console.error('Error toggling notifications:', error);
	}
}

// Study Mode Functions
async function toggleStudyMode() {
	try {
		await chrome.runtime.sendMessage({ action: 'toggleStudyMode' });
		// Read the final state from storage to avoid race/timing issues
		const { studyModeActive } = await chrome.storage.local.get(['studyModeActive']);
		updateStudyModeUI(studyModeActive);
		showNotification(studyModeActive ? 'Study Mode Activated! 📚' : 'Study Mode Deactivated', studyModeActive ? 'success' : 'info');
	} catch (error) {
		console.error('Error toggling study mode:', error);
		showNotification('Error toggling study mode', 'error');
	}
}

function updateStudyModeUI(isActive) {
	const button = document.getElementById('study-mode-toggle');
	const statusIndicator = document.querySelector('.status-indicator');
	const statusText = document.querySelector('.status-text');
	
	if (isActive) {
		button.classList.add('active');
		button.innerHTML = '<span class="icon">🚫</span><span class="btn-text">Deactivate Study Mode</span>';
		statusIndicator.classList.add('active');
		statusText.textContent = 'Study Mode: ON';
	} else {
		button.classList.remove('active');
		button.innerHTML = '<span class="icon">📚</span><span class="btn-text">Activate Study Mode</span>';
		statusIndicator.classList.remove('active');
		statusText.textContent = 'Study Mode: OFF';
	}
}

// YouTube Functions
async function activateYouTubeFocus() {
	try {
		const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
		
		if (tab.url.includes('youtube.com')) {
			await chrome.tabs.sendMessage(tab.id, { action: 'activateYouTubeFocus' });
			showNotification('YouTube Focus Mode activated! 🎥', 'success');
		} else {
			showNotification('Please navigate to YouTube first', 'info');
		}
	} catch (error) {
		console.error('Error activating YouTube focus:', error);
		showNotification('Error activating YouTube focus', 'error');
	}
}

async function blockYouTubeShorts() {
	try {
		const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
		
		if (tab.url.includes('youtube.com')) {
			await chrome.tabs.sendMessage(tab.id, { action: 'blockYouTubeShorts' });
			showNotification('YouTube Shorts blocked! 🚫', 'success');
		} else {
			showNotification('Please navigate to YouTube first', 'info');
		}
	} catch (error) {
		console.error('Error blocking YouTube shorts:', error);
		showNotification('Error blocking YouTube shorts', 'error');
	}
}

function openStudyPlaylist() {
	const studyPlaylists = [
		'https://www.youtube.com/playlist?list=PLZHQObOWTQDMsr9K-rj53DwVRMYO3t5Yr', // 3Blue1Brown
		'https://www.youtube.com/playlist?list=PLZHQObOWTQDNOqXg0Wqg2T2y4X2k1y2y2', // Khan Academy
		'https://www.youtube.com/playlist?list=PLZHQObOWTQDNOqXg0Wqg2T2y4X2k1y2y3'  // MIT OpenCourseWare
	];
	
	const randomPlaylist = studyPlaylists[Math.floor(Math.random() * studyPlaylists.length)];
	chrome.tabs.create({ url: randomPlaylist });
	showNotification('Opening study playlist! 📋', 'info');
}

// Blocked Sites Management
async function addBlockedSite() {
	const input = document.getElementById('new-site-input');
	const site = input.value.trim();
	
	if (!site) {
		showNotification('Please enter a site to block', 'info');
		return;
	}
	
	try {
		const response = await chrome.runtime.sendMessage({ 
			action: 'addBlockedSite', 
			site: site 
		});
		
		if (response && response.success) {
			input.value = '';
			updateBlockedSitesList(response.blockedSites);
			showNotification(`Added ${site} to blocked sites`, 'success');
		} else {
			const errorMessage = response?.error || 'Please enter a valid domain like example.com';
			showNotification(errorMessage, 'info');
		}
	} catch (error) {
		console.error('Error adding blocked site:', error);
		showNotification('Error adding blocked site', 'error');
	}
}

async function removeBlockedSite(site) {
	try {
		const response = await chrome.runtime.sendMessage({ 
			action: 'removeBlockedSite', 
			site: site 
		});
		
		if (response && response.success) {
			updateBlockedSitesList(response.blockedSites);
			showNotification(`Removed ${site} from blocked sites`, 'success');
		}
	} catch (error) {
		console.error('Error removing blocked site:', error);
		showNotification('Error removing blocked site', 'error');
	}
}

function updateBlockedSitesList(blockedSites) {
	const container = document.getElementById('blocked-sites-list');
	
	if (blockedSites.length === 0) {
		container.innerHTML = '<p class="empty-state">No sites blocked yet</p>';
		return;
	}
	
	const itemsHtml = blockedSites.map(site => `
        <div class="blocked-site-item">
            <div class="blocked-site-url" title="${site}">${site}</div>
            <button class="remove-site-btn" data-site="${site}" title="Remove">×</button>
        </div>
    `).join('');
	
	container.innerHTML = itemsHtml;
	
	// Add event listeners to all remove buttons
	const removeButtons = container.querySelectorAll('.remove-site-btn');
	removeButtons.forEach(button => {
		button.addEventListener('click', function() {
			const site = this.getAttribute('data-site');
			removeBlockedSite(site);
		});
	});
}

async function loadSavedData() {
	try {
		// Load saved tabs and settings
		const result = await chrome.storage.local.get([
			'savedTabs', 'darkMode', 'notifications', 'quickNotes', 
			'studyModeActive', 'blockedSites'
		]);
		
		// Update saved items list
		if (result.savedTabs) {
			updateSavedItemsList(result.savedTabs);
		}
		
		// Update study mode UI
		if (result.studyModeActive !== undefined) {
			updateStudyModeUI(result.studyModeActive);
		}
		
		// Update blocked sites list
		if (result.blockedSites) {
			updateBlockedSitesList(result.blockedSites);
		}
		
		// Update settings
		if (result.darkMode) {
			document.getElementById('dark-mode').checked = true;
			document.body.classList.add('dark-mode');
		}
		
		if (result.notifications) {
			document.getElementById('notifications').checked = true;
		}
		
	} catch (error) {
		console.error('Error loading saved data:', error);
	}
}

function updateSavedItemsList(savedTabs) {
	const container = document.getElementById('saved-items');
	
	if (savedTabs.length === 0) {
		container.innerHTML = '<p class="empty-state">No saved items yet</p>';
		return;
	}
	
	const itemsHtml = savedTabs.map(tab => `
        <div class="saved-item">
            <div class="saved-item-title" title="${tab.title}">${tab.title}</div>
            <div class="saved-item-actions">
                <button class="saved-item-btn open-tab-btn" data-url="${tab.url}" title="Open">🔗</button>
                <button class="saved-item-btn remove-tab-btn" data-id="${tab.id}" title="Remove">🗑️</button>
            </div>
        </div>
    `).join('');
	
	container.innerHTML = itemsHtml;
	
	// Add event listeners to open tab buttons
	const openButtons = container.querySelectorAll('.open-tab-btn');
	openButtons.forEach(button => {
		button.addEventListener('click', function() {
			const url = this.getAttribute('data-url');
			openSavedTab(url);
		});
	});
	
	// Add event listeners to remove tab buttons
	const removeButtons = container.querySelectorAll('.remove-tab-btn');
	removeButtons.forEach(button => {
		button.addEventListener('click', function() {
			const tabId = parseInt(this.getAttribute('data-id'));
			removeSavedTab(tabId);
		});
	});
}

async function openSavedTab(url) {
	try {
		await chrome.tabs.create({ url: url });
		showNotification('Tab opened!', 'success');
	} catch (error) {
		console.error('Error opening tab:', error);
		showNotification('Error opening tab', 'error');
	}
}

async function removeSavedTab(tabId) {
	try {
		const result = await chrome.storage.local.get(['savedTabs']);
		const savedTabs = result.savedTabs || [];
		const updatedTabs = savedTabs.filter(tab => tab.id !== tabId);
		
		await chrome.storage.local.set({ savedTabs: updatedTabs });
		updateSavedItemsList(updatedTabs);
		
		showNotification('Tab removed!', 'success');
	} catch (error) {
		console.error('Error removing tab:', error);
		showNotification('Error removing tab', 'error');
	}
}

function showNotification(message, type = 'success') {
	// Check notifications setting before showing popup toast
	chrome.storage.local.get(['notifications'], (result) => {
		if (result && result.notifications === false) {
			return; // suppressed by user setting
		}
		// Create a simple notification
		const notification = document.createElement('div');
		const bg = type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8';
		notification.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: ${bg};
        color: white;
        padding: 10px 15px;
        border-radius: 4px;
        font-size: 12px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
		notification.textContent = message;
		
		document.body.appendChild(notification);
		
		// Remove after 3 seconds
		setTimeout(() => {
			notification.remove();
		}, 3000);
	});
}

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);
