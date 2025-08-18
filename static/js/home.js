// Advanced All-in-One Dashboard JavaScript (Without Messaging)

// Global variables
let currentSection = 'home';
let currentNetworkTab = 'connections';

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadInitialData();
});

// Initialize Dashboard
function initializeDashboard() {
    console.log('Initializing Advanced Dashboard...');
    showSection('home');
    initializeCharts();
    setupRealTimeUpdates();
}

// Load Initial Data
function loadInitialData() {
    console.log('Loading initial data...');
    loadPosts();
    loadMessagingData();
}

// Setup Event Listeners
function setupEventListeners() {
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    const postForm = document.querySelector('#createPostForm');
    if (postForm) {
        postForm.addEventListener('submit', function(e) {
            e.preventDefault();
            createPost();
        });
    }
    
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        console.log('Image upload input found');
    }
    
    const jobFilters = document.querySelectorAll('.job-filters select, .job-filters input');
    jobFilters.forEach(filter => {
        filter.addEventListener('change', filterJobs);
    });
    
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('accept-btn')) {
            handleNotificationAction(e.target, 'accept');
        } else if (e.target.classList.contains('decline-btn')) {
            handleNotificationAction(e.target, 'decline');
        }
    });
}

// Show Section
function showSection(sectionName) {
    console.log('Showing section:', sectionName);
    
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    currentSection = sectionName;
    
    switch (sectionName) {
        case 'home':
            loadPosts();
            break;
        case 'network':
            loadNetworkData();
            break;
        case 'analytics':
            initializeCharts();
            break;
        case 'jobs':
            break;
        case 'notifications':
            break;
        case 'create-post':
            break;
        case 'messages':
            loadMessagingData();
            break;
    }
    
    console.log(`Switched to ${sectionName} section`);
}

// Analytics Dashboard Functions
function initializeCharts() {
    console.log('Initializing analytics charts...');
    initializeConnectionChart();
    initializeMessagesChart();
    setupChartTimeframes();
}

function initializeConnectionChart() {
    const ctx = document.getElementById('connectionChart');
    if (!ctx) return;
    
    let chartData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    let chartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    if (window.analyticsData && window.analyticsData.connection_growth) {
        const growthData = window.analyticsData.connection_growth;
        chartLabels = growthData.map(item => item.month);
        chartData = growthData.map(item => item.count);
    }
    
    const connectionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: chartLabels,
            datasets: [{
                label: 'Connections',
                data: chartData,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#e2e8f0', drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                }
            },
            elements: {
                point: { hoverBackgroundColor: '#6366f1' }
            }
        }
    });
    
    window.connectionChart = connectionChart;
}

function initializeMessagesChart() {
    const ctx = document.getElementById('messagesChart');
    if (!ctx) return;
    
    const messagesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Messages',
                data: [8, 15, 22, 28, 35, 18, 12],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(34, 197, 94, 0.8)'
                ],
                borderColor: [
                    '#22c55e', '#10b981', '#22c55e', '#10b981',
                    '#22c55e', '#10b981', '#22c55e'
                ],
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#e2e8f0', drawBorder: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#64748b', font: { size: 12 } }
                }
            }
        }
    });
    
    window.messagesChart = messagesChart;
}

function setupChartTimeframes() {
    const connectionTimeframe = document.getElementById('connectionTimeframe');
    const messagesTimeframe = document.getElementById('messagesTimeframe');
    
    if (connectionTimeframe) {
        connectionTimeframe.addEventListener('change', function() {
            updateConnectionChart(this.value);
        });
    }
    
    if (messagesTimeframe) {
        messagesTimeframe.addEventListener('change', function() {
            updateMessagesChart(this.value);
        });
    }
}

function updateConnectionChart(timeframe) {
    console.log('Updating connection chart for timeframe:', timeframe);
}

function updateMessagesChart(timeframe) {
    console.log('Updating messages chart for timeframe:', timeframe);
}

