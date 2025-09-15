// Project Data Structure - All content comes from this JSON
const projectData = {
    // Project Information
    project: {
        id: 1,
        name: "Technical Project Management",
        description: {
            main: "Explore the world of management",
            detail: "As a project manager, you play an important role in leading a project through initiation, planning, execution, monitoring, controlling and completion. How do you want to manage each and every step of your life?"
        },
        step: 1,
        brandName: "DEEP THOUGHT",
        icon: "fas fa-brain"
    },

    // Navigation and UI Configuration
    navigation: {
        header: {
            icons: [
                { icon: "fas fa-home", tooltip: "Home", action: "goHome" },
                { icon: "fas fa-times", tooltip: "Close", action: "closePage" },
                { icon: "fas fa-user", tooltip: "Profile", action: "showProfile" },
                { icon: "fas fa-user-circle", tooltip: "Settings", action: "showSettings" },
                { icon: "fas fa-ellipsis-h", tooltip: "More", action: "showMore" }
            ],
            submitButton: {
                text: "Submit task",
                action: "submitTask"
            }
        }
    },

    // Tasks and Assets Structure
    tasks: [
        {
            id: 1,
            name: "Explore the world of management",
            description: "Foundation concepts and methodologies",
            clickable: true,
            expanded: true,
            assets: [
                {
                    id: 1,
                    title: "Technical Project Management",
                    type: "video",
                    typeIcon: "fas fa-play-circle",
                    description: {
                        brief: "Story of Alignment Scope of Agility Specific Accountable Staggering Approach",
                        detailed: "This comprehensive video explores the fundamental principles of technological project management, focusing on alignment strategies, scope management, and agile methodologies. Learn how to implement accountable and staggering approaches in your project lifecycle, understand stakeholder management, and master the art of delivering complex technical projects on time and within budget."
                    },
                    content: {
                        videoUrl: "https://www.youthttps://www.youtube.com/watch?v=Zuv87TkKPB8ube.com/embed/dQw4w9WgXcQ",
                        thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
                        duration: "15:30",
                        autoplay: false
                    },
                    expandable: true,
                    status: "not-started"
                },
                
                {
                    id: 2,
                    title: "Threadbuild",
                    type: "interactive",
                    typeIcon: "fas fa-project-diagram",
                    description: {
                        brief: "Watch the video and threadbuild, and jot out key threads while watching the video",
                        detailed: "An interactive learning tool that helps you organize and structure your thoughts while consuming educational content. Build thread hierarchies, create sub-interpretations, categorize your learning, and maintain a comprehensive summary of your understanding. This tool enhances active learning and knowledge retention."
                    },
                    content: {
                        threads: [
                            {
                                id: 1,
                                name: "Thread A",
                                subThreads: [
                                    { 
                                        id: 1, 
                                        text: "Sub-thread 1", 
                                        interpretation: "Sub Interpretation 1" 
                                    }
                                ],
                                summary: "",
                                expanded: true
                            }
                        ],
                        controls: [
                            { type: "location", icon: "fas fa-map-marker-alt", tooltip: "Add Location" },
                            { type: "document", icon: "fas fa-file-alt", tooltip: "Attach Document" },
                            { type: "link", icon: "fas fa-link", tooltip: "Add Link" },
                            { type: "download", icon: "fas fa-download", tooltip: "Download Thread" }
                        ],
                        dropdowns: [
                            { 
                                name: "Select Coding", 
                                options: ["Descriptive", "Analytical", "Theoretical", "Practical", "Conceptual"] 
                            },
                            { 
                                name: "Select Process", 
                                options: ["Sequential", "Iterative", "Agile", "Waterfall", "Hybrid"] 
                            }
                        ]
                    },
                    expandable: true,
                    status: "not-started"
                },
                
                {
                    id: 3,
                    title: "Structure your Pointers",
                    type: "editor",
                    typeIcon: "fas fa-edit",
                    description: {
                        brief: "Write a 300 - 400 word article from your thread. Publish your understanding and showcase your understanding to the entire world",
                        detailed: "Transform your structured learning threads into a comprehensive, well-written article. Use our advanced text editor to format your content professionally, incorporate your insights, and create publishable content that demonstrates your mastery of project management concepts. Share your knowledge with the global learning community."
                    },
                    content: {
                        wordLimit: { min: 300, max: 400 },
                        toolbar: [
                            { name: "File", icon: "fas fa-file", actions: ["New", "Open", "Save", "Export"] },
                            { name: "Edit", icon: "fas fa-edit", actions: ["Cut", "Copy", "Paste", "Undo"] },
                            { name: "View", icon: "fas fa-eye", actions: ["Preview", "Zoom In", "Zoom Out"] },
                            { name: "Insert", icon: "fas fa-plus", actions: ["Image", "Table", "Link", "Symbol"] },
                            { name: "Format", icon: "fas fa-text-width", actions: ["Bold", "Italic", "Align", "List"] },
                            { name: "Tools", icon: "fas fa-tools", actions: ["Spell Check", "Word Count", "Find"] },
                            { name: "Table", icon: "fas fa-table", actions: ["Insert", "Delete", "Format"] },
                            { name: "Help", icon: "fas fa-question-circle", actions: ["Tutorial", "Shortcuts", "Support"] }
                        ],
                        fields: {
                            title: { 
                                placeholder: "Enter your article title", 
                                required: true,
                                maxLength: 100
                            },
                            content: { 
                                placeholder: "Write your 300-400 word article here...",
                                required: true,
                                minWords: 300,
                                maxWords: 400
                            }
                        },
                        features: {
                            autoSave: true,
                            spellCheck: true,
                            wordCount: true,
                            preview: true
                        }
                    },
                    expandable: true,
                    status: "not-started"
                },
                
                {
                    id: 4,
                    title: "4SA Method",
                    type: "method",
                    typeIcon: "fas fa-lightbulb",
                    description: {
                        brief: "To Explore more read more",
                        detailed: "The 4SA Method (Situation, Solution, Strategy, Action) is a systematic approach to problem-solving and idea implementation in project management. Learn how to analyze situations effectively, develop comprehensive solutions, create strategic roadmaps, and execute action plans that deliver measurable results."
                    },
                    content: {
                        method: {
                            name: "4SA Method",
                            tagline: "How to bring an idea into progress?",
                            icon: "fas fa-rocket",
                            sections: [
                                {
                                    id: 1,
                                    title: "Introduction",
                                    icon: "fas fa-info-circle",
                                    content: "The 4SA Method provides a structured framework for transforming ideas into actionable project outcomes. This methodology has been proven effective across various industries and project types.",
                                    expanded: true,
                                    examples: []
                                },
                                {
                                    id: 2,
                                    title: "Situation Analysis",
                                    icon: "fas fa-search",
                                    content: "How are you going to develop your strategy? Which method are you going to use to develop a strategy? What if the project is lengthy? Understanding the current state and constraints is crucial for project success.",
                                    expanded: false,
                                    examples: [
                                        {
                                            id: 1,
                                            title: "Example 1: Complex Software Project",
                                            description: "You have a concept for a new software solution. How will you analyze the market situation, technical constraints, and resource availability to put it into progress?"
                                        },
                                        {
                                            id: 2,
                                            title: "Example 2: Organizational Change",
                                            description: "When implementing organizational changes, how do you assess the current culture, resistance factors, and readiness for transformation?"
                                        }
                                    ]
                                },
                                {
                                    id: 3,
                                    title: "Solution Design",
                                    icon: "fas fa-cogs",
                                    content: "Developing comprehensive solutions that address identified problems while considering constraints, resources, and stakeholder needs.",
                                    expanded: false,
                                    examples: [
                                        {
                                            id: 3,
                                            title: "Solution Framework",
                                            description: "Creating scalable, sustainable solutions that can adapt to changing requirements and deliver long-term value."
                                        }
                                    ]
                                },
                                {
                                    id: 4,
                                    title: "Strategy Implementation",
                                    icon: "fas fa-chess",
                                    content: "Converting solutions into actionable strategies with clear timelines, milestones, and success metrics.",
                                    expanded: false,
                                    examples: []
                                },
                                {
                                    id: 5,
                                    title: "Action Execution",
                                    icon: "fas fa-play",
                                    content: "Implementing the strategy through coordinated actions, monitoring progress, and adapting to feedback and changing conditions.",
                                    expanded: false,
                                    examples: []
                                }
                            ]
                        }
                    },
                    expandable: true,
                    status: "not-started"
                }
            ]
        }
    ],

    // Audio Files Configuration (Google Drive integration)
    audioFiles: [
        {
            id: 1,
            name: "Project Planning Fundamentals",
            driveId: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
            duration: "12:45",
            description: "Essential concepts in project planning and initiation"
        },
        {
            id: 2,
            name: "Team Management Strategies",
            driveId: "1mGVis0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms", 
            duration: "18:30",
            description: "Effective team leadership and communication techniques"
        },
        {
            id: 3,
            name: "Risk Assessment and Mitigation",
            driveId: "1cHiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
            duration: "15:20",
            description: "Identifying and managing project risks"
        }
    ],

    // Application Configuration
    config: {
        layout: {
            sidebarWidth: "300px",
            cardsPerRow: 2,
            cardMinWidth: "500px",
            headerHeight: "70px"
        },
        features: {
            expandableDescriptions: true,
            interactiveElements: true,
            responsiveDesign: true,
            autoSave: true,
            progressTracking: true,
            keyboardShortcuts: true
        },
        ui: {
            animations: {
                cardHover: true,
                sectionExpand: true,
                loadingSpinner: true
            },
            theme: {
                primaryColor: "#4f46e5",
                secondaryColor: "#7c3aed",
                accentColor: "#0ea5e9"
            }
        },
        integrations: {
            googleDrive: {
                enabled: true,
                apiKey: "your-google-drive-api-key"
            },
            youtube: {
                enabled: true,
                apiKey: "your-youtube-api-key"
            }
        }
    },

    // Progress Tracking
    progress: {
        overallCompletion: 0,
        tasksCompleted: 0,
        totalTasks: 1,
        assetsCompleted: 0,
        totalAssets: 4,
        lastUpdated: null,
        completedAssets: [],
        userInteractions: []
    },

    // User Data Storage Structure
    userData: {
        threads: {},
        articles: {},
        completionStatus: {},
        preferences: {
            sidebarExpanded: true,
            autoPlay: false,
            notifications: true
        }
    },

    // Validation Rules
    validation: {
        article: {
            minWords: 300,
            maxWords: 400,
            requiredFields: ["title", "content"]
        },
        thread: {
            maxSubThreads: 10,
            maxSummaryLength: 500
        }
    },

    // Error Messages and Notifications
    messages: {
        success: {
            articleSaved: "Article saved successfully!",
            threadAdded: "New thread added successfully!",
            taskCompleted: "Task completed! Great job!",
            progressSaved: "Progress saved automatically."
        },
        error: {
            articleTooShort: "Article must be at least 300 words.",
            articleTooLong: "Article must not exceed 400 words.",
            titleRequired: "Please enter a title for your article.",
            saveFailed: "Failed to save. Please try again.",
            loadFailed: "Failed to load content. Please refresh the page."
        },
        info: {
            autoSave: "Changes saved automatically",
            wordCount: "Current word count: {count}",
            progressUpdate: "Progress: {completed}/{total} assets completed"
        }
    },

    // Keyboard Shortcuts
    shortcuts: {
        "ctrl+s": "saveContent",
        "ctrl+z": "undo",
        "ctrl+y": "redo",
        "esc": "closeSidebar",
        "ctrl+/": "showShortcuts",
        "ctrl+shift+t": "addNewThread"
    },

    // Analytics and Tracking (for future backend integration)
    analytics: {
        events: [
            "asset_viewed",
            "video_played",
            "thread_created", 
            "article_written",
            "task_completed",
            "sidebar_toggled"
        ],
        userActions: []
    }
};

