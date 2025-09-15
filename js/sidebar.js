// Sidebar Management - Journey Board Navigation
class SidebarManager {
    constructor() {
        this.sidebar = document.getElementById('journeySidebar');
        this.overlay = document.getElementById('sidebarOverlay');
        this.toggleBtn = document.getElementById('sidebarToggle');
        this.closeBtn = document.getElementById('sidebarClose');
        this.journeyTree = document.getElementById('journeyTree');
        this.mainWrapper = document.querySelector('.main-wrapper');
        
        this.isOpen = false;
        this.currentAsset = null;
        
        this.init();
    }

    init() {
        this.renderJourneyTree();
        this.attachEventListeners();
        this.loadUserPreferences();
        this.updateProgress();
        
        // Auto-open on desktop
        if (window.innerWidth >= 1200) {
            this.openSidebar();
        }
    }

    attachEventListeners() {
        // Toggle sidebar
        this.toggleBtn?.addEventListener('click', () => this.toggleSidebar());
        this.closeBtn?.addEventListener('click', () => this.closeSidebar());
        this.overlay?.addEventListener('click', () => this.closeSidebar());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeSidebar();
            }
        });

        // Window resize handler
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 1200 && !this.isOpen) {
                this.openSidebar();
            } else if (window.innerWidth < 1200 && this.isOpen) {
                this.closeSidebar();
            }
        });

        // Listen for asset changes
        document.addEventListener('assetChanged', (e) => {
            this.highlightCurrentAsset(e.detail.assetId);
        });
    }

    renderJourneyTree() {
        if (!this.journeyTree) return;

        const treeHTML = `
            ${projectData.tasks.map(task => this.renderTask(task)).join('')}
            ${this.renderProgressSection()}
        `;
        
        this.journeyTree.innerHTML = treeHTML;
        
        // Attach event listeners to tree items
        this.attachTreeEventListeners();
    }

    renderTask(task) {
        const completedAssets = task.assets.filter(asset => asset.status === 'completed').length;
        const totalAssets = task.assets.length;
        const progress = totalAssets > 0 ? Math.round((completedAssets / totalAssets) * 100) : 0;
        
        return `
            <div class="journey-project" data-task-id="${task.id}">
                <div class="project-header ${task.expanded ? 'active' : ''}" 
                     data-task-id="${task.id}"
                     role="button" 
                     aria-expanded="${task.expanded}"
                     tabindex="0">
                    <div class="project-icon">
                        <i class="${task.icon || 'fas fa-folder'}"></i>
                    </div>
                    <span class="project-name">${task.name}</span>
                    <span class="asset-count-badge">${completedAssets}/${totalAssets}</span>
                    <i class="fas fa-chevron-right project-arrow ${task.expanded ? 'expanded' : ''}"></i>
                </div>
                
                <div class="tasks-list ${task.expanded ? 'expanded' : ''}" 
                     role="region" 
                     aria-labelledby="task-${task.id}">
                    ${task.assets.map(asset => this.renderAsset(asset, task.id)).join('')}
                </div>
            </div>
        `;
    }

    renderAsset(asset, taskId) {
        const statusClass = this.getStatusClass(asset.status);
        const typeIcon = this.getAssetTypeIcon(asset.type);
        
        return `
            <div class="asset-item ${asset.id === this.currentAsset ? 'active' : ''} ${statusClass}" 
                 data-asset-id="${asset.id}"
                 data-task-id="${taskId}"
                 role="button"
                 tabindex="0"
                 title="${asset.title}">
                <div class="asset-type-icon ${asset.type}">
                    <i class="${typeIcon}"></i>
                </div>
                <span class="asset-name">${asset.title}</span>
                <div class="status-badge ${asset.status}">
                    ${this.getStatusIcon(asset.status)}
                </div>
            </div>
        `;
    }

    renderProgressSection() {
        const progress = projectData.progress.overallCompletion || 0;
        const completed = projectData.progress.assetsCompleted || 0;
        const total = projectData.progress.totalAssets || 0;
        
        return `
            <div class="completion-status">
                <div class="completion-title">
                    <i class="fas fa-chart-line"></i>
                    Overall Progress
                </div>
                <div class="completion-bar">
                    <div class="completion-progress" style="width: ${progress}%"></div>
                </div>
                <div class="completion-text">
                    ${completed} of ${total} assets completed (${progress}%)
                </div>
            </div>
        `;
    }

    attachTreeEventListeners() {
        // Task headers (expandable)
        this.journeyTree.querySelectorAll('.project-header').forEach(header => {
            header.addEventListener('click', (e) => this.toggleTask(e));
            header.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.toggleTask(e);
                }
            });
        });

        // Asset items (navigable)
        this.journeyTree.querySelectorAll('.asset-item').forEach(item => {
            item.addEventListener('click', (e) => this.selectAsset(e));
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectAsset(e);
                }
            });
        });
    }

    toggleTask(event) {
        const taskId = parseInt(event.currentTarget.dataset.taskId);
        const task = DataHelpers.getTaskById(taskId);
        
        if (!task) return;

        // Toggle expanded state
        task.expanded = !task.expanded;
        
        // Update UI
        const projectHeader = event.currentTarget;
        const tasksList = projectHeader.nextElementSibling;
        const arrow = projectHeader.querySelector('.project-arrow');
        
        if (task.expanded) {
            projectHeader.classList.add('active');
            projectHeader.setAttribute('aria-expanded', 'true');
            tasksList.classList.add('expanded');
            arrow.classList.add('expanded');
        } else {
            projectHeader.classList.remove('active');
            projectHeader.setAttribute('aria-expanded', 'false');
            tasksList.classList.remove('expanded');
            arrow.classList.remove('expanded');
        }

        // Save preference
        this.saveUserPreferences();
        
        // Track interaction
        DataHelpers.trackInteraction('task_toggled', { taskId, expanded: task.expanded });
    }

    selectAsset(event) {
        const assetId = parseInt(event.currentTarget.dataset.assetId);
        const taskId = parseInt(event.currentTarget.dataset.taskId);
        
        // Update current asset
        this.currentAsset = assetId;
        
        // Update visual selection
        this.highlightCurrentAsset(assetId);
        
        // Navigate to asset
        this.navigateToAsset(assetId);
        
        // Close sidebar on mobile
        if (window.innerWidth < 1200) {
            this.closeSidebar();
        }
        
        // Track interaction
        DataHelpers.trackInteraction('asset_selected', { assetId, taskId });
        
        // Dispatch event for other components
        document.dispatchEvent(new CustomEvent('assetSelected', {
            detail: { assetId, taskId }
        }));
    }

    highlightCurrentAsset(assetId) {
        // Remove previous highlights
        this.journeyTree.querySelectorAll('.asset-item.active').forEach(item => {
            item.classList.remove('active');
        });
        
        // Highlight current asset
        const currentItem = this.journeyTree.querySelector(`[data-asset-id="${assetId}"]`);
        if (currentItem) {
            currentItem.classList.add('active');
            
            // Ensure parent task is expanded
            const taskContainer = currentItem.closest('.journey-project');
            if (taskContainer) {
                const taskHeader = taskContainer.querySelector('.project-header');
                const tasksList = taskContainer.querySelector('.tasks-list');
                const arrow = taskHeader.querySelector('.project-arrow');
                
                taskHeader.classList.add('active');
                tasksList.classList.add('expanded');
                arrow.classList.add('expanded');
            }
        }
        
        this.currentAsset = assetId;
    }

    navigateToAsset(assetId) {
        const assetCard = document.querySelector(`[data-asset-id="${assetId}"]`);
        if (assetCard) {
            assetCard.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            
            // Add focus indicator
            assetCard.classList.add('active');
            setTimeout(() => assetCard.classList.remove('active'), 2000);
        }
    }

    toggleSidebar() {
        this.isOpen ? this.closeSidebar() : this.openSidebar();
    }

    openSidebar() {
        this.isOpen = true;
        this.sidebar?.classList.add('open');
        this.overlay?.classList.add('active');
        
        if (window.innerWidth >= 1200) {
            this.mainWrapper?.classList.add('sidebar-open');
        }
        
        // Focus management
        this.sidebar?.setAttribute('aria-hidden', 'false');
        
        // Save preference
        this.saveUserPreferences();
        
        DataHelpers.trackInteraction('sidebar_opened');
    }

    closeSidebar() {
        this.isOpen = false;
        this.sidebar?.classList.remove('open');
        this.overlay?.classList.remove('active');
        this.mainWrapper?.classList.remove('sidebar-open');
        
        // Focus management
        this.sidebar?.setAttribute('aria-hidden', 'true');
        
        // Save preference
        this.saveUserPreferences();
        
        DataHelpers.trackInteraction('sidebar_closed');
    }

    updateProgress() {
        DataHelpers.updateProgress();
        
        // Update progress section if exists
        const progressBar = this.journeyTree?.querySelector('.completion-progress');
        const progressText = this.journeyTree?.querySelector('.completion-text');
        
        if (progressBar && progressText) {
            const progress = projectData.progress.overallCompletion;
            const completed = projectData.progress.assetsCompleted;
            const total = projectData.progress.totalAssets;
            
            progressBar.style.width = `${progress}%`;
            progressText.textContent = `${completed} of ${total} assets completed (${progress}%)`;
        }
        
        // Update asset badges
        this.updateAssetBadges();
    }

    updateAssetBadges() {
        projectData.tasks.forEach(task => {
            const badge = this.journeyTree?.querySelector(`[data-task-id="${task.id}"] .asset-count-badge`);
            if (badge) {
                const completed = task.assets.filter(a => a.status === 'completed').length;
                const total = task.assets.length;
                badge.textContent = `${completed}/${total}`;
            }
        });
    }

    getAssetTypeIcon(type) {
        const iconMap = {
            'video': 'fas fa-play-circle',
            'interactive': 'fas fa-project-diagram',
            'editor': 'fas fa-edit',
            'method': 'fas fa-lightbulb',
            'audio': 'fas fa-volume-up',
            'document': 'fas fa-file-alt',
            'quiz': 'fas fa-question-circle'
        };
        return iconMap[type] || 'fas fa-file';
    }

    getStatusClass(status) {
        return status || 'not-started';
    }

    getStatusIcon(status) {
        const iconMap = {
            'completed': '<i class="fas fa-check-circle"></i>',
            'in-progress': '<i class="fas fa-clock"></i>',
            'not-started': '<i class="far fa-circle"></i>'
        };
        return iconMap[status] || iconMap['not-started'];
    }

    saveUserPreferences() {
        const preferences = {
            sidebarExpanded: this.isOpen,
            expandedTasks: projectData.tasks.filter(t => t.expanded).map(t => t.id),
            currentAsset: this.currentAsset
        };
        
        DataHelpers.saveUserData('sidebarPreferences', preferences);
    }

    loadUserPreferences() {
        const preferences = DataHelpers.loadUserData('sidebarPreferences');
        
        if (preferences) {
            // Restore expanded tasks
            if (preferences.expandedTasks) {
                projectData.tasks.forEach(task => {
                    task.expanded = preferences.expandedTasks.includes(task.id);
                });
            }
            
            // Restore current asset
            if (preferences.currentAsset) {
                this.currentAsset = preferences.currentAsset;
            }
            
            // Restore sidebar state (but don't open on mobile)
            if (preferences.sidebarExpanded && window.innerWidth >= 1200) {
                setTimeout(() => this.openSidebar(), 100);
            }
        }
    }

    // Public methods for external components
    updateAssetStatus(assetId, status) {
        DataHelpers.updateAssetStatus(assetId, status);
        
        // Update visual status
        const assetItem = this.journeyTree?.querySelector(`[data-asset-id="${assetId}"]`);
        if (assetItem) {
            // Remove old status classes
            assetItem.classList.remove('completed', 'in-progress', 'not-started');
            
            // Add new status class
            assetItem.classList.add(status);
            
            // Update status badge
            const badge = assetItem.querySelector('.status-badge');
            if (badge) {
                badge.className = `status-badge ${status}`;
                badge.innerHTML = this.getStatusIcon(status);
            }
        }
        
        // Update overall progress
        this.updateProgress();
        
        // Re-render if needed
        if (status === 'completed') {
            this.showCompletionNotification(assetId);
        }
    }

    showCompletionNotification(assetId) {
        const asset = DataHelpers.getAssetById(assetId);
        if (!asset) return;
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'notification success show';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-check-circle"></i>
                <div>
                    <strong>Asset Completed!</strong>
                    <p>${asset.title} has been marked as completed.</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Search functionality
    searchAssets(query) {
        if (!query.trim()) {
            this.clearSearch();
            return;
        }
        
        const searchResults = [];
        
        projectData.tasks.forEach(task => {
            task.assets.forEach(asset => {
                if (asset.title.toLowerCase().includes(query.toLowerCase()) ||
                    asset.description.brief.toLowerCase().includes(query.toLowerCase())) {
                    searchResults.push({ asset, task });
                }
            });
        });
        
        this.displaySearchResults(searchResults, query);
    }

    displaySearchResults(results, query) {
        if (results.length === 0) {
            this.journeyTree.innerHTML = `
                <div class="search-no-results">
                    <i class="fas fa-search"></i>
                    <p>No assets found for "${query}"</p>
                    <button onclick="sidebarManager.clearSearch()" class="clear-search-btn">
                        Clear Search
                    </button>
                </div>
            `;
            return;
        }
        
        const resultsHTML = `
            <div class="search-results">
                <div class="search-header">
                    <h3>Search Results (${results.length})</h3>
                    <button onclick="sidebarManager.clearSearch()" class="clear-search-btn">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                ${results.map(({ asset, task }) => `
                    <div class="search-result-item" 
                         data-asset-id="${asset.id}"
                         onclick="sidebarManager.selectAsset(event)">
                        <div class="asset-type-icon ${asset.type}">
                            <i class="${this.getAssetTypeIcon(asset.type)}"></i>
                        </div>
                        <div class="search-result-content">
                            <div class="search-result-title">${asset.title}</div>
                            <div class="search-result-task">in ${task.name}</div>
                            <div class="search-result-description">
                                ${asset.description.brief}
                            </div>
                        </div>
                        <div class="status-badge ${asset.status}">
                            ${this.getStatusIcon(asset.status)}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        this.journeyTree.innerHTML = resultsHTML;
    }

    clearSearch() {
        this.renderJourneyTree();
    }

    // Keyboard navigation
    handleKeyboardNavigation(event) {
        const focusableElements = this.journeyTree.querySelectorAll(
            '.project-header, .asset-item'
        );
        
        const currentIndex = Array.from(focusableElements).indexOf(document.activeElement);
        
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                const nextIndex = Math.min(currentIndex + 1, focusableElements.length - 1);
                focusableElements[nextIndex]?.focus();
                break;
                
            case 'ArrowUp':
                event.preventDefault();
                const prevIndex = Math.max(currentIndex - 1, 0);
                focusableElements[prevIndex]?.focus();
                break;
                
            case 'Home':
                event.preventDefault();
                focusableElements[0]?.focus();
                break;
                
            case 'End':
                event.preventDefault();
                focusableElements[focusableElements.length - 1]?.focus();
                break;
        }
    }
}