// Network Tab Navigation
function showNetworkTab(tabName) {
    const tabs = document.querySelectorAll('.network-tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    const targetTab = document.getElementById(tabName + '-tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    const activeButton = document.querySelector(`[onclick="showNetworkTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    switch (tabName) {
        case 'connections':
            loadConnections();
            break;
        case 'requests':
            loadConnectionRequests();
            break;
        case 'suggestions':
            loadConnectionSuggestions();
            break;
        case 'search':
            break;
    }
    
    console.log(`Switched to ${tabName} network tab`);
}

// Load Connections
async function loadConnections() {
    console.log('Loading connections...');
    
    const connectionsGrid = document.getElementById('connectionsGrid');
    if (!connectionsGrid) return;
    
    try {
        const response = await fetch('/social/connections', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch connections');
        }
        
        const connections = await response.json();
        console.log('Connections loaded:', connections);
        
        const connectionCount = document.getElementById('connectionCount');
        if (connectionCount) {
            connectionCount.textContent = `${connections.length} connection${connections.length !== 1 ? 's' : ''}`;
        }
        
        if (connections.length === 0) {
            connectionsGrid.innerHTML = `
                <div class="no-connections">
                    <i class="fas fa-users"></i>
                    <h3>No connections yet</h3>
                    <p>Start building your professional network!</p>
                </div>
            `;
            return;
        }
        
        displayConnections(connections);
        
    } catch (error) {
        console.error('Error loading connections:', error);
        connectionsGrid.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading connections</h3>
                <p>${error.message}</p>
                <button onclick="loadConnections()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Connections
function displayConnections(connections) {
    const connectionsGrid = document.getElementById('connectionsGrid');
    
    const connectionsHTML = connections.map(connection => `
        <div class="connection-card" data-connection-id="${connection.id}">
            <div class="connection-avatar">
                <img src="${connection.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${connection.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="connection-info">
                <h4 class="connection-name">${connection.full_name}</h4>
                <p class="connection-title">${connection.title || 'Professional'}</p>
                <p class="connection-company">${connection.company || 'Company'}</p>
                <p class="connection-location">${connection.location || 'Location not specified'}</p>
            </div>
            <div class="connection-actions">
                <button class="view-profile-btn" onclick="viewProfile(${connection.id})" title="View Profile">
                    <i class="fas fa-user"></i>
                    View
                </button>
            </div>
        </div>
    `).join('');
    
    connectionsGrid.innerHTML = connectionsHTML;
}

// Load Connection Requests
async function loadConnectionRequests() {
    console.log('Loading connection requests...');
    
    const requestsList = document.getElementById('requestsList');
    if (!requestsList) return;
    
    try {
        const response = await fetch('/social/friend-requests', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch connection requests');
        }
        
        const requests = await response.json();
        console.log('Connection requests loaded:', requests);
        
        const requestCount = document.getElementById('requestCount');
        if (requestCount) {
            requestCount.textContent = `${requests.length} pending request${requests.length !== 1 ? 's' : ''}`;
        }
        
        if (requests.length === 0) {
            requestsList.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-inbox"></i>
                    <h3>No pending requests</h3>
                    <p>You're all caught up!</p>
                </div>
            `;
            return;
        }
        
        displayConnectionRequests(requests);
        
    } catch (error) {
        console.error('Error loading connection requests:', error);
        requestsList.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading requests</h3>
                <p>${error.message}</p>
                <button onclick="loadConnectionRequests()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Connection Requests
function displayConnectionRequests(requests) {
    const requestsList = document.getElementById('requestsList');
    
    const requestsHTML = requests.map(request => `
        <div class="request-card" data-request-id="${request.id}">
            <div class="request-avatar">
                <img src="${request.sender.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${request.sender.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="request-info">
                <h4 class="request-name">${request.sender.full_name}</h4>
                <p class="request-title">${request.sender.title || 'Professional'}</p>
                <p class="request-company">${request.sender.company || 'Company'}</p>
                ${request.message ? `<p class="request-message">"${request.message}"</p>` : ''}
            </div>
            <div class="request-actions">
                <button class="accept-btn" onclick="respondToConnectionRequest(${request.id}, 'accept')">
                    <i class="fas fa-check"></i>
                    Accept
                </button>
                <button class="decline-btn" onclick="respondToConnectionRequest(${request.id}, 'decline')">
                    <i class="fas fa-times"></i>
                    Decline
                </button>
            </div>
        </div>
    `).join('');
    
    requestsList.innerHTML = requestsHTML;
}

// Load Connection Suggestions
async function loadConnectionSuggestions() {
    console.log('Loading connection suggestions...');
    
    const suggestionsGrid = document.getElementById('suggestionsGrid');
    if (!suggestionsGrid) return;
    
    try {
        const response = await fetch('/social/connection-suggestions', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch suggestions');
        }
        
        const suggestions = await response.json();
        console.log('Connection suggestions loaded:', suggestions);
        
        if (suggestions.length === 0) {
            suggestionsGrid.innerHTML = `
                <div class="no-suggestions">
                    <i class="fas fa-lightbulb"></i>
                    <h3>No suggestions available</h3>
                    <p>Try searching for people manually</p>
                </div>
            `;
            return;
        }
        
        displayConnectionSuggestions(suggestions);
        
    } catch (error) {
        console.error('Error loading suggestions:', error);
        suggestionsGrid.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading suggestions</h3>
                <p>${error.message}</p>
                <button onclick="loadConnectionSuggestions()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Connection Suggestions
function displayConnectionSuggestions(suggestions) {
    const suggestionsGrid = document.getElementById('suggestionsGrid');
    
    const suggestionsHTML = suggestions.map(suggestion => `
        <div class="suggestion-card" data-suggestion-id="${suggestion.id}">
            <div class="suggestion-avatar">
                <img src="${suggestion.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${suggestion.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="suggestion-info">
                <h4 class="suggestion-name">${suggestion.full_name}</h4>
                <p class="suggestion-title">${suggestion.title || 'Professional'}</p>
                <p class="suggestion-company">${suggestion.company || 'Company'}</p>
                <p class="suggestion-location">${suggestion.location || 'Location not specified'}</p>
                <div class="mutual-connections">
                    <i class="fas fa-users"></i>
                    <span>${suggestion.mutual_connections || 0} mutual connections</span>
                </div>
            </div>
            <div class="suggestion-actions">
                <button class="connect-btn" onclick="sendConnectionRequest(${suggestion.id})">
                    <i class="fas fa-user-plus"></i>
                    Connect
                </button>
                <button class="view-profile-btn" onclick="viewProfile(${suggestion.id})" title="View Profile">
                    <i class="fas fa-user"></i>
                    View
                </button>
            </div>
        </div>
    `).join('');
    
    suggestionsGrid.innerHTML = suggestionsHTML;
}

// Send Connection Request
async function sendConnectionRequest(userId) {
    console.log('Sending connection request to user:', userId);
    
    try {
        const response = await fetch('/social/friend-request/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `receiver_id=${userId}&message=Hi! I'd like to connect with you on CareerConnect.`,
            credentials: 'include'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to send connection request');
        }
        
        const result = await response.json();
        console.log('Connection request sent:', result);
        
        showNotification('Connection request sent successfully!', 'success');
        
        const connectBtn = document.querySelector(`[data-person-id="${userId}"] .connect-btn`);
        if (connectBtn) {
            connectBtn.innerHTML = '<i class="fas fa-clock"></i> Request Sent';
            connectBtn.disabled = true;
            connectBtn.classList.add('request-sent');
        }
        
    } catch (error) {
        console.error('Error sending connection request:', error);
        showNotification(`Failed to send connection request: ${error.message}`, 'error');
    }
}

// Respond to Connection Request
async function respondToConnectionRequest(requestId, response) {
    console.log('Responding to connection request:', requestId, response);
    
    try {
        const res = await fetch(`/social/friend-request/${requestId}/respond`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `response=${response}`,
            credentials: 'include'
        });
        
        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.detail || 'Failed to respond to request');
        }
        
        const result = await res.json();
        console.log('Request response:', result);
        
        showNotification(`Connection request ${response}d successfully!`, 'success');
        
        const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
        if (requestCard) {
            requestCard.remove();
        }
        
        loadConnectionRequests();
        
        if (response === 'accept') {
            loadConnections();
        }
        
    } catch (error) {
        console.error('Error responding to connection request:', error);
        showNotification(`Failed to respond to request: ${error.message}`, 'error');
    }
}

// View Profile (placeholder)
function viewProfile(userId) {
    console.log('Viewing profile for user:', userId);
    showNotification('Profile view functionality coming soon!', 'info');
}

// Load Network Data
function loadNetworkData() {
    const activeTab = document.querySelector('.network-tab.active');
    if (!activeTab) return;
    
    const tabId = activeTab.id;
    
    switch (tabId) {
        case 'connections-tab':
            loadConnections();
            break;
        case 'requests-tab':
            loadConnectionRequests();
            break;
        case 'suggestions-tab':
            loadConnectionSuggestions();
            break;
        case 'search-tab':
            break;
    }
}

// Post Creation
async function createPost() {
    console.log('=== createPost function called ===');
    
    const form = document.getElementById('createPostForm');
    if (!form) {
        console.error('Form not found in createPost function');
        showNotification('Form not found. Please refresh the page.', 'error');
        return;
    }
    
    const formData = new FormData(form);
    const content = formData.get('content').trim();
    
    if (!content) {
        showNotification('Please enter some content for your post.', 'warning');
        return;
    }
    
    const imageFile = formData.get('image');
    if (imageFile && imageFile.size > 0) {
        if (imageFile.size > 16 * 1024 * 1024) {
            showNotification('Image file is too large. Please select an image under 16MB.', 'error');
            return;
        }
        
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(imageFile.type)) {
            showNotification('Please select a valid image file (JPEG, PNG, GIF, WebP, or SVG).', 'error');
            return;
        }
    }
    
    showLoadingSpinner();
    
    try {
        const response = await fetch('/social/posts/create', {
            method: 'POST',
            body: formData,
            credentials: 'include'
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Failed to create post');
        }
        
        const result = await response.json();
        console.log('Success result:', result);
        
        hideLoadingSpinner();
        
        if (imageFile && imageFile.size > 0) {
            showNotification(`Post with image "${imageFile.name}" created successfully!`, 'success');
        } else {
            showNotification('Post created successfully!', 'success');
        }
        
        form.reset();
        removeImagePreview();
        loadPosts();
        showSection('home');
        
    } catch (error) {
        console.error('Error in createPost:', error);
        hideLoadingSpinner();
        showNotification(`Failed to create post: ${error.message}`, 'error');
    }
}

// Load and Display Posts
async function loadPosts() {
    console.log('Loading posts...');
    
    const postsFeed = document.getElementById('postsFeed');
    if (!postsFeed) {
        console.error('Posts feed container not found');
        return;
    }
    
    try {
        postsFeed.innerHTML = `
            <div class="loading-posts">
                <div class="spinner"></div>
                <p>Loading posts...</p>
            </div>
        `;
        
        const response = await fetch('/social/posts', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch posts');
        }
        
        const posts = await response.json();
        console.log('Posts loaded:', posts);
        
        if (posts.length === 0) {
            postsFeed.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-inbox"></i>
                    <h3>No posts yet</h3>
                    <p>Be the first to share something with your network!</p>
                </div>
            `;
            return;
        }
        
        displayPosts(posts);
        
    } catch (error) {
        console.error('Error loading posts:', error);
        postsFeed.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading posts</h3>
                <p>${error.message}</p>
                <button onclick="loadPosts()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Posts in LinkedIn Style
function displayPosts(posts) {
    const postsFeed = document.getElementById('postsFeed');
    
    const postsHTML = posts.map(post => `
        <div class="post-card linkedin-style" data-post-id="${post.id}">
            <div class="post-header">
                <div class="post-author">
                    <img src="${post.author.profile_image || '/static/uploads/default-avatar.svg'}" 
                         alt="${post.author.full_name}" 
                         onerror="this.src='/static/uploads/default-avatar.svg'"
                         class="author-avatar">
                    <div class="author-info">
                        <h4 class="author-name">${post.author.full_name}</h4>
                        <p class="author-title">${post.author.title || 'Professional'}</p>
                        <span class="post-time">${formatPostTime(post.created_at)}</span>
                    </div>
                </div>
                <div class="post-options">
                    <button class="post-menu-btn" onclick="showPostMenu(${post.id})">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                </div>
            </div>
            
            <div class="post-content">
                <p class="post-text">${post.content}</p>
                ${post.image_path ? `
                    <div class="post-image-container">
                        <img src="/static/uploads/${post.image_path}" 
                             alt="Post image" 
                             class="post-image"
                             onclick="openImageModal('/static/uploads/${post.image_path}')">
                    </div>
                ` : ''}
            </div>
            
            <div class="post-stats">
                <span class="likes-count">${post.likes_count || 0} likes</span>
                <span class="comments-count">${post.comments_count || 0} comments</span>
                <span class="shares-count">${post.shares_count || 0} shares</span>
            </div>
            
            <div class="post-actions">
                <button class="action-btn like-btn" onclick="likePost(${post.id})" data-liked="${post.is_liked || false}">
                    <i class="fas fa-thumbs-up"></i>
                    <span>Like</span>
                </button>
                <button class="action-btn comment-btn" onclick="showComments(${post.id})">
                    <i class="fas fa-comment"></i>
                    <span>Comment</span>
                </button>
                <button class="action-btn share-btn" onclick="sharePost(${post.id})">
                    <i class="fas fa-share"></i>
                    <span>Share</span>
                </button>
            </div>
        </div>
    `).join('');
    
    postsFeed.innerHTML = postsHTML;
}

// Format Post Time
function formatPostTime(timestamp) {
    const now = new Date();
    const postTime = new Date(timestamp);
    const diffMs = now - postTime;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return postTime.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
    });
}

// Post Actions
function likePost(postId) {
    console.log('Liking post:', postId);
    const likeBtn = document.querySelector(`[data-post-id="${postId}"] .like-btn`);
    if (likeBtn) {
        const isLiked = likeBtn.getAttribute('data-liked') === 'true';
        likeBtn.setAttribute('data-liked', !isLiked);
        
        if (!isLiked) {
            likeBtn.style.color = 'var(--primary-color)';
            likeBtn.querySelector('i').style.color = 'var(--primary-color)';
        } else {
            likeBtn.style.color = 'var(--text-secondary)';
            likeBtn.querySelector('i').style.color = 'var(--text-secondary)';
        }
    }
    
    showNotification('Like functionality coming soon!', 'info');
}

function showComments(postId) {
    console.log('Showing comments for post:', postId);
    showNotification('Comments functionality coming soon!', 'info');
}

function sharePost(postId) {
    console.log('Sharing post:', postId);
    showNotification('Share functionality coming soon!', 'info');
}

function showPostMenu(postId) {
    console.log('Showing post menu for post:', postId);
    showNotification('Post menu functionality coming soon!', 'info');
}

// Open Image Modal
function openImageModal(imageSrc) {
    const modal = document.createElement('div');
    modal.className = 'image-modal';
    modal.innerHTML = `
        <div class="image-modal-content">
            <span class="close-modal" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <img src="${imageSrc}" alt="Full size image">
        </div>
    `;
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    document.body.appendChild(modal);
}

// Image Upload Handler
function handleImageUpload(event) {
    console.log('handleImageUpload function called!');
    
    const file = event.target.files[0];
    if (file) {
        console.log('Image selected:', file.name, 'Size:', file.size, 'bytes', 'Type:', file.type);
        
        if (file.size > 16 * 1024 * 1024) {
            showNotification('Image file is too large. Please select an image under 16MB.', 'error');
            event.target.value = '';
            return;
        }
        
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(file.type)) {
            showNotification('Please select a valid image file (JPEG, PNG, GIF, WebP, or SVG).', 'error');
            event.target.value = '';
            return;
        }
        
        showImagePreview(file);
        showNotification(`Image "${file.name}" selected successfully!`, 'success');
    } else {
        console.log('No file selected');
    }
}

// Show Image Preview
function showImagePreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewContainer = document.getElementById('imagePreviewContainer');
        const previewImage = document.getElementById('previewImage');
        const imageInfo = document.getElementById('imageInfo');
        
        if (previewContainer && previewImage && imageInfo) {
            previewImage.src = e.target.result;
            imageInfo.innerHTML = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
            previewContainer.style.display = 'block';
        } else {
            console.error('Preview elements not found');
        }
    };
    reader.readAsDataURL(file);
}

// Remove Image Preview
function removeImagePreview() {
    const previewContainer = document.getElementById('imagePreviewContainer');
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.value = '';
    }
    
    showNotification('Image removed.', 'info');
}

