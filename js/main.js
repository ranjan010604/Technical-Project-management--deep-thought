// Main Application Controller - Orchestrates all components
class ProjectManagementApp {
    constructor() {
        this.currentAsset = null;
        this.loadingIndicator = document.getElementById('loadingIndicator');
        this.assetsContainer = document.getElementById('assetsContainer');
        this.submitBtn = document.getElementById('submitBtn');
        
        this.init();
    }

    async init() {
        try {
            this.showLoading();
            
            // Initialize core components
            await this.initializeComponents();
            
            // Render page content
            await this.renderPageContent();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Load user progress
            this.loadUserProgress();
            
            // Setup auto-save
            this.setupAutoSave();
            
            this.hideLoading();
            
            console.log('Project Management App initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Failed to load application. Please refresh the page.');
        }
    }

    async initializeComponents() {
        // Wait for all components to be ready
        return new Promise((resolve) => {
            if (window.sidebarManager && window.componentRenderer) {
                resolve();
            } else {
                // Wait a bit more for components to load
                setTimeout(() => resolve(), 500);
            }
        });
    }

    async renderPageContent() {
        // Render page header information
        this.renderPageHeader();
        
        // Render all assets
        this.renderAssets();
        
        // Load any saved content
        this.loadSavedContent();
    }

    renderPageHeader() {
        // Set page title and description from data
        const pageTitle = document.getElementById('pageTitle');
        const pageDescription = document.getElementById('pageDescription');
        const stepNumber = document.getElementById('stepNumber');
        const brandName = document.getElementById('brandName');

        if (pageTitle) pageTitle.textContent = projectData.project.name;
        if (stepNumber) stepNumber.textContent = projectData.project.step;
        if (brandName) brandName.textContent = projectData.project.brandName;
        
        if (pageDescription) {
            pageDescription.innerHTML = `
                <strong>${projectData.project.description.main}</strong><br>
                ${projectData.project.description.detail}
            `;
        }

        // Set page title
        document.title = `${projectData.project.name} - ${projectData.project.brandName}`;
    }

    renderAssets() {
        if (!this.assetsContainer) return;

        let allAssetsHTML = '';

        // Loop through all tasks and their assets
        projectData.tasks.forEach(task => {
            task.assets.forEach(asset => {
                const assetHTML = componentRenderer.renderAssetCard(asset);
                allAssetsHTML += assetHTML;
            });
        });

        this.assetsContainer.innerHTML = allAssetsHTML;

        // Add fade-in animation
        this.assetsContainer.classList.add('fade-in');

        // Load saved content for each asset
        setTimeout(() => {
            projectData.tasks.forEach(task => {
                task.assets.forEach(asset => {
                    componentRenderer.loadSavedContent(asset.id);
                });
            });
        }, 100);
    }

