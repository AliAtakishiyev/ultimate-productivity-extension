// Background script for Ultimate Productivity Extension
console.log('Ultimate Productivity Extension background script loaded');

// Site blocking functionality
let studyModeActive = false;
let blockedSites = [];
const BLOCK_RULE_ID_OFFSET = 1000; // To ensure unique IDs for dynamic rules
let isUpdatingRules = false; // Lock to prevent concurrent updates
let pendingRulesUpdate = false; // Flag to re-run if updates were requested mid-flight
const tabIdToLastBlockedUrl = {}; // tabId -> last blocked original URL
const temporarilyUnlockedDomains = {}; // domain -> expiration timestamp

// Default blocked sites (most popular distraction sites)
const DEFAULT_BLOCKED_SITES = [
	'instagram.com',
	'facebook.com',
	'x.com',
	'reddit.com',
	'tiktok.com',
	'youtube.com'
];

// Kick off initial load when service worker spins up so rules exist immediately
(async () => {
	try {
		await loadSettingsAndRules();
	} catch (error) {
		console.error('Error during initial background setup:', error);
	}
})();

// Normalize input like "https://example.com/path" or "www.example.com/r/..." to base domain like "example.com"
function normalizeToBaseDomain(input) {
	if (!input || typeof input !== 'string') return '';
	
	try {
		let host = input.trim().toLowerCase();
		
		// If starts with protocol, use URL to parse (most reliable)
		if (host.startsWith('http://') || host.startsWith('https://')) {
			try {
				host = new URL(host).hostname;
			} catch (urlError) {
				// If URL parsing fails, try fallback
				host = host.replace(/^(https?:\/\/)/, '').split('/')[0];
			}
		} else {
			// Strip path if any (for inputs like "x.com/home")
			const slashIdx = host.indexOf('/');
			if (slashIdx !== -1) host = host.substring(0, slashIdx);
		}
		
		// Remove leading dots
		host = host.replace(/^\.+/, '');
		
		// Remove www. prefix
		if (host.startsWith('www.')) host = host.substring(4);
		
		// If it's already just a domain (e.g., x.com, example.com), return it
		const parts = host.split('.').filter(Boolean);
		if (parts.length < 2) {
			// Invalid domain (too short)
			return '';
		}
		if (parts.length === 2) {
			// Perfect: x.com, youtube.com, etc.
			return host;
		}
		
		// For domains with more parts (e.g., subdomain.example.com), take last 2 labels
		return parts.slice(-2).join('.');
	} catch (e) {
		// Fallback: keep only hostname-like part
		const cleaned = (input || '').toLowerCase()
			.replace(/^(https?:\/\/)/, '')  // Remove protocol
			.replace(/^www\./, '')          // Remove www
			.split('/')[0]                  // Remove path
			.split('?')[0];                 // Remove query params
		
		const parts = cleaned.split('.').filter(Boolean);
		if (parts.length < 2) return '';
		if (parts.length === 2) return cleaned;
		return parts.slice(-2).join('.');
	}
}

