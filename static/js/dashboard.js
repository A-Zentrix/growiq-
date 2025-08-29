// Enhanced Dashboard JavaScript
class DashboardManager {
    constructor() {
        this.isSidebarOpen = true;
        this.notifications = [];
        this.recentActivity = [];
        this.recentPosts = [];
        this.networkSuggestions = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadInitialData();
        this.setupRealTimeUpdates();
    }

    bindEvents() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', this.handleSearch.bind(this));
        }

        // Form submissions
        const postForm = document.getElementById('postForm');
        if (postForm) {
            postForm.addEventListener('submit', this.handlePostSubmit.bind(this));
        }

        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', this.handleProfileSubmit.bind(this));
        }

        // Click outside to close dropdowns
        document.addEventListener('click', this.handleClickOutside.bind(this));
    }

    // Sidebar Management
    toggleSidebar() {
        this.isSidebarOpen = !this.isSidebarOpen;
        const sidebar = document.querySelector('.dashboard-sidebar');
        const main = document.querySelector('.dashboard-main');
        
        if (this.isSidebarOpen) {
            sidebar.classList.add('show');
            main.style.marginLeft = '320px';
        } else {
            sidebar.classList.remove('show');
            main.style.marginLeft = '0';
        }
    }

    // Search Functionality
    handleSearch(event) {
        const query = event.target.value.toLowerCase();
        if (query.length < 2) return;

        // Search through posts, connections, and jobs
        this.performSearch(query);
    }

    async performSearch(query) {
        try {
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
            const results = await response.json();
            this.displaySearchResults(results);
        } catch (error) {
            console.error('Search failed:', error);
            this.showNotification('Search failed. Please try again.', 'error');
        }
    }

    displaySearchResults(results) {
        // Create and show search results modal
        const modal = this.createSearchResultsModal(results);
        document.body.appendChild(modal);
        modal.classList.add('show');
    }

    // Post Management
    createPost() {
        const modal = document.getElementById('createPostModal');
        modal.classList.add('show');
        document.getElementById('postContent').focus();
    }

    async handlePostSubmit(event) {
        event.preventDefault();
        const content = document.getElementById('postContent').value.trim();
        
        if (!content) {
            this.showNotification('Please enter some content for your post.', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content })
            });

            if (response.ok) {
                this.showNotification('Post created successfully!', 'success');
                this.closeModal('createPostModal');
                document.getElementById('postContent').value = '';
                this.loadRecentPosts(); // Refresh posts
            } else {
                throw new Error('Failed to create post');
            }
        } catch (error) {
            console.error('Post creation failed:', error);
            this.showNotification('Failed to create post. Please try again.', 'error');
        }
    }

    addImage() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.uploadImage(file);
            }
        };
        input.click();
    }

    async uploadImage(file) {
        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch('/api/upload-image', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification('Image uploaded successfully!', 'success');
                // Add image to post content
                const postContent = document.getElementById('postContent');
                postContent.value += `\n[Image: ${result.url}]`;
            } else {
                throw new Error('Image upload failed');
            }
        } catch (error) {
            console.error('Image upload failed:', error);
            this.showNotification('Failed to upload image. Please try again.', 'error');
        }
    }

    addLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    this.reverseGeocode(latitude, longitude);
                },
                (error) => {
                    this.showNotification('Unable to get location. Please enter manually.', 'warning');
                }
            );
        } else {
            this.showNotification('Geolocation not supported. Please enter location manually.', 'warning');
        }
    }

    async reverseGeocode(lat, lng) {
        try {
            const response = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
            const result = await response.json();
            const postContent = document.getElementById('postContent');
            postContent.value += `\n📍 ${result.address}`;
        } catch (error) {
            console.error('Geocoding failed:', error);
        }
    }

    // Profile Management
    editProfile() {
        const modal = document.getElementById('profileModal');
        modal.classList.add('show');
    }

    async handleProfileSubmit(event) {
        event.preventDefault();
        const formData = {
            full_name: document.getElementById('editFullName').value,
            title: document.getElementById('editTitle').value,
            bio: document.getElementById('editBio').value
        };

        try {
            const response = await fetch('/api/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                this.showNotification('Profile updated successfully!', 'success');
                this.closeModal('profileModal');
                this.updateProfileDisplay(formData);
            } else {
                throw new Error('Failed to update profile');
            }
        } catch (error) {
            console.error('Profile update failed:', error);
            this.showNotification('Failed to update profile. Please try again.', 'error');
        }
    }

    updateProfileDisplay(profileData) {
        // Update profile display in sidebar
        const profileName = document.getElementById('profileName');
        const profileTitle = document.getElementById('profileTitle');
        const profileBio = document.getElementById('profileBio');

        if (profileName) profileName.textContent = profileData.full_name;
        if (profileTitle) profileTitle.textContent = profileData.title;
        if (profileBio) profileBio.textContent = profileData.bio;
    }

    editProfileImage() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.uploadProfileImage(file);
            }
        };
        input.click();
    }

    async uploadProfileImage(file) {
        const formData = new FormData();
        formData.append('profile_image', file);

        try {
            const response = await fetch('/api/profile/image', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification('Profile image updated successfully!', 'success');
                
                // Update all profile images on the page
                const profileImages = document.querySelectorAll('img[alt*="profile"], img[alt*="Profile"]');
                profileImages.forEach(img => {
                    img.src = result.url;
                });
            } else {
                throw new Error('Profile image upload failed');
            }
        } catch (error) {
            console.error('Profile image upload failed:', error);
            this.showNotification('Failed to update profile image. Please try again.', 'error');
        }
    }

    // Quick Actions
    addConnection() {
        this.showNotification('Opening connection suggestions...', 'info');
        // Navigate to connections page or open connection modal
        window.location.href = '/connections';
    }

    findJobs() {
        this.showNotification('Opening job search...', 'info');
        window.location.href = '/jobs';
    }

    openResumeTester() {
        this.showNotification('Opening Resume Tester...', 'info');
        window.location.href = '/resume-tester';
    }

    openMockInterview() {
        this.showNotification('Opening Mock Interview...', 'info');
        window.location.href = '/mock-interview';
    }

    openSettings() {
        this.showNotification('Opening settings...', 'info');
        window.location.href = '/settings';
    }

    // Activity Management
    async loadRecentActivity() {
        try {
            const response = await fetch('/api/activity/recent');
            const activities = await response.json();
            this.displayRecentActivity(activities);
        } catch (error) {
            console.error('Failed to load recent activity:', error);
            this.displayRecentActivity(this.getDefaultActivities());
        }
    }

    displayRecentActivity(activities) {
        const activityList = document.getElementById('activityList');
        if (!activityList) return;

        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <i class="fas ${this.getActivityIcon(activity.type)}"></i>
                <div class="activity-content">
                    <p>${activity.message}</p>
                    <span class="activity-time">${this.formatTime(activity.timestamp)}</span>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(type) {
        const icons = {
            'connection': 'fa-user-plus',
            'like': 'fa-thumbs-up',
            'comment': 'fa-comment',
            'post': 'fa-file-alt',
            'job': 'fa-briefcase',
            'message': 'fa-envelope'
        };
        return icons[type] || 'fa-info-circle';
    }

    getDefaultActivities() {
        return [
            {
                type: 'connection',
                message: 'New connection request from <strong>John Doe</strong>',
                timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
            },
            {
                type: 'like',
                message: 'Someone liked your post about career growth',
                timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
            },
            {
                type: 'comment',
                message: 'New comment on your post from <strong>Jane Smith</strong>',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
            }
        ];
    }

    // Posts Management
    async loadRecentPosts() {
        try {
            const response = await fetch('/api/posts/recent');
            const posts = await response.json();
            this.displayRecentPosts(posts);
        } catch (error) {
            console.error('Failed to load recent posts:', error);
            this.displayRecentPosts(this.getDefaultPosts());
        }
    }

    displayRecentPosts(posts) {
        const postsGrid = document.getElementById('recentPosts');
        if (!postsGrid) return;

        postsGrid.innerHTML = posts.map(post => `
            <div class="post-card">
                <div class="post-header">
                    <img src="${post.author.profile_image || '/static/images/default-avatar.svg'}" alt="${post.author.name}">
                    <div class="post-author">
                        <h4>${post.author.name}</h4>
                        <span>${this.formatTime(post.created_at)}</span>
                    </div>
                </div>
                <div class="post-content">
                    <p>${post.content}</p>
                </div>
                <div class="post-actions">
                    <button onclick="likePost(${post.id})" class="action-btn ${post.liked ? 'liked' : ''}">
                        <i class="fas fa-thumbs-up"></i> ${post.likes}
                    </button>
                    <button onclick="commentPost(${post.id})" class="action-btn">
                        <i class="fas fa-comment"></i> ${post.comments}
                    </button>
                    <button onclick="sharePost(${post.id})" class="action-btn">
                        <i class="fas fa-share"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    getDefaultPosts() {
        return [
            {
                id: 1,
                content: 'Just completed an amazing course on advanced web development! The skills I learned are already helping me in my current projects.',
                author: { name: 'Alex Johnson', profile_image: '/static/images/default-avatar.svg' },
                created_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
                likes: 12,
                comments: 3,
                liked: false
            },
            {
                id: 2,
                content: 'Excited to share that I\'ll be speaking at the upcoming Tech Conference next month! Looking forward to connecting with fellow developers.',
                author: { name: 'Sarah Chen', profile_image: '/static/images/default-avatar.svg' },
                created_at: new Date(Date.now() - 4 * 60 * 60 * 1000),
                likes: 28,
                comments: 7,
                liked: true
            }
        ];
    }

    // Network Suggestions
    async loadNetworkSuggestions() {
        try {
            const response = await fetch('/api/connections/suggestions');
            const suggestions = await response.json();
            this.displayNetworkSuggestions(suggestions);
        } catch (error) {
            console.error('Failed to load network suggestions:', error);
            this.displayNetworkSuggestions(this.getDefaultSuggestions());
        }
    }

    displayNetworkSuggestions(suggestions) {
        const suggestionsGrid = document.getElementById('networkSuggestions');
        if (!suggestionsGrid) return;

        suggestionsGrid.innerHTML = suggestions.map(suggestion => `
            <div class="suggestion-card">
                <img src="${suggestion.profile_image || '/static/images/default-avatar.svg'}" alt="${suggestion.name}">
                <div class="suggestion-info">
                    <h4>${suggestion.name}</h4>
                    <p>${suggestion.title}</p>
                    <p class="mutual-connections">${suggestion.mutual_connections} mutual connections</p>
                </div>
                <button onclick="connectWithUser(${suggestion.id})" class="connect-btn">
                    <i class="fas fa-user-plus"></i> Connect
                </button>
            </div>
        `).join('');
    }

    getDefaultSuggestions() {
        return [
            {
                id: 1,
                name: 'Michael Brown',
                title: 'Senior Software Engineer at TechCorp',
                profile_image: '/static/images/default-avatar.svg',
                mutual_connections: 5
            },
            {
                id: 2,
                name: 'Emily Davis',
                title: 'Product Manager at StartupXYZ',
                profile_image: '/static/images/default-avatar.svg',
                mutual_connections: 3
            },
            {
                id: 3,
                name: 'David Wilson',
                title: 'UX Designer at CreativeStudio',
                profile_image: '/static/images/default-avatar.svg',
                mutual_connections: 7
            }
        ];
    }

    // Notifications
    async updateNotificationCount() {
        try {
            const response = await fetch('/api/notifications/count');
            const count = await response.json();
            const badge = document.getElementById('notificationCount');
            if (badge) {
                badge.textContent = count.unread || 0;
                badge.style.display = count.unread > 0 ? 'block' : 'none';
            }
        } catch (error) {
            console.error('Failed to update notification count:', error);
        }
    }

    toggleNotifications() {
        this.showNotification('Notifications panel coming soon!', 'info');
    }

    toggleUserMenu() {
        const dropdown = document.getElementById('userDropdown');
        dropdown.classList.toggle('show');
    }

    // Utility Functions
    formatTime(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diff = now - time;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
        
        return time.toLocaleDateString();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button onclick="this.parentElement.remove()" class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            'success': 'fa-check-circle',
            'error': 'fa-exclamation-circle',
            'warning': 'fa-exclamation-triangle',
            'info': 'fa-info-circle'
        };
        return icons[type] || 'fa-info-circle';
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
        }
    }

    handleClickOutside(event) {
        // Close user dropdown if clicking outside
        const userMenu = document.querySelector('.user-menu');
        const dropdown = document.getElementById('userDropdown');
        
        if (userMenu && !userMenu.contains(event.target) && dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
        }
    }

    // Real-time Updates
    setupRealTimeUpdates() {
        // Set up WebSocket or polling for real-time updates
        setInterval(() => {
            this.updateNotificationCount();
            this.loadRecentActivity();
        }, 30000); // Update every 30 seconds
    }

    async loadInitialData() {
        await Promise.all([
            this.loadRecentActivity(),
            this.loadRecentPosts(),
            this.loadNetworkSuggestions(),
            this.updateNotificationCount()
        ]);
    }

    viewAllActivity() {
        window.location.href = '/activity';
    }
}

// Global Functions for onclick handlers
function toggleSidebar() {
    dashboard.toggleSidebar();
}

function createPost() {
    dashboard.createPost();
}

function editProfile() {
    dashboard.editProfile();
}

function editProfileImage() {
    dashboard.editProfileImage();
}

function openSettings() {
    dashboard.openSettings();
}

function addConnection() {
    dashboard.addConnection();
}

function findJobs() {
    dashboard.findJobs();
}

function openResumeTester() {
    dashboard.openResumeTester();
}

function openMockInterview() {
    dashboard.openMockInterview();
}

function viewAllActivity() {
    dashboard.viewAllActivity();
}

function toggleNotifications() {
    dashboard.toggleNotifications();
}

function toggleUserMenu() {
    dashboard.toggleUserMenu();
}

function closeModal(modalId) {
    dashboard.closeModal(modalId);
}

// Initialize dashboard when DOM is loaded
let dashboard;
document.addEventListener('DOMContentLoaded', function() {
    dashboard = new DashboardManager();
});

// Add notification styles
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    }
    
    .notification-success {
        border-left: 4px solid #10b981;
    }
    
    .notification-error {
        border-left: 4px solid #ef4444;
    }
    
    .notification-warning {
        border-left: 4px solid #f59e0b;
    }
    
    .notification-info {
        border-left: 4px solid #6366f1;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex: 1;
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 1.25rem;
        cursor: pointer;
        color: #6b7280;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        transition: all 0.3s ease;
    }
    
    .notification-close:hover {
        background: #f3f4f6;
        color: #374151;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);
