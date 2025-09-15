// Reusable UI Components for Dynamic Content Rendering
class ComponentRenderer {
    constructor() {
        this.activeComponents = new Map();
        this.debounceTimers = new Map(); // Better debounce management
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Global event delegation for all components
        document.addEventListener('click', this.handleGlobalClick.bind(this));
        document.addEventListener('input', this.handleGlobalInput.bind(this));
        document.addEventListener('change', this.handleGlobalChange.bind(this));
        document.addEventListener('keydown', this.handleGlobalKeydown.bind(this));
    }

    handleGlobalClick(event) {
        const target = event.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;
        const assetId = target.closest('[data-asset-id]')?.dataset.assetId;
        
        this.executeAction(action, target, assetId);
    }

    handleGlobalInput(event) {
        // Word count for text editors
        if (event.target.classList.contains('text-editor')) {
            this.updateWordCount(event.target);
        }
        
        // Auto-save functionality
        if (event.target.dataset.autoSave === 'true') {
            this.debounceAutoSave(event.target);
        }
    }

    handleGlobalChange(event) {
        // Handle dropdown changes
        if (event.target.classList.contains('control-dropdown')) {
            this.handleDropdownChange(event.target);
        }
    }

    handleGlobalKeydown(event) {
        // Handle keyboard shortcuts - check if projectData exists
        const shortcuts = window.projectData?.shortcuts || {};
        const key = this.getShortcutKey(event);
        
        if (shortcuts[key]) {
            event.preventDefault();
            this.executeShortcut(shortcuts[key], event.target);
        }
    }

    executeAction(action, element, assetId) {
        const actions = {
            'toggle-description': () => this.toggleDescription(element),
            'play-video': () => this.playVideo(element, assetId),
            'add-thread': () => this.addThread(element, assetId),
            'expand-section': () => this.expandSection(element),
            'save-content': () => this.saveContent(element, assetId),
            'toolbar-action': () => this.handleToolbarAction(element),
            'remove-thread': () => this.removeThread(element),
            'show-info': () => this.showAssetInfo(element, assetId)
        };

        if (actions[action]) {
            actions[action]();
        } else {
            console.warn(`Unknown action: ${action}`);
        }
    }

    // Asset Card Component
    renderAssetCard(asset) {
        const cardId = `asset-card-${asset.id}`;
        
        return `
            <div class="asset-card" data-asset-id="${asset.id}" id="${cardId}">
                <div class="card-header">
                    <h3 class="card-title">${asset.title}</h3>
                    <button class="card-info-icon tooltip" 
                            data-tooltip="Asset Information"
                            data-action="show-info">
                        <i class="fas fa-info"></i>
                    </button>
                </div>
                <div class="card-content">
                    ${this.renderDescription(asset)}
                    ${this.renderAssetContent(asset)}
                </div>
            </div>
        `;
    }

    // Description Component
    renderDescription(asset) {
        if (!asset.expandable) {
            return `<p class="description-text expanded">${asset.description?.brief || ''}</p>`;
        }

        return `
            <div class="description-container">
                <div class="description-toggle" 
                     data-action="toggle-description"
                     role="button"
                     aria-expanded="false"
                     tabindex="0">
                    <i class="fas fa-chevron-right description-arrow" aria-hidden="true"></i>
                    <span class="description-label">Description:</span>
                </div>
                <div class="description-text" aria-hidden="true">
                    <p>${asset.description?.detailed || asset.description?.brief || ''}</p>
                </div>
            </div>
        `;
    }

    toggleDescription(element) {
        const container = element.closest('.description-container');
        if (!container) return;
        
        const arrow = container.querySelector('.description-arrow');
        const text = container.querySelector('.description-text');
        const isExpanded = element.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            // Collapse
            arrow.classList.remove('expanded');
            text.classList.remove('expanded');
            element.setAttribute('aria-expanded', 'false');
            text.setAttribute('aria-hidden', 'true');
        } else {
            // Expand
            arrow.classList.add('expanded');
            text.classList.add('expanded');
            element.setAttribute('aria-expanded', 'true');
            text.setAttribute('aria-hidden', 'false');
        }