// Utility Functions
function showLoadingSpinner() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
        spinner.classList.remove('hidden');
    }
}

function hideLoadingSpinner() {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
        spinner.classList.add('hidden');
    }
}

// Show Notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
    
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// Notification Actions
function handleNotificationAction(button, action) {
    const notificationItem = button.closest('.notification-item');
    const notificationId = notificationItem.dataset.notificationId;
    
    console.log(`Handling notification ${action} for ID: ${notificationId}`);
    
    if (action === 'accept') {
        showNotification('Connection request accepted!', 'success');
        notificationItem.remove();
    } else if (action === 'decline') {
        showNotification('Connection request declined.', 'info');
        notificationItem.remove();
    }
}

// Search and other utility functions
function handleSearch(e) {
    const query = e.target.value;
    if (query.length > 2) {
        showSearchSuggestions(query);
    } else {
        hideSearchSuggestions();
    }
}

function performSearch() {
    const searchInput = document.querySelector('.search-bar input');
    const query = searchInput.value.trim();
    
    if (query) {
        console.log(`Performing search for: ${query}`);
        showLoadingSpinner();
        
        setTimeout(() => {
            hideLoadingSpinner();
            showSearchResults(query);
        }, 1000);
    }
}

function showSearchSuggestions(query) {
    console.log(`Showing search suggestions for: ${query}`);
}