// Simple blocking function - rewrite from scratch
// Simple blocking function - FIXED version
// Simple blocking function - FIXED version
async function updateDeclarativeNetRequestRules() {
	if (isUpdatingRules) {
		pendingRulesUpdate = true;
		return;
	}
	isUpdatingRules = true;
	pendingRulesUpdate = false;

	try {
		if (!chrome.declarativeNetRequest?.updateDynamicRules) {
			console.warn('Declarative Net Request API not available');
			return;
		}

		// Remove all existing dynamic rules
		const existing = await chrome.declarativeNetRequest.getDynamicRules();
		if (existing.length > 0) {
			await chrome.declarativeNetRequest.updateDynamicRules({
				removeRuleIds: existing.map(r => r.id)
			});
		}

		// Only add new rules if study mode is active
		if (!studyModeActive || !blockedSites || blockedSites.length === 0) {
			console.log('No rules to add. Study mode:', studyModeActive, 'Sites:', blockedSites?.length || 0);
			return;
		}

		// Normalize and deduplicate domains
		const normalizedDomains = (blockedSites || []).map(site => {
			const normalized = normalizeToBaseDomain(site);
			console.log(`🔍 normalize('${site}') => '${normalized}'`);
			return normalized;
		}).filter(Boolean);
		
		const domains = [...new Set(normalizedDomains)];
		
		// Debug: Check normalization for x.com specifically
		if (blockedSites?.some(s => s.includes('x.com'))) {
			console.log('🔍 x.com normalization check:');
			console.log('  normalize("x.com") =>', normalizeToBaseDomain('x.com'));
			console.log('  normalize("https://x.com/") =>', normalizeToBaseDomain('https://x.com/'));
			console.log('  normalize("https://www.x.com/some/path") =>', normalizeToBaseDomain('https://www.x.com/some/path'));
		}
		
		if (domains.length === 0) {
			console.log('No valid domains to block');
			return;
		}
		
		// Filter out suspicious/ malformed domains (must be something.tld format)
		const validDomainRegex = /^[a-z0-9-]+\.[a-z]{2,}$/;
		const filteredDomains = domains.filter(d => validDomainRegex.test(d));
		
		if (filteredDomains.length !== domains.length) {
			const badDomains = domains.filter(d => !validDomainRegex.test(d));
			console.warn('⚠️ Filtered out suspicious domains:', badDomains);
		}
		
		if (filteredDomains.length === 0) {
			console.log('No valid domains after filtering');
			return;
		}

		// Create multiple rules per domain with different patterns to ensure blocking works
		// Some domains (especially short ones like x.com) may need explicit patterns
		const rules = [];
		filteredDomains.forEach((domain, idx) => {
			// Rule 1: ||domain pattern (matches domain and subdomains)
			rules.push({
				id: BLOCK_RULE_ID_OFFSET + (idx * 3),
				priority: 1,
				action: {
					type: 'redirect',
					redirect: { extensionPath: '/blocked.html' }
				},
				condition: {
					urlFilter: `||${domain}`,
					resourceTypes: ['main_frame']
				}
			});
			
			// Rule 2: Explicit protocol pattern *://domain/*
			rules.push({
				id: BLOCK_RULE_ID_OFFSET + (idx * 3) + 1,
				priority: 1,
				action: {
					type: 'redirect',
					redirect: { extensionPath: '/blocked.html' }
				},
				condition: {
					urlFilter: `*://${domain}/*`,
					resourceTypes: ['main_frame']
				}
			});
			
			// Rule 3: Also try requestDomains (if supported)
			rules.push({
				id: BLOCK_RULE_ID_OFFSET + (idx * 3) + 2,
				priority: 1,
				action: {
					type: 'redirect',
					redirect: { extensionPath: '/blocked.html' }
				},
				condition: {
					requestDomains: [domain],
					resourceTypes: ['main_frame']
				}
			});
		});

		console.log(`📝 Creating ${rules.length} blocking rules for domains:`, filteredDomains);
		console.log('📝 Rules to add:', JSON.stringify(rules, null, 2));

		try {
			await chrome.declarativeNetRequest.updateDynamicRules({ addRules: rules });
			console.log('✅ Dynamic rules updated successfully');
		} catch (error) {
			console.error('❌ Error during updateDynamicRules:', error);
			throw error;
		}

		// Verify applied rules
		const verifyRules = await chrome.declarativeNetRequest.getDynamicRules();
		console.log(`📋 Total active rules: ${verifyRules.length} (expected: ${rules.length})`);
		console.log('📋 verifyRules:', JSON.stringify(verifyRules, null, 2));

		// Check each domain's 3 rules
		filteredDomains.forEach((domain, idx) => {
			const expectedId1 = BLOCK_RULE_ID_OFFSET + (idx * 3);
			const expectedId2 = BLOCK_RULE_ID_OFFSET + (idx * 3) + 1;
			const expectedId3 = BLOCK_RULE_ID_OFFSET + (idx * 3) + 2;
			
			const rule1 = verifyRules.find(r => r.id === expectedId1);
			const rule2 = verifyRules.find(r => r.id === expectedId2);
			const rule3 = verifyRules.find(r => r.id === expectedId3);
			
			const foundCount = [rule1, rule2, rule3].filter(Boolean).length;
			
			if (foundCount === 3) {
				console.log(`✅ All 3 rules exist for ${domain} (IDs: ${expectedId1}, ${expectedId2}, ${expectedId3})`);
			} else if (foundCount > 0) {
				console.warn(`⚠️ Only ${foundCount}/3 rules found for ${domain}`);
				if (rule1) console.log(`  ✓ Rule 1 (||${domain}):`, rule1.condition.urlFilter);
				if (rule2) console.log(`  ✓ Rule 2 (*://${domain}/*):`, rule2.condition.urlFilter);
				if (rule3) console.log(`  ✓ Rule 3 (requestDomains):`, rule3.condition.requestDomains);
			} else {
				console.error(`❌ NO rules found for ${domain}! Expected IDs: ${expectedId1}, ${expectedId2}, ${expectedId3}`);
			}
		});

	} catch (error) {
		console.error('❌ Error creating blocking rules:', error);
	} finally {
		isUpdatingRules = false;
		if (pendingRulesUpdate) {
			pendingRulesUpdate = false;
			updateDeclarativeNetRequestRules();
		}
	}
}


// Capture original URL when a rule matches and ensure URL parameter is in blocked.html
if (chrome.declarativeNetRequest && chrome.declarativeNetRequest.onRuleMatchedDebug) {
	try {
		chrome.declarativeNetRequest.onRuleMatchedDebug.addListener(async (info) => {
			if (typeof info.tabId === 'number' && info.request && info.request.url) {
				const url = info.request.url;
				
				// Skip if it's already the blocked page
				if (url.includes(chrome.runtime.getURL('blocked.html'))) {
					return;
				}
				
				// Store URL in memory and persistent storage IMMEDIATELY
				tabIdToLastBlockedUrl[info.tabId] = url;
				console.log(`🎯 Rule matched - captured URL for tab ${info.tabId}:`, url);
				console.log(`💾 Storing URL in memory for tab ${info.tabId}`);
				
				// Store in persistent storage for reliability
				try {
					await chrome.storage.local.set({ [`blocked_tab_${info.tabId}`]: url });
					console.log(`✅ Stored URL in persistent storage for tab ${info.tabId}`);
				} catch (storageError) {
					console.error('❌ Could not store URL in persistent storage:', storageError);
				}
				
				// Immediately try to add URL parameter (declarativeNetRequest redirects don't support params)
				// Try multiple times with increasing delays to ensure it works
				const addUrlParam = async (delay) => {
					setTimeout(async () => {
						try {
							const tab = await chrome.tabs.get(info.tabId);
							if (tab && tab.url && tab.url.includes(chrome.runtime.getURL('blocked.html'))) {
								try {
									const urlObj = new URL(tab.url);
									if (!urlObj.searchParams.get('url')) {
										const blockedPageUrl = chrome.runtime.getURL('blocked.html') + '?url=' + encodeURIComponent(url);
										await chrome.tabs.update(info.tabId, { url: blockedPageUrl });
										console.log(`✅ Added URL parameter to blocked page for tab ${info.tabId} (delay: ${delay}ms)`);
									}
								} catch (urlError) {
									// URL parse failed, update anyway
									const blockedPageUrl = chrome.runtime.getURL('blocked.html') + '?url=' + encodeURIComponent(url);
									await chrome.tabs.update(info.tabId, { url: blockedPageUrl });
								}
							}
						} catch (error) {
							// Tab might be closed - ignore
						}
					}, delay);
				};
				
				// Try immediately, then at 100ms, 300ms, and 500ms
				addUrlParam(0);
				addUrlParam(100);
				addUrlParam(300);
				addUrlParam(500);
			}
		});
		console.log('✅ onRuleMatchedDebug listener registered');
	} catch (e) {
		console.warn('onRuleMatchedDebug not available:', e);
	}
}