    setupEventListeners() {
        // Submit button functionality
        if (this.submitBtn) {
            this.submitBtn.addEventListener('click', () => this.handleSubmission());
        }

        // Header navigation icons
        document.querySelectorAll('.nav-icon').forEach(icon => {
            icon.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleGlobalShortcuts(e));

        // Window events
        window.addEventListener('beforeunload', (e) => this.handleBeforeUnload(e));
        window.addEventListener('online', () => this.handleConnectionChange(true));
        window.addEventListener('offline', () => this.handleConnectionChange(false));

        // Asset interaction events
        document.addEventListener('assetSelected', (e) => {
            this.currentAsset = e.detail.assetId;
            this.updateCurrentAssetStatus();
        });

        // Progress update events
        document.addEventListener('assetCompleted', (e) => {
            this.handleAssetCompletion(e.detail);
        });

        // Auto-save events
        document.addEventListener('contentChanged', (e) => {
            this.handleContentChange(e.detail);
        });
    }

    handleNavigation(event) {
        const button = event.currentTarget;
        const title = button.getAttribute('title');

        // Define navigation actions
        const navigationActions = {
            'Home': () => this.goHome(),
            'Close': () => this.closePage(),
            'Profile': () => this.showProfile(),
            'Settings': () => this.showSettings(),
            'More': () => this.showMoreOptions()
        };

        const action = navigationActions[title];
        if (action) {
            action();
        } else {
            console.log(`Navigation action for ${title} not implemented`);
        }

        // Track interaction
        DataHelpers.trackInteraction('navigation_clicked', { action: title });
    }

    goHome() {
        // Reset to first asset or project overview
        window.location.hash = '';
        if (sidebarManager) {
            sidebarManager.highlightCurrentAsset(1);
        }
    }

    closePage() {
        if (confirm('Are you sure you want to leave? Any unsaved changes will be lost.')) {
            window.close();
        }
    }

    showProfile() {
        this.showModal('User Profile', this.renderProfileContent());
    }

    showSettings() {
        this.showModal('Settings', this.renderSettingsContent());
    }

    showMoreOptions() {
        this.showModal('More Options', this.renderMoreOptionsContent());
    }

    renderProfileContent() {
        const progress = projectData.progress;
        return `
            <div class="profile-content">
                <div class="profile-stats">
                    <div class="stat-item">
                        <div class="stat-number">${progress.assetsCompleted}</div>
                        <div class="stat-label">Assets Completed</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${progress.overallCompletion}%</div>
                        <div class="stat-label">Overall Progress</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">${progress.userInteractions.length}</div>
                        <div class="stat-label">Total Interactions</div>
                    </div>
                </div>
                <div class="progress-details">
                    <h4>Recent Activity</h4>
                    <div class="activity-list">
                        ${progress.userInteractions.slice(-5).reverse().map(interaction => `
                            <div class="activity-item">
                                <span class="activity-type">${interaction.event}</span>
                                <span class="activity-time">${new Date(interaction.timestamp).toLocaleString()}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    renderSettingsContent() {
        return `
            <div class="settings-content">
                <div class="settings-group">
                    <h4>Display Preferences</h4>
                    <label class="setting-item">
                        <input type="checkbox" id="autoPlayVideos"> 
                        Auto-play videos
                    </label>
                    <label class="setting-item">
                        <input type="checkbox" id="showNotifications" checked> 
                        Show notifications
                    </label>
                    <label class="setting-item">
                        <input type="checkbox" id="autoSave" checked> 
                        Auto-save content
                    </label>
                </div>
                <div class="settings-group">
                    <h4>Navigation</h4>
                    <label class="setting-item">
                        <input type="checkbox" id="sidebarAutoOpen" checked> 
                        Auto-open sidebar on desktop
                    </label>
                    <label class="setting-item">
                        <input type="checkbox" id="keyboardShortcuts" checked> 
                        Enable keyboard shortcuts
                    </label>
                </div>
                <div class="settings-actions">
                    <button class="btn-primary" onclick="this.closest('.modal').remove()">
                        Save Settings
                    </button>
                    <button class="btn-secondary" onclick="app.resetSettings()">
                        Reset to Default
                    </button>
                </div>
            </div>
        `;
    }

    renderMoreOptionsContent() {
        return `
            <div class="more-options-content">
                <div class="option-group">
                    <h4>Export & Import</h4>
                    <button class="option-btn" onclick="app.exportProgress()">
                        <i class="fas fa-download"></i>
                        Export Progress
                    </button>
                    <button class="option-btn" onclick="app.importProgress()">
                        <i class="fas fa-upload"></i>
                        Import Progress
                    </button>
                </div>
                <div class="option-group">
                    <h4>Help & Support</h4>
                    <button class="option-btn" onclick="app.showHelp()">
                        <i class="fas fa-question-circle"></i>
                        View Help
                    </button>
                    <button class="option-btn" onclick="app.showShortcuts()">
                        <i class="fas fa-keyboard"></i>
                        Keyboard Shortcuts
                    </button>
                </div>
                <div class="option-group">
                    <h4>Data Management</h4>
                    <button class="option-btn warning" onclick="app.clearAllData()">
                        <i class="fas fa-trash"></i>
                        Clear All Data
                    </button>
                </div>
            </div>
        `;
    }

    showModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Close on backdrop click
        modal.querySelector('.modal-backdrop').addEventListener('click', () => {
            modal.remove();
        });

        // Close on escape
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                modal.remove();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }

    async handleSubmission() {
        this.showLoading('Preparing submission...');

        try {
            // Collect all data
            const submissionData = await this.collectSubmissionData();
            
            // Validate submission
            const validation = this.validateSubmission(submissionData);
            
            if (!validation.isValid) {
                this.showValidationResults(validation);
                this.hideLoading();
                return;
            }

            // Process submission
            await this.processSubmission(submissionData);
            
            // Show success
            this.showSuccessModal(submissionData);
            
        } catch (error) {
            console.error('Submission failed:', error);
            this.showError('Submission failed. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    async collectSubmissionData() {
        const submissionData = {
            project: projectData.project.id,
            timestamp: new Date().toISOString(),
            progress: projectData.progress,
            assets: [],
            userData: {}
        };

        // Collect data from each asset
        for (const task of projectData.tasks) {
            for (const asset of task.assets) {
                const assetData = await this.collectAssetData(asset.id);
                submissionData.assets.push(assetData);
            }
        }

        // Collect user data
        submissionData.userData = {
            articles: DataHelpers.loadUserData('articles') || {},
            threads: DataHelpers.loadUserData('assetContent') || {},
            preferences: DataHelpers.loadUserData('sidebarPreferences') || {}
        };

        return submissionData;
    }

    async collectAssetData(assetId) {
        const asset = DataHelpers.getAssetById(assetId);
        const assetCard = document.querySelector(`[data-asset-id="${assetId}"]`);
        
        const data = {
            id: assetId,
            type: asset.type,
            status: asset.status,
            interactions: projectData.progress.userInteractions.filter(i => 
                i.data && i.data.assetId == assetId
            ),
            content: {}
        };

        // Collect type-specific data
        switch (asset.type) {
            case 'editor':
                data.content = this.collectEditorData(assetCard);
                break;
            case 'interactive':
                data.content = this.collectThreadData(assetCard);
                break;
            case 'video':
                data.content = this.collectVideoData(assetCard);
                break;
            case 'method':
                data.content = this.collectMethodData(assetCard);
                break;
        }

        return data;
    }

    collectEditorData(assetCard) {
        const titleInput = assetCard.querySelector('[data-field="title"]');
        const contentTextarea = assetCard.querySelector('[data-field="content"]');
        
        const content = contentTextarea?.value || '';
        const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
        
        return {
            title: titleInput?.value || '',
            content: content,
            wordCount: wordCount,
            isValid: wordCount >= 300 && wordCount <= 400
        };
    }

    collectThreadData(assetCard) {
        const threads = [];
        const threadContainers = assetCard.querySelectorAll('.thread-container');
        
        threadContainers.forEach(container => {
            const threadId = container.dataset.threadId;
            const subThreads = [];
            
            const inputPairs = container.querySelectorAll('.thread-inputs-grid');
            inputPairs.forEach(pair => {
                const inputs = pair.querySelectorAll('.thread-input');
                subThreads.push({
                    text: inputs[0]?.value || '',
                    interpretation: inputs[1]?.value || ''
                });
            });
            
            const summary = container.querySelector('.thread-summary-input')?.value || '';
            
            threads.push({
                id: threadId,
                subThreads: subThreads,
                summary: summary
            });
        });
        
        return { threads };
    }

    collectVideoData(assetCard) {
        const videoContainer = assetCard.querySelector('.video-container');
        const iframe = videoContainer?.querySelector('.video-player');
        
        return {
            watched: iframe && iframe.src !== '',
            watchDuration: 0 // Would need video API integration for accurate tracking
        };
    }

    collectMethodData(assetCard) {
        const expandedSections = [];
        const sections = assetCard.querySelectorAll('.expandable-section');
        
        sections.forEach(section => {
            if (section.querySelector('.section-content.expanded')) {
                expandedSections.push(section.dataset.sectionId);
            }
        });
        
        return { expandedSections };
    }

    validateSubmission(data) {
        const errors = [];
        const warnings = [];
        
        // Check overall completion
        if (projectData.progress.overallCompletion < 100) {
            warnings.push(`Overall progress is ${projectData.progress.overallCompletion}%. Consider completing all assets.`);
        }
        
        // Validate each asset
        data.assets.forEach(assetData => {
            const asset = DataHelpers.getAssetById(assetData.id);
            
            switch (asset.type) {
                case 'editor':
                    if (!assetData.content.isValid) {
                        errors.push(`Article for "${asset.title}" must be 300-400 words.`);
                    }
                    if (!assetData.content.title.trim()) {
                        errors.push(`Article for "${asset.title}" must have a title.`);
                    }
                    break;
                    
                case 'interactive':
                    if (!assetData.content.threads || assetData.content.threads.length === 0) {
                        warnings.push(`No threads created for "${asset.title}".`);
                    } else {
                        assetData.content.threads.forEach(thread => {
                            if (!thread.summary.trim()) {
                                warnings.push(`Thread summary missing for "${asset.title}".`);
                            }
                        });
                    }
                    break;
                    
                case 'video':
                    if (!assetData.content.watched) {
                        warnings.push(`Video "${asset.title}" has not been watched.`);
                    }
                    break;
            }
        });

        return {
            isValid: errors.length === 0,
            errors: errors,
            warnings: warnings,
            completionRate: projectData.progress.overallCompletion
        };
    }

    showValidationResults(validation) {
        let content = '<div class="validation-results">';
        
        if (validation.errors.length > 0) {
            content += '<div class="validation-errors"><h4>Errors (must be fixed):</h4><ul>';
            validation.errors.forEach(error => {
                content += `<li class="error-item">${error}</li>`;
            });
            content += '</ul></div>';
        }
        
        if (validation.warnings.length > 0) {
            content += '<div class="validation-warnings"><h4>Warnings (recommended to address):</h4><ul>';
            validation.warnings.forEach(warning => {
                content += `<li class="warning-item">${warning}</li>`;
            });
            content += '</ul></div>';
        }
        
        content += `
            <div class="validation-actions">
                <button class="btn-primary" onclick="this.closest('.modal').remove()">
                    ${validation.errors.length > 0 ? 'Fix Issues and Try Again' : 'Continue Anyway'}
                </button>
                ${validation.errors.length === 0 ? `
                    <button class="btn-secondary" onclick="app.forceSubmit()">
                        Submit with Warnings
                    </button>
                ` : ''}
            </div>
        </div>`;
        
        this.showModal('Submission Validation', content);
    }

    async processSubmission(data) {
        // In a real application, this would send data to the backend
        console.log('Processing submission:', data);
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Save submission data locally
        DataHelpers.saveUserData('lastSubmission', {
            ...data,
            submittedAt: new Date().toISOString()
        });
        
        // Mark all assets as completed
        projectData.tasks.forEach(task => {
            task.assets.forEach(asset => {
                if (asset.status !== 'completed') {
                    asset.status = 'completed';
                }
            });
        });
        
        // Update progress
        DataHelpers.updateProgress();
        
        // Update sidebar
        if (sidebarManager) {
            sidebarManager.updateProgress();
        }
        
        // Track submission
        DataHelpers.trackInteraction('task_submitted', {
            completionRate: data.progress.overallCompletion,
            assetsCompleted: data.assets.length
        });
    }

    showSuccessModal(data) {
        const content = `
            <div class="success-content">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>Task Submitted Successfully!</h2>
                <div class="submission-summary">
                    <div class="summary-item">
                        <span class="summary-label">Completion Rate:</span>
                        <span class="summary-value">${data.progress.overallCompletion}%</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Assets Completed:</span>
                        <span class="summary-value">${data.progress.assetsCompleted}/${data.progress.totalAssets}</span>
                    </div>
                    <div class="summary-item">
                        <span class="summary-label">Submitted At:</span>
                        <span class="summary-value">${new Date().toLocaleString()}</span>
                    </div>
                </div>
                <div class="success-actions">
                    <button class="btn-primary" onclick="app.startNewTask()">
                        Start Next Task
                    </button>
                    <button class="btn-secondary" onclick="this.closest('.modal').remove()">
                        Continue Reviewing
                    </button>
                </div>
            </div>
        `;
        
        this.showModal('Submission Complete', content);
    }

    startNewTask() {
        // In a real application, this would navigate to the next task
        alert('Next task functionality would be implemented here');
    }

    loadUserProgress() {
        // Load saved progress
        const savedProgress = DataHelpers.loadUserData('progress');
        if (savedProgress) {
            Object.assign(projectData.progress, savedProgress);
        }
        
        // Load asset statuses
        projectData.tasks.forEach(task => {
            task.assets.forEach(asset => {
                const savedStatus = DataHelpers.loadUserData(`asset_${asset.id}_status`);
                if (savedStatus) {
                    asset.status = savedStatus;
                }
            });
        });
        
        // Update sidebar with loaded progress
        if (sidebarManager) {
            sidebarManager.updateProgress();
        }
    }

    loadSavedContent() {
        // This is handled by individual components
        // but we can trigger it here if needed
        projectData.tasks.forEach(task => {
            task.assets.forEach(asset => {
                if (componentRenderer) {
                    componentRenderer.loadSavedContent(asset.id);
                }
            });
        });
    }

    setupAutoSave() {
        // Save progress every 30 seconds
        setInterval(() => {
            this.saveProgress();
        }, 30000);
    }

    saveProgress() {
        DataHelpers.saveUserData('progress', projectData.progress);
        
        // Save individual asset statuses
        projectData.tasks.forEach(task => {
            task.assets.forEach(asset => {
                DataHelpers.saveUserData(`asset_${asset.id}_status`, asset.status);
            });
        });
        
        // Show save indicator briefly
        if (componentRenderer) {
            componentRenderer.showSaveIndicator('auto');
        }
    }

    updateCurrentAssetStatus() {
        if (this.currentAsset) {
            ProgressTracker.markAssetInProgress(this.currentAsset);
        }
    }

    handleAssetCompletion(data) {
        // Update UI to reflect completion
        const assetCard = document.querySelector(`[data-asset-id="${data.assetId}"]`);
        if (assetCard) {
            assetCard.classList.add('completed');
        }
        
        // Show celebration or progress update
        this.showCompletionFeedback(data);
    }

    showCompletionFeedback(data) {
        const asset = DataHelpers.getAssetById(data.assetId);
        
        // Create a temporary celebration element
        const celebration = document.createElement('div');
        celebration.className = 'completion-celebration';
        celebration.innerHTML = `
            <div class="celebration-content">
                <i class="fas fa-star"></i>
                <span>Great job! "${asset.title}" completed!</span>
            </div>
        `;
        
        document.body.appendChild(celebration);
        
        setTimeout(() => celebration.remove(), 3000);
    }

    handleContentChange(data) {
        // Mark asset as in progress when content changes
        if (data.assetId && data.assetId !== this.currentAsset) {
            ProgressTracker.markAssetInProgress(data.assetId);
        }
    }

    handleGlobalShortcuts(event) {
        // Let component renderer handle most shortcuts
        // Handle app-level shortcuts here
        if (event.ctrlKey && event.shiftKey && event.key === 'S') {
            event.preventDefault();
            this.handleSubmission();
        }
    }

    handleBeforeUnload(event) {
        // Check for unsaved changes
        const hasUnsavedChanges = this.checkForUnsavedChanges();
        
        if (hasUnsavedChanges) {
            event.preventDefault();
            event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        }
        
        // Save progress before leaving
        this.saveProgress();
    }

    checkForUnsavedChanges() {
        // Check if there are any modified inputs that haven't been auto-saved
        const modifiedInputs = document.querySelectorAll('input[data-auto-save="true"]:not([data-saved="true"]), textarea[data-auto-save="true"]:not([data-saved="true"])');
        return modifiedInputs.length > 0;
    }

    handleConnectionChange(isOnline) {
        const indicator = this.getConnectionIndicator();
        
        if (isOnline) {
            indicator.className = 'connection-indicator online';
            indicator.innerHTML = '<i class="fas fa-wifi"></i> Online';
        } else {
            indicator.className = 'connection-indicator offline';
            indicator.innerHTML = '<i class="fas fa-wifi-slash"></i> Offline';
        }
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            indicator.classList.add('hidden');
        }, 3000);
    }

    getConnectionIndicator() {
        let indicator = document.querySelector('.connection-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'connection-indicator';
            document.body.appendChild(indicator);
        }
        indicator.classList.remove('hidden');
        return indicator;
    }

    showLoading(message = 'Loading...') {
        if (this.loadingIndicator) {
            this.loadingIndicator.querySelector('span').textContent = message;
            this.loadingIndicator.classList.add('active');
        }
    }

    hideLoading() {
        if (this.loadingIndicator) {
            this.loadingIndicator.classList.remove('active');
        }
    }

    showError(message) {
        if (componentRenderer) {
            componentRenderer.showNotification('error', message);
        } else {
            alert(message);
        }
    }

    // Utility methods for modal actions
    exportProgress() {
        const data = {
            progress: projectData.progress,
            userData: {
                articles: DataHelpers.loadUserData('articles'),
                threads: DataHelpers.loadUserData('assetContent'),
                preferences: DataHelpers.loadUserData('sidebarPreferences')
            },
            exportedAt: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `deep-thought-progress-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    importProgress() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    // Restore data
                    if (data.progress) Object.assign(projectData.progress, data.progress);
                    if (data.userData.articles) DataHelpers.saveUserData('articles', data.userData.articles);
                    if (data.userData.threads) DataHelpers.saveUserData('assetContent', data.userData.threads);
                    if (data.userData.preferences) DataHelpers.saveUserData('sidebarPreferences', data.userData.preferences);
                    
                    // Refresh the page to show imported data
                    window.location.reload();
                    
                } catch (error) {
                    this.showError('Invalid file format');
                }
            };
            reader.readAsText(file);
        };
        
        input.click();
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
            // Clear localStorage
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith('deepthought_')) {
                    localStorage.removeItem(key);
                }
            });
            
            // Reset project data
            projectData.progress = {
                overallCompletion: 0,
                tasksCompleted: 0,
                totalTasks: 1,
                assetsCompleted: 0,
                totalAssets: 4,
                lastUpdated: null,
                completedAssets: [],
                userInteractions: []
            };
            
            // Reset asset statuses
            projectData.tasks.forEach(task => {
                task.assets.forEach(asset => {
                    asset.status = 'not-started';
                });
            });
            
            // Refresh the page
            window.location.reload();
        }
    }

    showHelp() {
        const helpContent = `
            <div class="help-content">
                <section class="help-section">
                    <h4>Getting Started</h4>
                    <p>Navigate through the assets using the sidebar or by scrolling through the main content area.</p>
                </section>
                <section class="help-section">
                    <h4>Asset Types</h4>
                    <ul>
                        <li><strong>Video:</strong> Watch instructional content</li>
                        <li><strong>Interactive:</strong> Build threads and organize thoughts</li>
                        <li><strong>Editor:</strong> Write articles based on your learning</li>
                        <li><strong>Method:</strong> Explore methodologies and frameworks</li>
                    </ul>
                </section>
                <section class="help-section">
                    <h4>Saving Your Work</h4>
                    <p>Your progress is automatically saved. Use Ctrl+S to manually save content.</p>
                </section>
            </div>
        `;
        
        this.showModal('Help', helpContent);
    }

    showShortcuts() {
        if (componentRenderer) {
            componentRenderer.showShortcutsDialog();
        }
    }

    resetSettings() {
        if (confirm('Reset all settings to default?')) {
            localStorage.removeItem('deepthought_sidebarPreferences');
            window.location.reload();
        }
    }

    forceSubmit() {
        // Close validation modal and proceed with submission
        document.querySelector('.modal')?.remove();
        this.handleSubmission();
    }
}

// Initialize the application
let app;

document.addEventListener('DOMContentLoaded', () => {
    // Generate session ID
    if (!sessionStorage.getItem('sessionId')) {
        sessionStorage.setItem('sessionId', 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9));
    }
    
    // Initialize app
    app = new ProjectManagementApp();
    
    // Make app globally available
    window.app = app;
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && app) {
        // Page became visible, check for updates or refresh data
        app.loadUserProgress();
    } else if (app) {
        // Page became hidden, save current state
        app.saveProgress();
    }
});

// Export for potential use in other contexts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectManagementApp;
}