function hideSearchSuggestions() {
    console.log('Hiding search suggestions');
}

function showSearchResults(query) {
    console.log(`Showing search results for: ${query}`);
}

function filterJobs() {
    console.log('Filtering jobs...');
}

// Initialize Charts and Real-time Updates (placeholders)
function initializeCharts() {
    console.log('Initializing charts...');
}

function setupRealTimeUpdates() {
    console.log('Setting up real-time updates...');
}

// Export functions for global access
window.showSection = showSection;
window.showNetworkTab = showNetworkTab;
window.likePost = likePost;
window.showComments = showComments;
window.sharePost = sharePost;
window.sendConnectionRequest = sendConnectionRequest;
window.createPost = createPost;
window.handleImageUpload = handleImageUpload;
window.showImagePreview = showImagePreview;
window.removeImagePreview = removeImagePreview;
window.showPostMenu = showPostMenu;
window.openImageModal = openImageModal;
window.respondToConnectionRequest = respondToConnectionRequest;
window.viewProfile = viewProfile;

// ==================== MESSAGING FUNCTIONS ====================

// Global messaging variables
let userConversations = [];
let userConnections = [];
let messagingStats = {
    totalConversations: 0,
    unreadMessages: 0,
    activeChats: 0
};

// Load Messaging Data
async function loadMessagingData() {
    console.log('Loading messaging data...');
    
    try {
        // Load conversations and connections in parallel
        await Promise.all([
            loadConversations(),
            loadConnectionsForMessaging(),
            loadMessagingStats()
        ]);
        
        updateMessagingUI();
    } catch (error) {
        console.error('Error loading messaging data:', error);
        showMessageAlert('Failed to load messaging data', 'error');
    }
}