        // Track interaction
        const assetId = element.closest('[data-asset-id]')?.dataset.assetId;
        if (assetId && window.DataHelpers) {
            window.DataHelpers.trackInteraction('description_toggled', { assetId, expanded: !isExpanded });
        }
    }

    // Asset Content Rendering
    renderAssetContent(asset) {
        const renderers = {
            'video': () => this.renderVideoContent(asset),
            'interactive': () => this.renderInteractiveContent(asset),
            'editor': () => this.renderEditorContent(asset),
            'method': () => this.renderMethodContent(asset),
            'audio': () => this.renderAudioContent(asset)
        };

        const renderer = renderers[asset.type];
        return renderer ? renderer() : `<p>Unknown asset type: ${asset.type}</p>`;
    }

    // Video Player Component
    renderVideoContent(asset) {
        const videoId = `video-${asset.id}`;
        
        return `
            <div class="video-container" id="${videoId}">
                <div class="video-thumbnail-container">
                    <img src="${asset.content?.thumbnail || ''}" 
                         alt="Video thumbnail" 
                         class="video-thumbnail">
                    <button class="play-button" 
                            data-action="play-video"
                            data-video-url="${asset.content?.videoUrl || ''}"
                            data-autoplay="${asset.content?.autoplay || false}"
                            aria-label="Play video">
                        <i class="fas fa-play" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="video-info">
                    <span class="video-duration">
                        <i class="fas fa-clock"></i> ${asset.content?.duration || ''}
                    </span>
                </div>
                <div class="video-player-container" style="display: none;">
                    <iframe class="video-player" 
                            src="" 
                            frameborder="0" 
                            allowfullscreen
                            title="${asset.title}">
                    </iframe>
                </div>
            </div>
        `;
    }

    playVideo(element, assetId) {
        const container = element.closest('.video-container');
        if (!container) return;
        
        const thumbnailContainer = container.querySelector('.video-thumbnail-container');
        const playerContainer = container.querySelector('.video-player-container');
        const iframe = container.querySelector('.video-player');
        const videoUrl = element.dataset.videoUrl;
        const autoplay = element.dataset.autoplay === 'true';

        // Hide thumbnail and show player
        thumbnailContainer.style.display = 'none';
        playerContainer.style.display = 'block';

        // Load video with autoplay if enabled
        const embedUrl = autoplay ? `${videoUrl}?autoplay=1` : videoUrl;
        iframe.src = embedUrl;

        // Mark as in progress
        if (assetId && window.ProgressTracker) {
            window.ProgressTracker.markAssetInProgress(assetId);
        }

        // Track interaction
        if (assetId && window.DataHelpers) {
            window.DataHelpers.trackInteraction('video_played', { assetId, videoUrl });
        }
    }

    // Interactive Thread Builder Component
    renderInteractiveContent(asset) {
        const threads = asset.content?.threads || [];
        
        return `
            <div class="thread-builder-container">
                ${threads.map(thread => this.renderThread(thread, asset.id)).join('')}
                <button class="add-thread-button" 
                        data-action="add-thread"
                        data-asset-id="${asset.id}">
                    <i class="fas fa-plus"></i>
                    Add New Thread
                </button>
            </div>
        `;
    }

    renderThread(thread, assetId) {
        const threadId = `thread-${thread.id}-${assetId}`;
        const subThreads = thread.subThreads || [];
        
        return `
            <div class="thread-container" id="${threadId}" data-thread-id="${thread.id}">
                <div class="thread-header" 
                     data-action="toggle-thread"
                     role="button"
                     aria-expanded="${thread.expanded || false}"
                     tabindex="0">
                    <i class="fas fa-chevron-right thread-expand-icon ${thread.expanded ? 'expanded' : ''}"
                       aria-hidden="true"></i>
                    <h4 class="thread-title">${thread.name || 'Untitled Thread'}</h4>
                    <button class="remove-thread-btn" 
                            data-action="remove-thread"
                            aria-label="Remove thread">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                
                <div class="thread-content ${thread.expanded ? 'expanded' : ''}"
                     aria-hidden="${!thread.expanded}">
                    <div class="thread-inputs-container">
                        ${subThreads.map((subThread, index) => 
                            this.renderSubThread(subThread, index, thread.id, assetId)
                        ).join('')}
                    </div>
                    
                    ${this.renderThreadControls(assetId)}
                    
                    <button class="add-thread-button" 
                            data-action="add-sub-thread"
                            data-thread-id="${thread.id}">
                        <i class="fas fa-plus"></i>
                        Add Sub-thread
                    </button>
                    
                    ${this.renderThreadSummary(thread, assetId)}
                </div>
            </div>
        `;
    }

    renderSubThread(subThread, index, threadId, assetId) {
        return `
            <div class="thread-inputs-grid" data-sub-thread-index="${index}">
                <input type="text" 
                       class="thread-input" 
                       placeholder="Sub-thread content"
                       value="${subThread.text || ''}"
                       data-auto-save="true">
                <input type="text" 
                       class="thread-input" 
                       placeholder="Interpretation"
                       value="${subThread.interpretation || ''}"
                       data-auto-save="true">
            </div>
        `;
    }

    renderThreadControls(assetId) {
        const asset = window.DataHelpers?.getAssetById?.(assetId);
        if (!asset) return '';
        
        const controls = asset.content?.controls || [];
        const dropdowns = asset.content?.dropdowns || [];
        
        return `
            <div class="thread-controls">
                ${controls.map(control => `
                    <button class="control-button" 
                            data-control-type="${control.type}"
                            title="${control.tooltip || ''}">
                        <i class="${control.icon || 'fas fa-question'}"></i>
                    </button>
                `).join('')}
                
                ${dropdowns.map(dropdown => `
                    <select class="control-dropdown" data-dropdown="${dropdown.name}">
                        <option value="">${dropdown.name}</option>
                        ${(dropdown.options || []).map(option => `
                            <option value="${option}">${option}</option>
                        `).join('')}
                    </select>
                `).join('')}
            </div>
        `;
    }

    renderThreadSummary(thread, assetId) {
        return `
            <div class="thread-summary">
                <label class="thread-summary-label">Summary for ${thread.name || 'Thread'}</label>
                <textarea class="thread-summary-input" 
                          placeholder="Enter your summary here..."
                          data-auto-save="true"
                          data-thread-id="${thread.id}"
                          data-asset-id="${assetId}">${thread.summary || ''}</textarea>
            </div>
        `;
    }

    addThread(element, assetId) {
        const asset = window.DataHelpers?.getAssetById?.(assetId);
        if (!asset) return;

        // Create new thread
        const newThreadId = (asset.content?.threads?.length || 0) + 1;
        const newThread = {
            id: newThreadId,
            name: `Thread ${String.fromCharCode(64 + newThreadId)}`,
            subThreads: [{ id: 1, text: "", interpretation: "" }],
            summary: "",
            expanded: true
        };

        if (!asset.content) asset.content = {};
        if (!asset.content.threads) asset.content.threads = [];
        asset.content.threads.push(newThread);

        // Re-render thread builder
        const container = element.closest('.thread-builder-container');
        const addButton = container.querySelector('.add-thread-button');
        
        const newThreadHTML = this.renderThread(newThread, assetId);
        addButton.insertAdjacentHTML('beforebegin', newThreadHTML);

        // Mark as in progress
        if (window.ProgressTracker) {
            window.ProgressTracker.markAssetInProgress(assetId);
        }

        // Track interaction
        if (window.DataHelpers) {
            window.DataHelpers.trackInteraction('thread_added', { assetId, threadId: newThreadId });
        }
    }

    removeThread(element) {
        const threadContainer = element.closest('.thread-container');
        if (!threadContainer) return;
        
        const threadId = threadContainer.dataset.threadId;
        const assetId = threadContainer.closest('[data-asset-id]')?.dataset.assetId;

        // Confirm deletion
        if (confirm('Are you sure you want to remove this thread?')) {
            // Remove from data
            const asset = window.DataHelpers?.getAssetById?.(assetId);
            if (asset && asset.content?.threads) {
                asset.content.threads = asset.content.threads.filter(t => t.id != threadId);
            }

            // Remove from DOM
            threadContainer.remove();

            // Track interaction
            if (window.DataHelpers) {
                window.DataHelpers.trackInteraction('thread_removed', { assetId, threadId });
            }
        }
    }

    // Text Editor Component
    renderEditorContent(asset) {
        const editorId = `editor-${asset.id}`;
        const fields = asset.content?.fields || {};
        const wordLimit = asset.content?.wordLimit || { min: 0, max: 1000 };
        
        return `
            <div class="editor-container" id="${editorId}">
                <div class="form-group">
                    <label class="form-label">Title</label>
                    <input type="text" 
                           class="form-input" 
                           placeholder="${fields.title?.placeholder || 'Enter title'}"
                           maxlength="${fields.title?.maxLength || 100}"
                           data-auto-save="true"
                           data-field="title"
                           required>
                </div>
                
                <div class="form-group">
                    <label class="form-label">
                        Content (${wordLimit.min}-${wordLimit.max} words)
                    </label>
                    
                    ${this.renderEditorToolbar(asset)}
                    
                    <textarea class="text-editor" 
                              placeholder="${fields.content?.placeholder || 'Enter content'}"
                              data-auto-save="true"
                              data-field="content"
                              data-min-words="${wordLimit.min}"
                              data-max-words="${wordLimit.max}"
                              required></textarea>
                    
                    <div class="word-counter">
                        <span class="word-count">0 words</span>
                        <span class="character-count">0 characters</span>
                    </div>
                    
                    <div class="editor-actions">
                        <button class="save-btn" 
                                data-action="save-content"
                                data-asset-id="${asset.id}">
                            <i class="fas fa-save"></i>
                            Save Article
                        </button>
                        <button class="preview-btn" 
                                data-action="preview-content">
                            <i class="fas fa-eye"></i>
                            Preview
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderEditorToolbar(asset) {
        const toolbar = asset.content?.toolbar || [];
        
        return `
            <div class="editor-toolbar">
                ${toolbar.map(tool => `
                    <button class="toolbar-button" 
                            data-action="toolbar-action"
                            data-tool="${tool.name}"
                            title="${tool.name}">
                        <i class="${tool.icon || 'fas fa-question'}"></i>
                        ${tool.name}
                    </button>
                `).join('')}
            </div>
        `;
    }

    updateWordCount(textarea) {
        const text = textarea.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const characters = text.length;
        
        const container = textarea.closest('.form-group');
        const wordCounter = container?.querySelector('.word-counter');
        
        if (wordCounter) {
            const wordCount = wordCounter.querySelector('.word-count');
            const charCount = wordCounter.querySelector('.character-count');
            
            if (wordCount) wordCount.textContent = `${words} words`;
            if (charCount) charCount.textContent = `${characters} characters`;
            
            // Update styling based on word count
            const minWords = parseInt(textarea.dataset.minWords) || 0;
            const maxWords = parseInt(textarea.dataset.maxWords) || Infinity;
            
            wordCounter.className = 'word-counter';
            if (words < minWords) {
                wordCounter.classList.add('warning');
            } else if (words > maxWords) {
                wordCounter.classList.add('error');
            }
        }
    }

    // Method Content Component
    renderMethodContent(asset) {
        const method = asset.content?.method || {};
        
        return `
            <div class="method-container">
                <div class="method-intro">
                    <div class="method-title">
                        <i class="${method.icon || 'fas fa-cog'}"></i>
                        ${method.name || 'Method'}: ${method.tagline || ''}
                    </div>
                </div>
                
                <div class="method-sections">
                    ${(method.sections || []).map(section => this.renderMethodSection(section)).join('')}
                </div>
            </div>
        `;
    }

    renderMethodSection(section) {
        return `
            <div class="expandable-section" data-section-id="${section.id || ''}">
                <div class="section-header ${section.expanded ? 'expanded' : ''}" 
                     data-action="expand-section"
                     role="button"
                     aria-expanded="${section.expanded || false}"
                     tabindex="0">
                    <div class="section-title">
                        <i class="${section.icon || 'fas fa-caret-right'}"></i>
                        <span>${section.title || 'Untitled Section'}</span>
                    </div>
                    <i class="fas fa-chevron-right section-arrow ${section.expanded ? 'expanded' : ''}"
                       aria-hidden="true"></i>
                </div>
                
                <div class="section-content ${section.expanded ? 'expanded' : ''}"
                     aria-hidden="${!section.expanded}">
                    <div class="section-text">${section.content || ''}</div>
                    
                    ${section.examples && section.examples.length > 0 ? `
                        <div class="examples-container">
                            ${section.examples.map(example => `
                                <div class="example-container">
                                    <div class="example-title">${example.title || ''}</div>
                                    <div class="example-description">${example.description || ''}</div>
                                </div>
                            `).join('')}
                        </div>
                    ` : ''}
                    
                    <button class="see-more-button">See More</button>
                </div>
            </div>
        `;
    }

    expandSection(element) {
        const sectionContainer = element.closest('.expandable-section');
        if (!sectionContainer) return;
        
        const content = sectionContainer.querySelector('.section-content');
        const arrow = element.querySelector('.section-arrow');
        const isExpanded = element.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
            // Collapse
            element.classList.remove('expanded');
            content.classList.remove('expanded');
            if (arrow) arrow.classList.remove('expanded');
            element.setAttribute('aria-expanded', 'false');
            content.setAttribute('aria-hidden', 'true');
        } else {
            // Expand
            element.classList.add('expanded');
            content.classList.add('expanded');
            if (arrow) arrow.classList.add('expanded');
            element.setAttribute('aria-expanded', 'true');
            content.setAttribute('aria-hidden', 'false');
        }

        // Track interaction
        const assetId = element.closest('[data-asset-id]')?.dataset.assetId;
        const sectionId = sectionContainer.dataset.sectionId;
        if (assetId && window.DataHelpers) {
            window.DataHelpers.trackInteraction('section_toggled', { assetId, sectionId, expanded: !isExpanded });
        }
    }

    // Audio Player Component
    renderAudioContent(asset) {
        const audioUrl = window.DataHelpers?.getGoogleDriveAudioUrl?.(asset.content?.driveId) || '';
        
        return `
            <div class="audio-container">
                <div class="audio-player-wrapper">
                    <iframe class="audio-player" 
                            src="${audioUrl}" 
                            frameborder="0"
                            title="${asset.title} Audio">
                    </iframe>
                </div>
                <div class="audio-info">
                    <div class="audio-details">
                        <span class="audio-duration">
                            <i class="fas fa-clock"></i> ${asset.content?.duration || ''}
                        </span>
                        <button class="audio-download-btn" 
                                data-action="download-audio"
                                data-audio-url="${audioUrl}">
                            <i class="fas fa-download"></i>
                            Download
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Utility Functions
    debounceAutoSave(element) {
        const assetId = element.closest('[data-asset-id]')?.dataset.assetId;
        const field = element.dataset.field;
        const value = element.value;

        if (!assetId || !field) return;

        // Use a more robust debouncing approach
        const key = `${assetId}-${field}`;
        
        // Clear existing timeout
        if (this.debounceTimers.has(key)) {
            clearTimeout(this.debounceTimers.get(key));
        }

        // Set new timeout
        const timer = setTimeout(() => {
            this.autoSave(assetId, field, value);
            this.debounceTimers.delete(key);
        }, 1000); // Save after 1 second of inactivity
        
        this.debounceTimers.set(key, timer);
    }

    autoSave(assetId, field, value) {
        // Save to user data
        const userData = window.DataHelpers?.loadUserData?.('assetContent') || {};
        if (!userData[assetId]) userData[assetId] = {};
        userData[assetId][field] = value;
        userData[assetId].lastSaved = new Date().toISOString();

        if (window.DataHelpers) {
            window.DataHelpers.saveUserData('assetContent', userData);
        }

        // Show save indicator
        this.showSaveIndicator('auto');

        // Track interaction
        if (window.DataHelpers) {
            window.DataHelpers.trackInteraction('auto_save', { assetId, field });
        }
    }

    saveContent(element, assetId) {
        const container = element.closest('.editor-container');
        if (!container) return;
        
        const titleInput = container.querySelector('[data-field="title"]');
        const contentTextarea = container.querySelector('[data-field="content"]');

        if (!titleInput || !contentTextarea) return;

        const title = titleInput.value.trim();
        const content = contentTextarea.value.trim();

        // Validate content
        let validation = { isValid: true, errors: [], wordCount: 0 };
        if (window.DataHelpers && window.DataHelpers.validateArticle) {
            validation = window.DataHelpers.validateArticle(title, content);
        } else {
            // Fallback validation
            validation.wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
            if (!title) validation.errors.push('Title is required');
            if (!content) validation.errors.push('Content is required');
            validation.isValid = validation.errors.length === 0;
        }
        
        if (!validation.isValid) {
            this.showValidationErrors(validation.errors);
            return;
        }

        // Save content
        const articleData = {
            assetId: assetId,
            title: title,
            content: content,
            wordCount: validation.wordCount,
            savedAt: new Date().toISOString()
        };

        const userData = window.DataHelpers?.loadUserData?.('articles') || {};
        userData[assetId] = articleData;
        
        if (window.DataHelpers) {
            window.DataHelpers.saveUserData('articles', userData);
        }

        // Mark as completed
        if (window.ProgressTracker) {
            window.ProgressTracker.markAssetCompleted(assetId);
        }

        // Show success message
        const successMessage = window.projectData?.messages?.success?.articleSaved || 'Article saved successfully!';
        this.showNotification('success', successMessage);

        // Track interaction
        if (window.DataHelpers) {
            window.DataHelpers.trackInteraction('article_saved', articleData);
        }
    }

    showValidationErrors(errors) {
        errors.forEach(error => {
            this.showNotification('error', error);
        });
    }

    showNotification(type, message) {
        const notification = document.createElement('div');
        notification.className = `notification ${type} show`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    showSaveIndicator(type = 'manual') {
        const indicator = document.querySelector('.save-indicator') || this.createSaveIndicator();
        
        indicator.className = `save-indicator show ${type}`;
        indicator.innerHTML = `
            <i class="fas fa-${type === 'auto' ? 'cloud' : 'save'}"></i>
            <span>${type === 'auto' ? 'Auto-saved' : 'Saved'}</span>
        `;

        setTimeout(() => {
            indicator.classList.remove('show');
        }, 2000);
    }

    createSaveIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'save-indicator';
        document.body.appendChild(indicator);
        return indicator;
    }

    handleToolbarAction(element) {
        const tool = element.dataset.tool;
        const assetId = element.closest('[data-asset-id]')?.dataset.assetId;
        
        // Get the textarea
        const textarea = element.closest('.form-group')?.querySelector('.text-editor');
        
        // Execute toolbar action
        switch (tool) {
            case 'File':
                this.showFileMenu(element);
                break;
            case 'Edit':
                this.showEditMenu(element);
                break;
            case 'Format':
                this.showFormatMenu(element);
                break;
            default:
                console.log(`Toolbar action: ${tool}`);
        }

        // Track interaction
        if (assetId && window.DataHelpers) {
            window.DataHelpers.trackInteraction('toolbar_action', { assetId, tool });
        }
    }

    showFileMenu(element) {
        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.innerHTML = `
            <div class="menu-item" data-action="new-file">New</div>
            <div class="menu-item" data-action="save-file">Save</div>
            <div class="menu-item" data-action="export-file">Export</div>
        `;
        
        // Position menu
        const rect = element.getBoundingClientRect();
        menu.style.top = `${rect.bottom + 5}px`;
        menu.style.left = `${rect.left}px`;
        
        document.body.appendChild(menu);
        
        // Close menu on outside click
        setTimeout(() => {
            const closeMenu = (e) => {
                if (!menu.contains(e.target)) {
                    menu.remove();
                    document.removeEventListener('click', closeMenu);
                }
            };
            document.addEventListener('click', closeMenu);
        }, 0);
    }

    handleDropdownChange(element) {
        const value = element.value;
        const dropdownType = element.dataset.dropdown;
        const assetId = element.closest('[data-asset-id]')?.dataset.assetId;

        if (!assetId) return;

        // Track selection
        if (window.DataHelpers) {
            window.DataHelpers.trackInteraction('dropdown_changed', { 
                assetId, 
                dropdownType, 
                selectedValue: value 
            });
        }

        // Apply dropdown-specific logic
        switch (dropdownType) {
            case 'Select Coding':
                this.applyCodingMethod(value, element);
                break;
            case 'Select Process':
                this.applyProcessMethod(value, element);
                break;
        }
    }

    applyCodingMethod(method, element) {
        const threadContainer = element.closest('.thread-container');
        if (!threadContainer) return;
        
        threadContainer.dataset.codingMethod = method;
        
        // Show method-specific guidance
        this.showMethodGuidance(method, threadContainer);
    }

    applyProcessMethod(process, element) {
        const threadContainer = element.closest('.thread-container');
        if (!threadContainer) return;
        
        threadContainer.dataset.processMethod = process;
        
        // Apply process-specific styling or behavior
        threadContainer.className = `thread-container process-${process.toLowerCase()}`;
    }

    showMethodGuidance(method, container) {
        const guidance = {
            'Descriptive': 'Focus on detailed observations and factual descriptions.',
            'Analytical': 'Break down concepts and analyze relationships.',
            'Theoretical': 'Connect to existing theories and frameworks.',
            'Practical': 'Emphasize real-world applications and examples.',
            'Conceptual': 'Develop abstract ideas and conceptual frameworks.'
        };

        const guidanceText = guidance[method];
        if (!guidanceText) return;

        // Create guidance tooltip
        let tooltip = container.querySelector('.method-guidance');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'method-guidance';
            container.appendChild(tooltip);
        }

        tooltip.innerHTML = `
            <div class="guidance-content">
                <i class="fas fa-lightbulb"></i>
                <span>${guidanceText}</span>
                <button class="guidance-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Auto-hide after 10 seconds
        setTimeout(() => {
            if (tooltip.parentElement) {
                tooltip.remove();
            }
        }, 10000);
    }

    getShortcutKey(event) {
        const parts = [];
        if (event.ctrlKey) parts.push('ctrl');
        if (event.shiftKey) parts.push('shift');
        if (event.altKey) parts.push('alt');
        parts.push(event.key.toLowerCase());
        return parts.join('+');
    }

    executeShortcut(action, element) {
        const actions = {
            'saveContent': () => {
                const saveBtn = document.querySelector('[data-action="save-content"]');
                if (saveBtn) saveBtn.click();
            },
            'undo': () => document.execCommand('undo'),
            'redo': () => document.execCommand('redo'),
            'closeSidebar': () => window.sidebarManager?.closeSidebar?.(),
            'showShortcuts': () => this.showShortcutsDialog(),
            'addNewThread': () => {
                const addBtn = document.querySelector('[data-action="add-thread"]');
                if (addBtn) addBtn.click();
            }
        };

        if (actions[action]) {
            actions[action]();
        }
    }

    showShortcutsDialog() {
        const shortcuts = window.projectData?.shortcuts || {};
        
        const dialog = document.createElement('div');
        dialog.className = 'shortcuts-dialog';
        dialog.innerHTML = `
            <div class="dialog-content">
                <div class="dialog-header">
                    <h3>Keyboard Shortcuts</h3>
                    <button class="dialog-close" onclick="this.closest('.shortcuts-dialog').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="shortcuts-list">
                    ${Object.entries(shortcuts).map(([key, action]) => `
                        <div class="shortcut-item">
                            <kbd>${key.replace(/\+/g, ' + ')}</kbd>
                            <span>${action}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // Close on escape or outside click
        const closeDialog = (e) => {
            if (e.key === 'Escape' || !dialog.contains(e.target)) {
                dialog.remove();
                document.removeEventListener('keydown', closeDialog);
                document.removeEventListener('click', closeDialog);
            }
        };

        setTimeout(() => {
            document.addEventListener('keydown', closeDialog);
            document.addEventListener('click', closeDialog);
        }, 0);
    }

    showAssetInfo(element, assetId) {
        const asset = window.DataHelpers?.getAssetById?.(assetId);
        if (!asset) return;
        
        alert(`Asset Information:\nTitle: ${asset.title}\nType: ${asset.type}\nID: ${assetId}`);
    }

    // Load saved content for assets
    loadSavedContent(assetId) {
        const userData = window.DataHelpers?.loadUserData?.('assetContent');
        if (userData && userData[assetId]) {
            const assetCard = document.querySelector(`[data-asset-id="${assetId}"]`);
            const data = userData[assetId];

            // Load saved values
            Object.entries(data).forEach(([field, value]) => {
                if (field === 'lastSaved') return;
                
                const input = assetCard?.querySelector(`[data-field="${field}"]`);
                if (input && value) {
                    input.value = value;
                    
                    // Update word count for textareas
                    if (input.classList.contains('text-editor')) {
                        this.updateWordCount(input);
                    }
                }
            });
        }

        // Load saved articles
        const articles = window.DataHelpers?.loadUserData?.('articles');
        if (articles && articles[assetId]) {
            const assetCard = document.querySelector(`[data-asset-id="${assetId}"]`);
            const article = articles[assetId];
            
            const titleInput = assetCard?.querySelector('[data-field="title"]');
            const contentTextarea = assetCard?.querySelector('[data-field="content"]');
            
            if (titleInput) titleInput.value = article.title;
            if (contentTextarea) {
                contentTextarea.value = article.content;
                this.updateWordCount(contentTextarea);
            }
        }
    }
}

// Initialize component renderer
let componentRenderer;

document.addEventListener('DOMContentLoaded', () => {
    componentRenderer = new ComponentRenderer();
});

// Export for global access
if (typeof window !== 'undefined') {
    window.ComponentRenderer = ComponentRenderer;
    window.componentRenderer = componentRenderer;
}