// Function to actively block tabs matching a specific domain (redirect to blocked page)
async function blockTabsForDomain(domain) {
	if (!domain) return;
	const normalized = normalizeToBaseDomain(domain);
	if (!normalized) return;
	
	try {
		const tabs = await chrome.tabs.query({});
		const domainPattern = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const regex = new RegExp(`(^|\\/\\/)${domainPattern}(\\/|$|\\?|#)`, 'i');
		
		for (const tab of tabs) {
			if (!tab.url) continue;
			
			// Skip if already on blocked page
			if (tab.url.includes(chrome.runtime.getURL('blocked.html'))) continue;
			
			// Skip if temporarily unlocked
			if (isDomainTemporarilyUnlocked(normalized)) continue;
			
			const url = tab.url.toLowerCase();
			if (regex.test(url)) {
				console.log('🚫 Blocking tab for newly added domain:', tab.url);
				// Store URL in memory and persistent storage
				tabIdToLastBlockedUrl[tab.id] = tab.url;
				try {
					await chrome.storage.local.set({ [`blocked_tab_${tab.id}`]: tab.url });
				} catch (storageError) {
					console.warn('Could not store URL in persistent storage:', storageError);
				}
				const blockedPageUrl = chrome.runtime.getURL('blocked.html') + '?url=' + encodeURIComponent(tab.url);
				await chrome.tabs.update(tab.id, { url: blockedPageUrl });
			}
		}
	} catch (error) {
		console.error('Error blocking tabs for domain:', error);
	}
}

// Function to reload/redirect tabs that match blocked sites (when activating study mode)
async function reloadBlockedTabs() {
	try {
		const domains = Array.from(new Set((blockedSites || []).map(normalizeToBaseDomain))).filter(Boolean);
		if (domains.length === 0) return;
		
		const tabs = await chrome.tabs.query({});
		for (const tab of tabs) {
			if (!tab.url) continue;
			
			// Skip if already on blocked page
			if (tab.url.includes(chrome.runtime.getURL('blocked.html'))) continue;
			
			const url = tab.url.toLowerCase();
			const matchedDomain = domains.find(domain => {
				const domainPattern = domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
				const regex = new RegExp(`(^|\\/\\/)${domainPattern}(\\/|$|\\?|#)`, 'i');
				return regex.test(url);
			});
			
			if (matchedDomain && !isDomainTemporarilyUnlocked(matchedDomain)) {
				console.log('🚫 Blocking tab (study mode activated):', tab.url);
				tabIdToLastBlockedUrl[tab.id] = tab.url;
				const blockedPageUrl = chrome.runtime.getURL('blocked.html') + '?url=' + encodeURIComponent(tab.url);
				await chrome.tabs.update(tab.id, { url: blockedPageUrl });
			}
		}
	} catch (error) {
		console.error('Error reloading blocked tabs:', error);
	}
}

// Function to reload tabs showing the blocked page (when deactivating study mode)
async function reloadBlockedPageTabs() {
	try {
		const tabs = await chrome.tabs.query({});
		
		for (const tab of tabs) {
			if (tab.url && tab.url.includes(chrome.runtime.getURL('blocked.html'))) {
				// Extract URL from parameter (most reliable)
				let originalUrl = null;
				try {
					const urlObj = new URL(tab.url);
					const urlParam = urlObj.searchParams.get('url');
					if (urlParam) {
						originalUrl = decodeURIComponent(urlParam);
						console.log(`✅ Found original URL from parameter for tab ${tab.id}:`, originalUrl);
					}
				} catch (e) {
					// URL parse failed
					console.warn(`⚠️ Could not parse URL for tab ${tab.id}:`, e);
				}
				
				// Fallback 1: In-memory storage
				if (!originalUrl) {
					originalUrl = tabIdToLastBlockedUrl[tab.id];
					if (originalUrl) {
						console.log(`✅ Found original URL from memory for tab ${tab.id}:`, originalUrl);
					}
				}
				
				// Fallback 2: Persistent storage
				if (!originalUrl) {
					try {
						const storageKey = `blocked_tab_${tab.id}`;
						const storageResult = await chrome.storage.local.get([storageKey]);
						if (storageResult && storageResult[storageKey]) {
							originalUrl = storageResult[storageKey];
							console.log(`✅ Found original URL from persistent storage for tab ${tab.id}:`, originalUrl);
						}
					} catch (storageError) {
						console.warn(`⚠️ Could not read persistent storage for tab ${tab.id}:`, storageError);
					}
				}
				
				if (originalUrl) {
					// Validate URL before navigating
					try {
						new URL(originalUrl);
						await chrome.tabs.update(tab.id, { url: originalUrl });
						console.log(`🔄 Navigated tab ${tab.id} back to original URL:`, originalUrl);
						// Clean up storage
						delete tabIdToLastBlockedUrl[tab.id];
						try {
							await chrome.storage.local.remove([`blocked_tab_${tab.id}`]);
						} catch (cleanupError) {
							// Ignore cleanup errors
						}
					} catch (urlError) {
						console.error(`❌ Invalid URL for tab ${tab.id}:`, originalUrl, urlError);
						// Invalid URL - navigate to new tab
						await chrome.tabs.update(tab.id, { url: 'chrome://newtab/' });
					}
				} else {
					// No URL found - navigate to new tab
					console.warn(`⚠️ No original URL found for tab ${tab.id}, navigating to new tab`);
					await chrome.tabs.update(tab.id, { url: 'chrome://newtab/' });
				}
			}
		}
	} catch (error) {
		console.error('Error reloading blocked page tabs:', error);
	}
}