// Load Conversations
async function loadConversations() {
    try {
        const response = await fetch('/messaging/conversations');
        if (response.ok) {
            const data = await response.json();
            userConversations = data.conversations || [];
            console.log('Loaded conversations:', userConversations.length);
        } else {
            throw new Error('Failed to load conversations');
        }
    } catch (error) {
        console.error('Error loading conversations:', error);
        userConversations = [];
    }
}

// Load Connections for Messaging
async function loadConnectionsForMessaging() {
    try {
        const response = await fetch('/connections/accepted');
        if (response.ok) {
            const data = await response.json();
            userConnections = data.connections || [];
            console.log('Loaded connections for messaging:', userConnections.length);
        } else {
            throw new Error('Failed to load connections');
        }
    } catch (error) {
        console.error('Error loading connections:', error);
        userConnections = [];
    }
}

// Load Messaging Stats
async function loadMessagingStats() {
    try {
        messagingStats.totalConversations = userConversations.length;
        messagingStats.unreadMessages = userConversations.reduce((total, conv) => total + (conv.unread_count || 0), 0);
        messagingStats.activeChats = userConversations.filter(conv => {
            const lastMessageTime = new Date(conv.last_message?.timestamp || 0);
            const now = new Date();
            const hoursDiff = (now - lastMessageTime) / (1000 * 60 * 60);
            return hoursDiff < 24; // Active if message within 24 hours
        }).length;
    } catch (error) {
        console.error('Error calculating messaging stats:', error);
    }
}

