class HotkeyManagerUI {
    constructor(hotkeyManager) {
        this.manager = hotkeyManager;
        this.editingKey = null;
    }

    // Create the UI HTML
    createPanel() {
        const panel = document.createElement('div');
        panel.id = 'adv-hotkeys-manager';
        panel.innerHTML = `
            <div style="padding: 20px; background: #1a1a1a; color: #fff; font-family: monospace;">
                <h3>Advanced Hotkeys Manager</h3>
                <div id="adv-hotkeys-list" style="margin-top: 20px;">
                    ${this.generateHotkeyList()}
                </div>
            </div>
        `;
        return panel;
    }

    generateHotkeyList() {
        return Object.entries(this.manager.hotkeyBindings)
            .map(([key, hotkey]) => this.generateHotkeyRow(key, hotkey))
            .join('');
    }

    generateHotkeyRow(key, hotkey) {
        const conflicts = this.manager.getConflicts(key, hotkey.id);
        const hasConflict = conflicts.length > 0;
        const conflictColor = hasConflict ? '#ff0000' : '#00ff00';

        return `
            <div style="
                margin: 10px 0;
                padding: 10px;
                border: 2px solid ${conflictColor};
                border-radius: 4px;
                background: #2a2a2a;
            ">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${hotkey.name}</strong><br>
                        <small>${hotkey.description}</small>
                    </div>
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <input 
                            type="text" 
                            value="${key}" 
                            maxlength="1"
                            data-hotkey-id="${hotkey.id}"
                            data-current-key="${key}"
                            style="
                                width: 40px;
                                padding: 5px;
                                background: #1a1a1a;
                                color: ${conflictColor};
                                border: 1px solid ${conflictColor};
                                text-align: center;
                                font-weight: bold;
                            "
                            onchange="window.hotkeyUI.handleKeyChange(this)"
                        >
                        <button onclick="window.hotkeyUI.resetToDefault('${hotkey.id}')" style="padding: 5px 10px;">
                            Reset
                        </button>
                    </div>
                </div>
                ${hasConflict ? `
                    <div style="margin-top: 8px; color: #ff0000;">
                        ⚠️ Conflict with: ${conflicts.map(c => c.name).join(', ')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    handleKeyChange(inputElement) {
        const newKey = inputElement.value.toLowerCase();
        const hotkeyId = inputElement.dataset.hotkeyId;
        const oldKey = inputElement.dataset.currentKey;

        if (!newKey) {
            alert('Key cannot be empty');
            inputElement.value = oldKey;
            return;
        }

        const conflicts = this.manager.getConflicts(newKey, hotkeyId);
        if (conflicts.length > 0) {
            const msg = `This key is already bound to: ${conflicts.map(c => c.name).join(', ')}\n\nDo you want to replace it?`;
            if (!confirm(msg)) {
                inputElement.value = oldKey;
                return;
            }
        }

        this.manager.rebindHotkey(oldKey, newKey, hotkeyId);
        this.refreshPanel();
    }

    resetToDefault(hotkeyId) {
        const original = HOTKEY_CONFIG[Object.keys(HOTKEY_CONFIG).find(k => HOTKEY_CONFIG[k].id === hotkeyId)];
        if (original) {
            // Find current binding for this hotkey
            const currentKey = Object.keys(this.manager.hotkeyBindings).find(k => 
                this.manager.hotkeyBindings[k].id === hotkeyId
            );
            const defaultKey = Object.keys(HOTKEY_CONFIG).find(k => HOTKEY_CONFIG[k].id === hotkeyId);
            
            this.manager.rebindHotkey(currentKey, defaultKey, hotkeyId);
            this.refreshPanel();
        }
    }

    refreshPanel() {
        const list = document.getElementById('adv-hotkeys-list');
        if (list) {
            list.innerHTML = this.generateHotkeyList();
        }
    }

    show() {
        let container = document.getElementById('adv-hotkeys-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'adv-hotkeys-container';
            document.body.appendChild(container);
        }
        container.innerHTML = '';
        container.appendChild(this.createPanel());
    }
}

// Make UI globally accessible
window.hotkeyUI = new HotkeyManagerUI(hotkeyManager);