// Check if a domain is temporarily unlocked
function isDomainTemporarilyUnlocked(domain) {
	if (!domain) return false;
	const normalized = normalizeToBaseDomain(domain);
	const expiration = temporarilyUnlockedDomains[normalized];
	if (!expiration) return false;
	
	// Check if still valid (not expired)
	if (Date.now() < expiration) {
		return true;
	} else {
		// Expired - remove it
		delete temporarilyUnlockedDomains[normalized];
		return false;
	}
}

// Unlock a domain for 5 minutes
function unlockDomainTemporarily(domain) {
	if (!domain) return false;
	const normalized = normalizeToBaseDomain(domain);
	const expiration = Date.now() + (5 * 60 * 1000); // 5 minutes from now
	temporarilyUnlockedDomains[normalized] = expiration;
	
	console.log(`🔓 Temporarily unlocked ${normalized} until ${new Date(expiration).toLocaleTimeString()}`);
	
	// Set a timer to re-block after 5 minutes and reload tabs
	setTimeout(async () => {
		delete temporarilyUnlockedDomains[normalized];
		console.log(`🔒 ${normalized} unlock expired - site is blocked again`);
		
		// Find and reload all tabs that are on this domain
		try {
			const allTabs = await chrome.tabs.query({});
			const domainPattern = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
			const regex = new RegExp(`(^|\\/\\/)${domainPattern}(\\/|$|\\?|#)`, 'i');
			
			for (const tab of allTabs) {
				if (tab.url && regex.test(tab.url.toLowerCase())) {
					console.log(`🔄 Re-blocking tab after unlock expired:`, tab.url);
					tabIdToLastBlockedUrl[tab.id] = tab.url;
					const blockedPageUrl = chrome.runtime.getURL('blocked.html') + '?url=' + encodeURIComponent(tab.url);
					await chrome.tabs.update(tab.id, { url: blockedPageUrl });
				}
			}
		} catch (error) {
			console.error('Error reloading tabs after unlock expired:', error);
		}
	}, 5 * 60 * 1000);
	
	return true;
}

// Manual blocking fallback: intercept navigation using tabs.onUpdated
// This is a reliable fallback when declarativeNetRequest doesn't work for specific sites
const redirectingTabs = new Set(); // Track tabs we're redirecting to prevent loops
const recentlyUnlockedTabs = new Set(); // Track tabs that were just unlocked to prevent immediate re-blocking

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
	// Act when URL changes (earliest) or when page starts loading/completes
	const hasUrlUpdate = changeInfo.url !== undefined || !!tab.url;
	if (!hasUrlUpdate) return;
	
	// Only proceed if URL changed or navigation status indicates active navigation
	const urlChanged = changeInfo.url !== undefined;
	const navigationActive = changeInfo.status === 'loading' || changeInfo.status === 'complete';
	
	if (!urlChanged && !navigationActive) return;
	
	// Skip if we're already redirecting this tab
	if (redirectingTabs.has(tabId)) return;
	
	// Skip if this tab was recently unlocked (give it a moment to load)
	if (recentlyUnlockedTabs.has(tabId)) {
		console.log(`⏳ Tab ${tabId} was recently unlocked - skipping block check`);
		return;
	}
	
	// Skip if study mode is off
	if (!studyModeActive) return;
	
	// Skip if no blocked sites
	if (!blockedSites || blockedSites.length === 0) return;
	
	const blockedPageUrl = chrome.runtime.getURL('blocked.html');
	const currentTabUrl = tab.url || '';
	const urlToCheck = (changeInfo.url || currentTabUrl || '').toLowerCase();
	const isBlockedPage = currentTabUrl.includes(blockedPageUrl) || (changeInfo.url && changeInfo.url.includes(blockedPageUrl));
	
	// If tab is showing blocked.html without URL parameter, check if we need to add it
	if (currentTabUrl && currentTabUrl.includes(blockedPageUrl)) {
		// Check if URL parameter is missing
		try {
			const urlObj = new URL(currentTabUrl);
			if (!urlObj.searchParams.get('url')) {
				// Missing URL parameter - try to get it from storage
				const storedUrl = tabIdToLastBlockedUrl[tabId];
				if (storedUrl) {
					const blockedPageWithParam = blockedPageUrl + '?url=' + encodeURIComponent(storedUrl);
					await chrome.tabs.update(tabId, { url: blockedPageWithParam });
					console.log('Added missing URL parameter to blocked page');
				}
			}
		} catch (e) {
			// Ignore errors
		}
		return;
	}
	
	try {
		// Check if this URL matches any blocked domain
		if (isBlockedPage) {
			// Already on blocked page; no need to evaluate domain matching
			return;
		}
		
		const url = urlToCheck;
		const domains = Array.from(new Set((blockedSites || []).map(normalizeToBaseDomain))).filter(Boolean);
		
		// Find which domain matches (if any)
		const matchedDomain = domains.find(domain => {
			// Check if URL contains the domain (with word boundaries to avoid false matches)
			const domainPattern = domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape regex chars
			const regex = new RegExp(`(^|\\/\\/)${domainPattern}(\\/|$|\\?|#)`, 'i');
			return regex.test(url);
		});
		
		if (!matchedDomain) {
			// Not a blocked domain, allow it
			return;
		}
		
		// Check if domain is temporarily unlocked
		if (isDomainTemporarilyUnlocked(matchedDomain)) {
			console.log(`✅ ${matchedDomain} is temporarily unlocked - allowing access to ${tab.url}`);
			// Mark this tab as recently unlocked to prevent immediate re-checking
			recentlyUnlockedTabs.add(tabId);
			setTimeout(() => {
				recentlyUnlockedTabs.delete(tabId);
			}, 2000); // Remove from set after 2 seconds
			return; // Don't block
		}
		
		// Domain is blocked and not unlocked - block it
		console.log('🚫 Manual block triggered for:', tab.url, 'Domain:', matchedDomain);
		redirectingTabs.add(tabId);
		
		// Store URL in memory FIRST (before redirect)
		const originalUrl = changeInfo.url || tab.url;
		tabIdToLastBlockedUrl[tabId] = originalUrl;
		console.log(`💾 Stored URL in memory for tab ${tabId}:`, originalUrl);
		
		// Store in persistent storage
		try {
			await chrome.storage.local.set({ [`blocked_tab_${tabId}`]: originalUrl });
			console.log(`✅ Stored URL for tab ${tabId} in persistent storage:`, originalUrl);
		} catch (storageError) {
			console.error('❌ Could not store URL in persistent storage:', storageError);
		}
		
		// Redirect with URL parameter
		const blockedPageWithParam = blockedPageUrl + '?url=' + encodeURIComponent(originalUrl);
		await chrome.tabs.update(tabId, { url: blockedPageWithParam });
		console.log(`🔄 Redirected tab ${tabId} to blocked page with URL parameter`);
		
		// Remove from redirecting set after a short delay
		setTimeout(() => {
			redirectingTabs.delete(tabId);
		}, 1000);
	} catch (error) {
		console.error('Error in manual blocking fallback:', error);
		redirectingTabs.delete(tabId);
	}
});

