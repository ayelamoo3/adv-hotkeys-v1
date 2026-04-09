// 1. CONFIGURATION LAYER
const HOTKEY_CONFIG = {
	'e': {
		id: 'edit-hotkey',
		name: 'Edit',
		contexts: ['performer-view', 'tag-view', 'batch-selected'],
		action: 'openEdit',
		description: 'Open edit modal for current item or selected items'
	},
	's': {
		id: 'save-hotkey',
		name: 'Save',
		contexts: ['edit-modal'],
		action: 'saveEdit',
		requiresDouble: true,
		description: 'Save changes (press twice)'
	},
	'i': {
		id: 'fileinfo-hotkey',
		name: 'File Info',
		// contexts: ['scene-edit', 'image-edit', 'edit-modal'],
		contexts: ['scene-edit', 'image-edit', 'scene-view', 'image-view', 'edit-modal'],
		action: 'navigateFileInfo',
		description: 'Navigate to File Info tab'
	},
	'p': {
		id: 'copy-path-hotkey',
		name: 'Copy Path',
		// contexts: ['scene-edit', 'image-edit', 'edit-modal'],
		contexts: ['scene-edit', 'image-edit', 'scene-view', 'image-view', 'edit-modal'],
		action: 'copyFilePath',
		description: 'Copy file path to clipboard'
	},
	'Escape': {
		id: 'cancel-hotkey',
		name: 'Cancel',
		contexts: ['edit-modal', 'scene-edit', 'image-edit', 'performer-view', 'tag-view'],
		action: 'cancelEdit',
		requiresDouble: true,
		description: 'Cancel editing'
	}
};




// 2. DOM SELECTORS
const SELECTORS = {
	editButtonPerformer: '.edit.btn.btn-primary',
	editButtonToolbar: '.filtered-list-toolbar.has-selection button.btn-secondary svg[data-icon="pencil"]',
	saveButtonModal: '.modal-footer button.btn-primary:last-of-type',
	cancelButtonModal: '.modal-footer button.btn-secondary',
	cancelButtonEditPage: '.details-edit button.btn.btn-primary:contains("Cancel")',
	fileInfoTab: 'a[data-rb-event-key$="-file-info-panel"]', // Targets any link ending in -file-info-panel
	infoList: '.details-list, .image-file-info, .scene-file-info',
	editTab: 'a[href*="tab=edit"]',
	editModal: '.modal-content',
	selectedItems: 'input[type="checkbox"]:checked'
};




// 3. CONTEXT DETECTION
const contextDetector = {
	getCurrentContext: () => {
		// Priority 1: Check if EDIT modal is open
		if (contextDetector.isEditModalOpen()) return 'edit-modal';

		// Priority 2: Check if items are selected (batch mode on tag/performer pages)
		if (contextDetector.hasSelectedItems()) return 'batch-selected';

		// Priority 3: Check if on an edit page (scene/image editing pages, not just viewing)
		const editPageType = contextDetector.detectEditPageType();
		if (editPageType) return editPageType;


		const pageType = contextDetector.detectPageType();
		// Allow scene and image views to be valid contexts
		if (['performer', 'tag', 'scene', 'image'].includes(pageType)) {
			return `${pageType}-view`;
		}

		return null;
	},

	isEditModalOpen: () => {
		const modal = document.querySelector('.modal-content');
		const hasForm = modal && modal.querySelector('form');
		return !!(modal && hasForm);
	},

	detectEditPageType: () => {
		const path = window.location.pathname;
		// Check if we're on an edit page (not just viewing)
		if (path.includes('/scenes/') && path.includes('/edit')) return 'scene-edit';
		if (path.includes('/images/') && path.includes('/edit')) return 'image-edit';
		return null;
	},


	hasSelectedItems: () => {
		// Check if toolbar shows selection exists
		const toolbar = document.querySelector('.filtered-list-toolbar.has-selection');
		if (toolbar) return true;
		// Fallback to checkbox method
		return !!document.querySelector(SELECTORS.selectedItems);
	},

	detectPageType: () => {
		const path = window.location.pathname;
		if (path.includes('/performers/')) return 'performer';
		if (path.includes('/scenes/')) return 'scene';
		if (path.includes('/images/')) return 'image';
		if (path.includes('/galleries/')) return 'gallery';
		if (path.includes('/tags/')) return 'tag';
		return null;
	},

	isInEditMode: () => {
		// Check if detail-header has the 'edit' class, indicating edit mode is active
		return !!document.querySelector('.detail-header.edit');
	}
};