// Helper functions for data manipulation
const DataHelpers = {
    // Get asset by ID
    getAssetById(assetId) {
        for (const task of projectData.tasks) {
            const asset = task.assets.find(a => a.id === assetId);
            if (asset) return asset;
        }
        return null;
    },

    // Get task by ID
    getTaskById(taskId) {
        return projectData.tasks.find(t => t.id === taskId);
    },

    // Update asset status
    updateAssetStatus(assetId, status) {
        const asset = this.getAssetById(assetId);
        if (asset) {
            asset.status = status;
            this.updateProgress();
        }
    },

    // Calculate progress
    updateProgress() {
        const totalAssets = projectData.tasks.reduce((sum, task) => sum + task.assets.length, 0);
        const completedAssets = projectData.tasks.reduce((sum, task) => 
            sum + task.assets.filter(a => a.status === 'completed').length, 0);
        
        projectData.progress.totalAssets = totalAssets;
        projectData.progress.assetsCompleted = completedAssets;
        projectData.progress.overallCompletion = Math.round((completedAssets / totalAssets) * 100);
        projectData.progress.lastUpdated = new Date().toISOString();
    },

    // Save user data
    saveUserData(key, data) {
        projectData.userData[key] = data;
        // In a real app, this would sync with backend
        localStorage.setItem(`deepthought_${key}`, JSON.stringify(data));
    },

    // Load user data
    loadUserData(key) {
        try {
            const saved = localStorage.getItem(`deepthought_${key}`);
            return saved ? JSON.parse(saved) : null;
        } catch (error) {
            console.error('Error loading user data:', error);
            return null;
        }
    },

    // Generate Google Drive audio URL
    getGoogleDriveAudioUrl(driveId) {
        return `https://drive.google.com/file/d/${driveId}/preview`;
    },

    // Validate article content
    validateArticle(title, content) {
        const errors = [];
        const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;
        
        if (!title.trim()) {
            errors.push(projectData.messages.error.titleRequired);
        }
        
        if (wordCount < projectData.validation.article.minWords) {
            errors.push(projectData.messages.error.articleTooShort);
        }
        
        if (wordCount > projectData.validation.article.maxWords) {
            errors.push(projectData.messages.error.articleTooLong);
        }
        
        return {
            isValid: errors.length === 0,
            errors: errors,
            wordCount: wordCount
        };
    },

    // Track user interaction
    trackInteraction(eventType, data) {
        const interaction = {
            event: eventType,
            data: data,
            timestamp: new Date().toISOString(),
            sessionId: sessionStorage.getItem('sessionId') || 'anonymous'
        };
        
        projectData.progress.userInteractions.push(interaction);
        projectData.analytics.userActions.push(interaction);
    }
};

// Export for use in other files
if (typeof window !== 'undefined') {
    window.projectData = projectData;
    window.DataHelpers = DataHelpers;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { projectData, DataHelpers };
}