// Update Messaging UI
function updateMessagingUI() {
    updateMessagingStats();
    updateConversationsPreview();
    updateQuickComposer();
}

// Update Messaging Stats
function updateMessagingStats() {
    const totalConversationsEl = document.getElementById('totalConversations');
    const unreadMessagesEl = document.getElementById('unreadMessages');
    const activeChatsEl = document.getElementById('activeChats');
    
    if (totalConversationsEl) totalConversationsEl.textContent = messagingStats.totalConversations;
    if (unreadMessagesEl) unreadMessagesEl.textContent = messagingStats.unreadMessages;
    if (activeChatsEl) activeChatsEl.textContent = messagingStats.activeChats;
}

// Update Conversations Preview
function updateConversationsPreview() {
    const previewContainer = document.getElementById('conversationsPreview');
    if (!previewContainer) return;
    
    if (userConversations.length === 0) {
        previewContainer.innerHTML = `
            <div class="no-messages-compact">
                <i class="fas fa-comments"></i>
                <h4>No conversations yet</h4>
                <p>Start a conversation with your connections</p>
            </div>
        `;
        return;
    }
    
    // Show up to 5 recent conversations
    const recentConversations = userConversations.slice(0, 5);
    let html = '';
    
    recentConversations.forEach(conversation => {
        const otherUser = conversation.other_user;
        const lastMessage = conversation.last_message;
        const unreadCount = conversation.unread_count || 0;
        
        html += `
            <div class="compact-conversation" onclick="openConversationFromHome(${conversation.id}, '${otherUser.full_name}', '${otherUser.profile_image}')">
                <div class="compact-avatar">
                    <img src="${otherUser.profile_image || '/static/uploads/default-avatar.svg'}" 
                         alt="${otherUser.full_name}" 
                         onerror="this.src='/static/uploads/default-avatar.svg'">
                </div>
                <div class="compact-content">
                    <h4 class="compact-name">${otherUser.full_name}</h4>
                    <p class="compact-preview">${lastMessage?.content || 'No messages yet'}</p>
                </div>
                <div class="compact-meta">
                    <span class="compact-time">${formatTimeForPreview(lastMessage?.timestamp)}</span>
                    ${unreadCount > 0 ? `<span class="compact-unread">${unreadCount}</span>` : ''}
                </div>
            </div>
        `;
    });
    
    previewContainer.innerHTML = html;
}