// Extension installation handler
chrome.runtime.onInstalled.addListener(async (details) => {
	console.log('Extension installed:', details);
	
	try {
		// Get existing settings
		const existing = await chrome.storage.local.get(['darkMode', 'notifications', 'savedTabs', 'focusModeActive', 'studyModeActive', 'blockedSites']);
		
		// Handle blocked sites: add defaults if list is empty, or merge missing defaults
		let finalBlockedSites;
		if (details.reason === 'install') {
			// First install: always use defaults
			finalBlockedSites = DEFAULT_BLOCKED_SITES;
			console.log('First install - adding default blocked sites');
		} else if (!existing.blockedSites || existing.blockedSites.length === 0) {
			// Update/other reason but no sites exist: add defaults
			finalBlockedSites = DEFAULT_BLOCKED_SITES;
			console.log('No existing blocked sites - adding defaults');
		} else {
			// Has existing sites: merge defaults that are missing
			const existingSites = existing.blockedSites.map(site => normalizeToBaseDomain(site));
			const existingSet = new Set(existingSites);
			const missingDefaults = DEFAULT_BLOCKED_SITES.filter(site => !existingSet.has(normalizeToBaseDomain(site)));
			
			if (missingDefaults.length > 0) {
				// Add missing defaults to existing list
				finalBlockedSites = [...existing.blockedSites, ...missingDefaults];
				console.log(`Adding ${missingDefaults.length} missing default sites:`, missingDefaults);
			} else {
				// All defaults already present, keep existing
				finalBlockedSites = existing.blockedSites;
				console.log('All default sites already present');
			}
		}
		
		// Initialize default settings
		const defaultSettings = {
			darkMode: existing.darkMode !== undefined ? existing.darkMode : false,
			notifications: existing.notifications !== undefined ? existing.notifications : true,
			savedTabs: existing.savedTabs || [],
			focusModeActive: existing.focusModeActive || false,
			studyModeActive: existing.studyModeActive || false,
			blockedSites: finalBlockedSites
		};
		
		await chrome.storage.local.set(defaultSettings);
		
		// Load settings and update rules
		await loadSettingsAndRules();
		
		// Create context menu items
		await createContextMenuItems();
		
		console.log('Default settings initialized. Blocked sites:', defaultSettings.blockedSites.length);
		
	} catch (error) {
		console.error('Error during extension installation:', error);
	}
});

// Load settings and update rules on startup
async function loadSettingsAndRules() {
	try {
		const result = await chrome.storage.local.get(['studyModeActive', 'blockedSites']);
		studyModeActive = result.studyModeActive || false;
		blockedSites = result.blockedSites || [];
		
		// Check if defaults need to be added
		if (!blockedSites || blockedSites.length === 0) {
			// No sites: add all defaults
			blockedSites = DEFAULT_BLOCKED_SITES;
			await chrome.storage.local.set({ blockedSites: blockedSites });
			console.log('Added default blocked sites on startup');
		} else {
			// Check if any defaults are missing and add them
			const existingSites = blockedSites.map(site => normalizeToBaseDomain(site));
			const existingSet = new Set(existingSites);
			const missingDefaults = DEFAULT_BLOCKED_SITES.filter(site => !existingSet.has(normalizeToBaseDomain(site)));
			
			if (missingDefaults.length > 0) {
				blockedSites = [...blockedSites, ...missingDefaults];
				await chrome.storage.local.set({ blockedSites: blockedSites });
				console.log(`Added ${missingDefaults.length} missing default sites on startup:`, missingDefaults);
			}
		}
		
		await updateDeclarativeNetRequestRules();
		console.log('Loaded settings - Study Mode:', studyModeActive, 'Blocked Sites:', blockedSites.length, blockedSites);
	} catch (error) {
		console.error('Error loading settings and rules:', error);
	}
}

// Listen for changes in storage to update rules
chrome.storage.onChanged.addListener(async (changes, namespace) => {
	if (namespace === 'local' && (changes.studyModeActive || changes.blockedSites)) {
		if (changes.studyModeActive) {
			studyModeActive = changes.studyModeActive.newValue || false;
		}
		if (changes.blockedSites) {
			blockedSites = changes.blockedSites.newValue || [];
		}
		await updateDeclarativeNetRequestRules();
	}
});

let contextMenusInitialized = false;
let contextMenusCreating = null;

function removeAllContextMenus() {
	return new Promise((resolve) => {
		try {
			if (!chrome.contextMenus?.removeAll) {
				return resolve();
			}
			
			chrome.contextMenus.removeAll(() => {
				if (chrome.runtime.lastError) {
					console.warn('contextMenus.removeAll warning:', chrome.runtime.lastError.message);
				}
				resolve();
			});
		} catch (error) {
			console.warn('contextMenus.removeAll threw:', error);
			resolve();
		}
	});
}