// 4. ACTION HANDLERS
const actionHandlers = {
	openEdit: () => {
		const context = contextDetector.getCurrentContext();
		console.log('[Advanced Hotkeys] openEdit context:', context);

		// Priority 1: Check for toolbar edit button (when items selected)
		const toolbarEditSvg = document.querySelector('.filtered-list-toolbar.has-selection button.btn-secondary svg[data-icon="pencil"]');
		if (toolbarEditSvg) {
			const editBtn = toolbarEditSvg.closest('button');
			if (editBtn) {
				console.info('[Advanced Hotkeys] Clicking toolbar Edit button');
				editBtn.click();
				return;
			}
		}

		if (context === 'performer-view' || context === 'tag-view') {
			const editBtn = document.querySelector(SELECTORS.editButtonPerformer);
			if (editBtn) {
				console.info('[Advanced Hotkeys] Clicking Edit button');
				editBtn.click();
			} else {
				console.warn('[Advanced Hotkeys] Edit button not found on performer page');
			}
		}
		else if (context === 'batch-selected') {
			// ...existing code...
		}
	},


	saveEdit: () => {
		console.log('[Advanced Hotkeys] saveEdit triggered');
		// Try modal footer save button
		let saveBtn = document.querySelector(SELECTORS.saveButtonModal);

		if (saveBtn) {
			console.log('[Advanced Hotkeys] Found save button, clicking...');
			saveBtn.click();
		} else {
			console.warn('[Advanced Hotkeys] Save/Apply button not found in modal');
		}
	},


	navigateFileInfo: () => {
		const tab = document.querySelector(SELECTORS.fileInfoTab);
		if (tab) {
			tab.click();
			console.log('[Advanced Hotkeys] Navigated to File Info');
		} else {
			console.warn('[Advanced Hotkeys] File Info tab not found');
		}
	},


	copyFilePath: () => {
        // 1. Trigger the tab navigation
        actionHandlers.navigateFileInfo();

        // 2. Wait for the content to render
        // 300ms is a safe "sweet spot" for Stash's React transitions
        setTimeout(() => {
            // Find all <dt> elements on the page (more reliable than scoped search)
            const dts = Array.from(document.querySelectorAll('dt'));
            
            // Find the one that contains "Path" (case-insensitive)
            const pathLabel = dts.find(el => 
                el.textContent.toLowerCase().includes('path')
            );

            if (pathLabel) {
                // Get the following <dd> element
                const pathValueElement = pathLabel.nextElementSibling;
                
                if (pathValueElement) {
                    // Grab innerText to avoid any hidden HTML/formatting
                    let path = pathValueElement.innerText.trim();

                    // Clean the path
                    // This handles: file://F:\path, file:///F:/path, etc.
                    path = path.replace(/^file:\/\/\/?/, '');

                    // Copy to clipboard
                    navigator.clipboard.writeText(path).then(() => {
                        console.info('[Advanced Hotkeys] Successfully copied path: ' + path);
                        // Optional: you could add a temporary color change to the path text 
                        // to show it was copied
                    }).catch(err => {
                        console.error('[Advanced Hotkeys] Clipboard API failed:', err);
                    });
                } else {
                    console.warn('[Advanced Hotkeys] Found "Path" label, but no value element next to it');
                }
            } else {
                console.warn('[Advanced Hotkeys] "Path:" label not found in DOM after 300ms');
            }
        }, 300); 
    },

	

	cancelEdit: () => {
		console.log('[Advanced Hotkeys] cancelEdit triggered');

		const context = contextDetector.getCurrentContext();

		// Try modal cancel button first
		if (context === 'edit-modal') {
			const cancelBtn = document.querySelector(SELECTORS.cancelButtonModal);
			if (cancelBtn) {
				cancelBtn.click();
				console.log('[Advanced Hotkeys] Clicked modal cancel button');
				return;
			}
		}

		// Try edit page cancel button (performer/tag edit mode)
		if (contextDetector.isInEditMode()) {
			// Look in detail-header.edit for cancel button
			const detailHeader = document.querySelector('.detail-header.edit');
			if (detailHeader) {
				const cancelBtn = Array.from(detailHeader.querySelectorAll('button'))
					.find(btn => btn.textContent.trim() === 'Cancel');

				if (cancelBtn) {
					cancelBtn.click();
					console.log('[Advanced Hotkeys] Clicked edit page cancel button');
					return;
				}
			}

			// Fallback: search entire page for cancel button
			const cancelBtn = Array.from(document.querySelectorAll('button'))
				.find(btn => btn.textContent.trim() === 'Cancel');

			if (cancelBtn) {
				cancelBtn.click();
				console.log('[Advanced Hotkeys] Clicked cancel button (fallback)');
				return;
			}
		}

		// Try scene/image edit page cancel button
		if (context === 'scene-edit' || context === 'image-edit') {
			const cancelBtn = Array.from(document.querySelectorAll('.details-edit button, button.btn-primary'))
				.find(btn => btn.textContent.trim() === 'Cancel');

			if (cancelBtn) {
				cancelBtn.click();
				console.log('[Advanced Hotkeys] Clicked scene/image edit page cancel button');
				return;
			}
		}

		console.warn('[Advanced Hotkeys] No cancel button found');

	}

};