// Initialize sidebar manager
let sidebarManager;

document.addEventListener('DOMContentLoaded', () => {
    sidebarManager = new SidebarManager();
    
    // Add search functionality if search input exists
    const searchInput = document.getElementById('sidebarSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            sidebarManager.searchAssets(e.target.value);
        });
    }
    
    // Add keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (sidebarManager.isOpen && 
            (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End')) {
            sidebarManager.handleKeyboardNavigation(e);
        }
    });
});

// Export for global access
if (typeof window !== 'undefined') {
    window.sidebarManager = sidebarManager;
}

// Progress tracking utility
class ProgressTracker {
    static updateAssetProgress(assetId, progress) {
        const asset = DataHelpers.getAssetById(assetId);
        if (!asset) return;
        
        // Determine status based on progress
        let status = 'not-started';
        if (progress > 0 && progress < 100) {
            status = 'in-progress';
        } else if (progress >= 100) {
            status = 'completed';
        }
        
        // Update asset status
        if (asset.status !== status) {
            asset.status = status;
            sidebarManager?.updateAssetStatus(assetId, status);
        }
        
        // Save progress
        DataHelpers.saveUserData(`asset_${assetId}_progress`, {
            progress,
            status,
            lastUpdated: new Date().toISOString()
        });
    }
    
    static getAssetProgress(assetId) {
        return DataHelpers.loadUserData(`asset_${assetId}_progress`) || {
            progress: 0,
            status: 'not-started',
            lastUpdated: null
        };
    }
    
    static markAssetCompleted(assetId) {
        this.updateAssetProgress(assetId, 100);
        
        // Track completion
        DataHelpers.trackInteraction('asset_completed', { 
            assetId, 
            completedAt: new Date().toISOString() 
        });
    }
    
    static markAssetInProgress(assetId) {
        this.updateAssetProgress(assetId, 50);
        
        // Track start
        DataHelpers.trackInteraction('asset_started', { 
            assetId, 
            startedAt: new Date().toISOString() 
        });
    }
}

// Export progress tracker
if (typeof window !== 'undefined') {
    window.ProgressTracker = ProgressTracker;
}