// Update Quick Composer
function updateQuickComposer() {
    const quickMessageTo = document.getElementById('quickMessageTo');
    if (!quickMessageTo) return;
    
    // Clear existing options except the first one
    quickMessageTo.innerHTML = '<option value="">Select a connection...</option>';
    
    // Add connections as options
    userConnections.forEach(connection => {
        const option = document.createElement('option');
        option.value = connection.id;
        option.textContent = `${connection.full_name} - ${connection.title || 'Professional'}`;
        quickMessageTo.appendChild(option);
    });
}

// Open Conversation from Home Page
function openConversationFromHome(conversationId, userName, userImage) {
    // Redirect to messaging page with conversation selected
    window.location.href = `/messaging?conversation=${conversationId}`;
}

// Show New Message Modal for Home Page
function showNewMessageModal() {
    // Create modal if it doesn't exist
    let modal = document.getElementById('newMessageModal');
    if (!modal) {
        modal = createNewMessageModal();
        document.body.appendChild(modal);
    }
    
    // Populate connections list
    updateModalConnectionsList();
    
    // Show modal
    modal.style.display = 'block';
}

// Create New Message Modal
function createNewMessageModal() {
    const modal = document.createElement('div');
    modal.id = 'newMessageModal';
    modal.className = 'new-message-modal';
    
    modal.innerHTML = `
        <div class="new-message-modal-content">
            <div class="new-message-modal-header">
                <h3>New Message</h3>
                <button class="new-message-modal-close" onclick="closeNewMessageModal()">&times;</button>
            </div>
            <div class="new-message-modal-body">
                <div class="search-connections">
                    <input type="text" id="modalConnectionSearch" placeholder="Search your connections..." onkeyup="filterModalConnections()">
                </div>
                <div class="connections-list" id="modalConnectionsList">
                    <!-- Connections will be populated by JavaScript -->
                </div>
            </div>
        </div>
    `;
    
    return modal;
}