function createMenuItem(options) {
	return new Promise((resolve) => {
		chrome.contextMenus.create(options, () => {
			if (chrome.runtime.lastError) {
				console.warn(`contextMenus.create warning for ${options.id}:`, chrome.runtime.lastError.message);
			}
			resolve();
		});
	});
}

// Context menu creation
async function createContextMenuItems(force = false) {
	if (!chrome.contextMenus) {
		console.warn('Context menus API not available');
		return;
	}
	
	if (contextMenusCreating) {
		await contextMenusCreating;
		return;
	}
	
	if (contextMenusInitialized && !force) {
		return;
	}
	
	contextMenusCreating = (async () => {
		try {
			await removeAllContextMenus();
			
			await createMenuItem({
				id: 'save-tab-context',
				title: 'Save Tab to Ultimate Productivity',
				contexts: ['page']
			});
			
			await createMenuItem({
				id: 'focus-mode-context',
				title: 'Toggle Focus Mode',
				contexts: ['page']
			});
			
			await createMenuItem({
				id: 'study-mode-context',
				title: 'Toggle Study Mode',
				contexts: ['page']
			});
			
			contextMenusInitialized = true;
			console.log('Context menu items created successfully');
		} catch (error) {
			console.error('Error creating context menu items:', error);
		} finally {
			contextMenusCreating = null;
		}
	})();
	
	await contextMenusCreating;
}

// Context menu click handler - SET UP AT GLOBAL SCOPE
if (chrome.contextMenus) {
	chrome.contextMenus.onClicked.addListener(async (info, tab) => {
		try {
			switch (info.menuItemId) {
				case 'save-tab-context':
					await saveTabFromContext(tab);
					break;
				case 'focus-mode-context':
					await toggleFocusModeFromContext(tab);
					break;
				case 'study-mode-context':
					await toggleStudyModeFromContext();
					break;
			}
		} catch (error) {
			console.error('Error handling context menu click:', error);
		}
	});
}

// Save tab from context menu
async function saveTabFromContext(tab) {
	try {
		const savedItem = {
			id: Date.now(),
			title: tab.title,
			url: tab.url,
			timestamp: new Date().toISOString()
		};
		
		const result = await chrome.storage.local.get(['savedTabs']);
		const savedTabs = (result || {}).savedTabs || [];
		savedTabs.push(savedItem);
		
		await chrome.storage.local.set({ savedTabs: savedTabs });
		showNotification('Tab saved successfully!');
		
	} catch (error) {
		console.error('Error saving tab from context:', error);
	}
}

// Toggle focus mode from context menu
async function toggleFocusModeFromContext(tab) {
	try {
		await chrome.tabs.sendMessage(tab.id, { action: 'toggleFocusMode' });
		showNotification('Focus mode toggled!');
	} catch (error) {
		console.error('Error toggling focus mode from context:', error);
	}
}

// Toggle study mode from context menu
async function toggleStudyModeFromContext() {
	try {
		const newState = !studyModeActive;
		studyModeActive = newState;
		await chrome.storage.local.set({ studyModeActive: newState });
		await updateDeclarativeNetRequestRules();
		showNotification(newState ? 'Study Mode Activated! 📚' : 'Study Mode Deactivated');
	} catch (error) {
		console.error('Error toggling study mode from context:', error);
	}
}