// 5. HOTKEY MANAGER - Core logic with double-press support
class HotkeyManager {
	constructor(config) {
		this.config = config;
		this.lastKeyPress = {};
		this.doublePressTimeout = 500; // ms
		this.hotkeyBindings = this.loadHotkeyBindings();
		this.init();
	}

	init() {
		document.addEventListener('keydown', (e) => this.handleKeyPress(e));
		console.log('[Advanced Hotkeys] Plugin initialized');
	}


	loadHotkeyBindings() {
		// Load from localStorage if available, otherwise use defaults
		const saved = localStorage.getItem('adv-hotkeys-bindings');
		return saved ? JSON.parse(saved) : this.config;
	}

	saveHotkeyBindings() {
		localStorage.setItem('adv-hotkeys-bindings', JSON.stringify(this.hotkeyBindings));
	}


	handleKeyPress(event) {
		// Don't trigger if user is typing in an input field
		if (['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;


		const key = event.key;
		const keyLower = key.toLowerCase();

		// Check both exact key and lowercase version
		const hotkey = this.config[key] || this.config[keyLower];
		if (!hotkey) return;

		const currentContext = contextDetector.getCurrentContext();


		console.log(`[Advanced Hotkeys] Key pressed: "${key}", Context: ${currentContext}, Allowed contexts: ${hotkey.contexts.join(', ')}`);

		// Check if hotkey applies to current context
		if (!hotkey.contexts.includes(currentContext)) {
			console.log('[Advanced Hotkeys] Context not in allowed list, ignoring');
			return;  // Don't prevent default - let the page handle it
		}

		// Only prevent default if we're actually handling this hotkey
		event.preventDefault();

		// Handle double-press requirement
		if (hotkey.requiresDouble) {
			this.handleDoublePress(key, hotkey);
		} else {
			this.executeAction(hotkey);
		}
	}

	handleDoublePress(key, hotkey) {
		const now = Date.now();
		const lastPress = this.lastKeyPress[key] || 0;

		if (now - lastPress < this.doublePressTimeout) {
			// Double press detected
			console.log('[Advanced Hotkeys] Double press detected!');
			this.lastKeyPress[key] = 0;
			this.executeAction(hotkey);
		} else {
			// First press - record it
			console.log('[Advanced Hotkeys] First press recorded, waiting for second press...');
			this.lastKeyPress[key] = now;
		}
	}



	executeAction(hotkey) {
		console.log(`[Advanced Hotkeys] Executing: ${hotkey.name}`);
		actionHandlers[hotkey.action]?.();
	}

	// Check for hotkey conflicts
	getConflicts(newKey, excludeId = null) {
		return Object.entries(this.hotkeyBindings)
			.filter(([key, hotkey]) => key === newKey && hotkey.id !== excludeId)
			.map(([_, hotkey]) => hotkey);
	}

	// Rebind a hotkey
	rebindHotkey(oldKey, newKey, hotkeyId) {
		if (oldKey !== newKey) {
			delete this.hotkeyBindings[oldKey];
		}
		this.hotkeyBindings[newKey] = this.hotkeyBindings[newKey] || this.config[hotkeyId];
		this.saveHotkeyBindings();
	}
}

// 6. PLUGIN INITIALIZATION
const hotkeyManager = new HotkeyManager(HOTKEY_CONFIG);