// Update Modal Connections List
function updateModalConnectionsList() {
    const connectionsList = document.getElementById('modalConnectionsList');
    if (!connectionsList) return;
    
    if (userConnections.length === 0) {
        connectionsList.innerHTML = `
            <div class="no-connections">
                <i class="fas fa-users"></i>
                <h3>No connections yet</h3>
                <p>Connect with people to start messaging</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    userConnections.forEach(connection => {
        html += `
            <div class="connection-item" onclick="startQuickConversation(${connection.id}, '${connection.full_name}', '${connection.profile_image || '/static/uploads/default-avatar.svg'}')">
                <div class="connection-avatar">
                    <img src="${connection.profile_image || '/static/uploads/default-avatar.svg'}" 
                         alt="${connection.full_name}" 
                         onerror="this.src='/static/uploads/default-avatar.svg'">
                </div>
                <div class="connection-content">
                    <h4>${connection.full_name}</h4>
                    <p>${connection.title || 'Professional'}</p>
                    <p class="company">${connection.company || ''}</p>
                </div>
            </div>
        `;
    });
    
    connectionsList.innerHTML = html;
}

// Filter Modal Connections
function filterModalConnections() {
    const searchInput = document.getElementById('modalConnectionSearch');
    const searchTerm = searchInput.value.toLowerCase();
    const connectionItems = document.querySelectorAll('#modalConnectionsList .connection-item');
    
    connectionItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Close New Message Modal
function closeNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Start Quick Conversation
async function startQuickConversation(userId, userName, userImage) {
    try {
        const formData = new FormData();
        formData.append('receiver_id', userId);
        
        const response = await fetch('/messaging/conversations', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const data = await response.json();
            closeNewMessageModal();
            // Redirect to messaging page with new conversation
            window.location.href = `/messaging?conversation=${data.conversation_id}`;
        } else {
            throw new Error('Failed to create conversation');
        }
    } catch (error) {
        console.error('Error starting conversation:', error);
        showMessageAlert('Failed to start conversation. Please try again.', 'error');
    }
}

// Send Quick Message
async function sendQuickMessage() {
    const toSelect = document.getElementById('quickMessageTo');
    const contentTextarea = document.getElementById('quickMessageContent');
    
    if (!toSelect || !contentTextarea) return;
    
    const receiverId = toSelect.value;
    const content = contentTextarea.value.trim();
    
    if (!receiverId) {
        showMessageAlert('Please select a recipient', 'error');
        return;
    }
    
    if (!content) {
        showMessageAlert('Please enter a message', 'error');
        return;
    }
    
    try {
        // First create conversation
        const formData = new FormData();
        formData.append('receiver_id', receiverId);
        
        const conversationResponse = await fetch('/messaging/conversations', {
            method: 'POST',
            body: formData
        });
        
        if (!conversationResponse.ok) {
            throw new Error('Failed to create conversation');
        }
        
        const conversationData = await conversationResponse.json();
        
        // Then send message
        const messageFormData = new FormData();
        messageFormData.append('content', content);
        messageFormData.append('message_type', 'text');
        
        const messageResponse = await fetch(`/messaging/conversations/${conversationData.conversation_id}/messages`, {
            method: 'POST',
            body: messageFormData
        });
        
        if (messageResponse.ok) {
            showMessageAlert('Message sent successfully!', 'success');
            clearQuickMessage();
            loadMessagingData(); // Refresh data
        } else {
            throw new Error('Failed to send message');
        }
        
    } catch (error) {
        console.error('Error sending quick message:', error);
        showMessageAlert('Failed to send message. Please try again.', 'error');
    }
}

// Clear Quick Message
function clearQuickMessage() {
    const toSelect = document.getElementById('quickMessageTo');
    const contentTextarea = document.getElementById('quickMessageContent');
    
    if (toSelect) toSelect.value = '';
    if (contentTextarea) contentTextarea.value = '';
}

// Show Message Alert
function showMessageAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.message-alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alert = document.createElement('div');
    alert.className = `message-alert ${type}`;
    alert.textContent = message;
    
    // Insert at top of messages section
    const messagesSection = document.getElementById('messages-section');
    if (messagesSection) {
        const sectionHeader = messagesSection.querySelector('.section-header');
        if (sectionHeader) {
            sectionHeader.insertAdjacentElement('afterend', alert);
        }
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Format Time for Preview
function formatTimeForPreview(timestamp) {
    if (!timestamp) return '';
    
    try {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) { // Less than 1 minute
            return 'Just now';
        } else if (diff < 3600000) { // Less than 1 hour
            const minutes = Math.floor(diff / 60000);
            return `${minutes}m ago`;
        } else if (diff < 86400000) { // Less than 1 day
            const hours = Math.floor(diff / 3600000);
            return `${hours}h ago`;
        } else if (diff < 604800000) { // Less than 1 week
            const days = Math.floor(diff / 86400000);
            return `${days}d ago`;
        } else {
            return date.toLocaleDateString();
        }
    } catch {
        return '';
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('newMessageModal');
    if (modal && e.target === modal) {
        closeNewMessageModal();
    }
});

// Export messaging functions to global scope
window.loadMessagingData = loadMessagingData;
window.showNewMessageModal = showNewMessageModal;
window.closeNewMessageModal = closeNewMessageModal;
window.startQuickConversation = startQuickConversation;
window.sendQuickMessage = sendQuickMessage;
window.clearQuickMessage = clearQuickMessage;
window.openConversationFromHome = openConversationFromHome;
window.filterModalConnections = filterModalConnections;