// Message handler from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	switch (request.action) {
		case 'getSavedTabs':
			chrome.storage.local.get(['savedTabs'], (result) => {
				sendResponse({ savedTabs: (result || {}).savedTabs || [] });
			});
			return true; // Keep message channel open for async response
			
		case 'saveTab':
			saveTabFromContext(sender.tab).then(() => {
				sendResponse({ success: true });
			});
			return true;
			
		case 'toggleFocusMode':
			chrome.storage.local.get(['focusModeActive'], (result) => {
				const newState = !((result || {}).focusModeActive);
				chrome.storage.local.set({ focusModeActive: newState });
				sendResponse({ focusModeActive: newState });
			});
			return true;
			
		case 'getSettings':
			chrome.storage.local.get(['darkMode', 'notifications', 'focusModeActive', 'studyModeActive', 'blockedSites'], (result) => {
				result = result || {};
				sendResponse({
					darkMode: result.darkMode || false,
					notifications: result.notifications !== false,
					focusModeActive: result.focusModeActive || false,
					studyModeActive: result.studyModeActive || false,
					blockedSites: result.blockedSites || []
				});
			});
			return true;
			
		case 'toggleStudyMode':
			chrome.storage.local.get(['studyModeActive'], async (result) => {
				const newState = !((result || {}).studyModeActive);
				studyModeActive = newState; // Update global variable immediately
				await chrome.storage.local.set({ studyModeActive: newState });
				await updateDeclarativeNetRequestRules(); // Update rules immediately
				
				// Reload appropriate tabs based on state
				if (newState) {
					// Activating: reload tabs with blocked sites
					await reloadBlockedTabs();
				} else {
					// Deactivating: reload tabs showing the blocked page
					await reloadBlockedPageTabs();
				}
				
				sendResponse({ studyModeActive: newState });
			});
			return true;
			
		case 'setStudyMode':
			// Set study mode to a specific state (not toggle)
			(async () => {
				const desiredState = request.enabled;
				studyModeActive = desiredState; // Update global variable immediately
				await chrome.storage.local.set({ studyModeActive: desiredState });
				await updateDeclarativeNetRequestRules(); // Update rules immediately
				
				// Reload appropriate tabs based on state
				if (desiredState) {
					// Activating: reload tabs with blocked sites
					await reloadBlockedTabs();
				} else {
					// Deactivating: reload tabs showing the blocked page
					await reloadBlockedPageTabs();
				}
				
				sendResponse({ studyModeActive: desiredState });
			})();
			return true;
			
		case 'unlockDomainTemporarily':
			// Unlock domain temporarily for 5 minutes and navigate to original URL
			(async () => {
				try {
					const originalUrl = request.originalUrl;
					
					if (!originalUrl) {
						// Try to get URL from current tab
						const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
						if (activeTab && activeTab.url) {
							// Check if it's the blocked page
							if (activeTab.url.includes(chrome.runtime.getURL('blocked.html'))) {
								// Extract URL from parameter
								try {
									const urlObj = new URL(activeTab.url);
									const urlParam = urlObj.searchParams.get('url');
									if (urlParam) {
										const decodedUrl = decodeURIComponent(urlParam);
										// Extract domain and unlock
										const domain = normalizeToBaseDomain(decodedUrl);
										if (domain) {
											unlockDomainTemporarily(domain);
											// Mark tab as recently unlocked
											recentlyUnlockedTabs.add(activeTab.id);
											setTimeout(() => {
												recentlyUnlockedTabs.delete(activeTab.id);
											}, 3000);
											// Navigate to the original URL
											await chrome.tabs.update(activeTab.id, { url: decodedUrl });
											sendResponse({ success: true, domain: domain });
											return;
										}
									}
								} catch (e) {
									console.error('Error parsing blocked page URL:', e);
								}
								
								// Fallback: check stored URL
								const storedUrl = tabIdToLastBlockedUrl[activeTab.id];
								if (storedUrl) {
									const domain = normalizeToBaseDomain(storedUrl);
									if (domain) {
										unlockDomainTemporarily(domain);
										// Mark tab as recently unlocked
										recentlyUnlockedTabs.add(activeTab.id);
										setTimeout(() => {
											recentlyUnlockedTabs.delete(activeTab.id);
										}, 3000);
										await chrome.tabs.update(activeTab.id, { url: storedUrl });
										sendResponse({ success: true, domain: domain });
										return;
									}
								}
							}
						}
						sendResponse({ success: false, error: 'Could not find original URL' });
						return;
					}
					
					// Validate and extract domain from originalUrl
					try {
						const urlObj = new URL(originalUrl);
						const domain = normalizeToBaseDomain(originalUrl);
						
						if (!domain) {
							sendResponse({ success: false, error: 'Could not extract domain from URL' });
							return;
						}
						
						// Unlock the domain
						unlockDomainTemporarily(domain);
						
						// Get the active tab and navigate to the original URL
						const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
						if (activeTab) {
							// Mark tab as recently unlocked to prevent immediate re-blocking
							recentlyUnlockedTabs.add(activeTab.id);
							setTimeout(() => {
								recentlyUnlockedTabs.delete(activeTab.id);
							}, 3000); // Remove after 3 seconds
							
							await chrome.tabs.update(activeTab.id, { url: originalUrl });
							sendResponse({ success: true, domain: domain });
						} else {
							sendResponse({ success: false, error: 'No active tab found' });
						}
					} catch (urlError) {
						console.error('Error processing unlock request:', urlError);
						sendResponse({ success: false, error: 'Invalid URL format' });
					}
				} catch (error) {
					console.error('Error in unlockDomainTemporarily handler:', error);
					sendResponse({ success: false, error: error.message });
				}
			})();
			return true;
			
		case 'addBlockedSite':
			chrome.storage.local.get(['blockedSites'], async (result) => {
				const sitesList = (result || {}).blockedSites || [];
				const inputSite = request.site || '';
				const newDomain = normalizeToBaseDomain(inputSite);
				
				console.log('Adding blocked site - Input:', inputSite, 'Normalized:', newDomain);
				
				if (newDomain) {
					const set = new Set(sitesList.map(normalizeToBaseDomain));
					set.add(newDomain);
					// Only store the normalized domain, NOT aliases
					const updated = Array.from(set);
					blockedSites = updated; // Update global variable
					
					console.log('Updated blocked sites list:', updated);
					
					await chrome.storage.local.set({ blockedSites: updated });
					
					// Update rules first
					await updateDeclarativeNetRequestRules();
					
					// If study mode is active, immediately block tabs for the newly added domain
					if (studyModeActive) {
						console.log('Study mode is ON - blocking new site and redirecting matching tabs');
						// Verify rules were created before blocking
						try {
							const rules = await chrome.declarativeNetRequest.getDynamicRules();
							const hasRuleForDomain = rules.some(rule => {
								const condition = rule.condition;
								if (condition.urlFilter) {
									return condition.urlFilter.includes(newDomain);
								}
								if (condition.requestDomains) {
									return condition.requestDomains.includes(newDomain);
								}
								return false;
							});
							
							if (hasRuleForDomain) {
								console.log(`✅ Rules verified for ${newDomain} - blocking tabs`);
							} else {
								console.warn(`⚠️ Rules not found for ${newDomain}, but will use manual blocking fallback`);
							}
						} catch (error) {
							console.warn('Could not verify rules, but will proceed with blocking:', error);
						}
						
						// Always block tabs (manual fallback will handle it if rules didn't apply)
						await blockTabsForDomain(newDomain);
					} else {
						console.log('Study mode is OFF - site added to list, will be blocked when study mode is activated');
					}
					
					return sendResponse({ success: true, blockedSites: updated });
				}
				console.warn('Failed to normalize domain from input:', inputSite);
				sendResponse({ 
					success: false, 
					error: 'Please enter a full site like example.com or https://example.com' 
				});
			});
			return true;
			
		case 'removeBlockedSite':
			chrome.storage.local.get(['blockedSites'], async (result) => {
				const sitesList = ((result || {}).blockedSites || []).map(normalizeToBaseDomain);
				const target = normalizeToBaseDomain(request.site || '');
				// Only remove the exact domain (not aliases - aliases are only expanded at rule creation time)
				const updatedSites = sitesList.filter(site => site !== target);
				blockedSites = updatedSites; // Update global variable
				await chrome.storage.local.set({ blockedSites: updatedSites });
				await updateDeclarativeNetRequestRules(); // Update rules immediately
				
				sendResponse({ success: true, blockedSites: updatedSites });
			});
			return true;
			
		case 'getBlockedSites':
			chrome.storage.local.get(['blockedSites'], (result) => {
				sendResponse({ blockedSites: (result || {}).blockedSites || [] });
			});
			return true;
			
		case 'getOriginalUrlForTab':
			// Helper message to get original URL for current tab from storage
			(async () => {
				try {
					// Find the tab showing blocked.html (could be active or any tab)
					let targetTab = null;
					const blockedPageUrl = chrome.runtime.getURL('blocked.html');
					
					// First, try active tab in current window
					const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
					if (activeTab && activeTab.url && activeTab.url.includes(blockedPageUrl)) {
						targetTab = activeTab;
					}
					
					// If not found, search all tabs for blocked.html
					if (!targetTab) {
						const allTabs = await chrome.tabs.query({});
						const blockedTabs = allTabs.filter(tab => 
							tab.url && tab.url.includes(blockedPageUrl)
						);
						
						if (blockedTabs.length === 1) {
							targetTab = blockedTabs[0];
						} else if (blockedTabs.length > 1) {
							targetTab = blockedTabs.find(t => t.active) || blockedTabs[0];
						}
					}
					
					if (!targetTab) {
						sendResponse({ success: false });
						return;
					}
					
					const tabId = targetTab.id;
					let originalUrl = null;
					
					// Check URL parameter first
					if (targetTab.url) {
						try {
							const urlObj = new URL(targetTab.url);
							const urlParam = urlObj.searchParams.get('url');
							if (urlParam) {
								originalUrl = decodeURIComponent(urlParam);
							}
						} catch (e) {
							// Ignore
						}
					}
					
					// Check in-memory storage
					if (!originalUrl) {
						originalUrl = tabIdToLastBlockedUrl[tabId];
					}
					
					// Check persistent storage
					if (!originalUrl) {
						try {
							const result = await chrome.storage.local.get(`blocked_tab_${tabId}`);
							if (result && result[`blocked_tab_${tabId}`]) {
								originalUrl = result[`blocked_tab_${tabId}`];
							}
						} catch (e) {
							// Ignore
						}
					}
					
					sendResponse({ success: !!originalUrl, originalUrl: originalUrl });
				} catch (error) {
					sendResponse({ success: false });
				}
			})();
			return true;
			
		case 'getOriginalUrl':
			// Get the original URL for the current tab showing blocked page
			(async () => {
				try {
					// Get the current active tab
					const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
					
					if (!activeTab) {
						sendResponse({ success: false, error: 'No active tab found' });
						return;
					}
					
					const tabId = activeTab.id;
					const originalUrl = tabIdToLastBlockedUrl[tabId];
					
					if (originalUrl) {
						sendResponse({ success: true, originalUrl: originalUrl });
					} else {
						// Try to find any tab showing blocked.html with a stored URL
						const blockedTabs = await chrome.tabs.query({ url: chrome.runtime.getURL('blocked.html') });
						for (const tab of blockedTabs) {
							if (tabIdToLastBlockedUrl[tab.id]) {
								sendResponse({ success: true, originalUrl: tabIdToLastBlockedUrl[tab.id] });
								return;
							}
						}
						sendResponse({ success: false, error: 'No original URL found' });
					}
				} catch (error) {
					console.error('Error getting original URL:', error);
					sendResponse({ success: false, error: error.message });
				}
			})();
			return true;
			
		case 'navigateToNewTab':
			// Navigate the current tab to a safe page (new tab or default page)
			(async () => {
				try {
					const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
					if (!activeTab) {
						sendResponse({ success: false, error: 'No active tab found' });
						return;
					}
					
					// Try multiple navigation options in order of preference
					// Note: We avoid regular URLs as they might be blocked
					const navigationUrls = [
						'chrome://newtab/',
						'chrome://new-tab-page/',
						'about:blank'
					];
					
					for (const url of navigationUrls) {
						try {
							await chrome.tabs.update(activeTab.id, { url: url });
							console.log(`✅ Navigated to: ${url}`);
							sendResponse({ success: true, url: url });
							return;
						} catch (urlError) {
							console.log(`⚠️ Failed to navigate to ${url}, trying next option...`);
							continue;
						}
					}
					
					// If all URLs failed, try creating a new tab instead
					try {
						await chrome.tabs.create({ url: 'chrome://newtab/' });
						await chrome.tabs.remove(activeTab.id);
						sendResponse({ success: true, action: 'created_new_tab' });
					} catch (createError) {
						sendResponse({ success: false, error: 'All navigation options failed' });
					}
				} catch (error) {
					console.error('Error in navigateToNewTab:', error);
					sendResponse({ success: false, error: error.message });
				}
			})();
			return true;
	}
});

// Alarm handler - SET UP AT GLOBAL SCOPE
if (chrome.alarms) {
	chrome.alarms.onAlarm.addListener((alarm) => {
		if (alarm.name === 'productivity-reminder') {
			showNotification('Time for a productivity break! 🎯');
		}
	});
}

// Set up productivity reminders and reload rules on startup
chrome.runtime.onStartup.addListener(async () => {
	// Ensure blocked sites/study mode state are synced after browser restart
	try {
		await loadSettingsAndRules();
		await createContextMenuItems();
	} catch (error) {
		console.error('Error refreshing settings on startup:', error);
	}

	// Create a recurring alarm for productivity reminders (every 25 minutes - Pomodoro technique)
	if (chrome.alarms && chrome.alarms.create) {
		chrome.alarms.create('productivity-reminder', {
			delayInMinutes: 25,
			periodInMinutes: 25
		});
	}
});

// Show notification helper
function showNotification(message) {
	chrome.storage.local.get(['notifications'], (result) => {
		if ((result || {}).notifications !== false) {
			if (chrome.notifications) {
				chrome.notifications.create({
					type: 'basic',
					iconUrl: 'icons/icon48.png',
					title: 'Ultimate Productivity',
					message: message
				});
			} else {
				console.log('Notification:', message);
			}
		}
	});
}