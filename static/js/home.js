// Advanced All-in-One Dashboard JavaScript

// Global variables
let currentSection = 'home';
let currentNetworkTab = 'connections';
let currentChatUser = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    setupEventListeners();
    loadInitialData();
});

// Initialize Dashboard
function initializeDashboard() {
    console.log('Initializing Advanced Dashboard...');
    
    // Set default active section
    showSection('home');
    
    // Initialize any charts or data visualizations
    initializeCharts();
    
    // Set up real-time updates
    setupRealTimeUpdates();
}

// Load Initial Data
function loadInitialData() {
    // This would typically load initial data from APIs
    console.log('Loading initial data...');
    
    // Load posts for the feed
    loadPosts();
}

// Setup Event Listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    // Chat input
    const chatInput = document.querySelector('.chat-input input');
    if (chatInput) {
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    
    // Post creation
    const postForm = document.querySelector('#createPostForm');
    if (postForm) {
        console.log('Post form found, adding submit listener');
        postForm.addEventListener('submit', function(e) {
            console.log('Form submit event triggered');
            e.preventDefault();
            console.log('Default prevented, calling createPost()');
            createPost();
        });
    } else {
        console.error('Post form not found!');
    }
    
    // Image upload preview (using inline onchange)
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        console.log('Image upload input found');
    } else {
        console.error('Image upload input not found!');
    }
    
    // Job filters
    const jobFilters = document.querySelectorAll('.job-filters select, .job-filters input');
    jobFilters.forEach(filter => {
        filter.addEventListener('change', filterJobs);
    });
    
    // Notification actions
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
    
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    // Update current section
    currentSection = sectionName;
    
    // Load section-specific data
    switch (sectionName) {
        case 'home':
            loadPosts();
            break;
        case 'network':
            loadNetworkData();
            break;
        case 'chat':
            loadChatConnections();
            break;
        case 'analytics':
            initializeCharts();
            break;
        case 'jobs':
            // TODO: Load jobs data
            break;
        case 'notifications':
            // TODO: Load notifications data
            break;
        case 'create-post':
            // Focus on post creation
            break;
    }
    
    console.log(`Switched to ${sectionName} section`);
}

// Chat Functions
function selectChatUser(userId, userName) {
    console.log('Selecting chat user:', userId, userName);
    
    // Update chat header
    document.getElementById('chatUserName').textContent = userName;
    document.getElementById('chatUserAvatar').src = '/static/uploads/default-avatar.svg';
    
    // Enable chat input
    document.getElementById('chatMessageInput').disabled = false;
    document.getElementById('sendMessageBtn').disabled = false;
    
    // Clear previous messages and show chat interface
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="chat-message-list">
            <div class="message-item received">
                <div class="message-content">
                    <p>I'm Sorry, I didn't understand, could you help me find out</p>
                    <span class="message-time">10:30 AM</span>
                </div>
            </div>
            <div class="message-item sent">
                <div class="message-content">
                    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
                    <span class="message-time">10:32 AM</span>
                </div>
            </div>
            <div class="message-item received">
                <div class="message-content">
                    <p>Ohh, I get it now, I thought we are useing other language.</p>
                    <span class="message-time">10:35 AM</span>
                </div>
            </div>
        </div>
    `;
    
    // Highlight selected connection
    const connectionItems = document.querySelectorAll('.connection-item');
    connectionItems.forEach(item => {
        item.classList.remove('selected');
    });
    
    const selectedItem = document.querySelector(`[onclick="selectChatUser(${userId}, '${userName}')"]`);
    if (selectedItem) {
        selectedItem.classList.add('selected');
    }
}

function loadChatConnections() {
    console.log('Loading chat connections...');
    // This function can be expanded to load real connection data
}

// Handle chat message sending
document.addEventListener('DOMContentLoaded', function() {
    const chatInput = document.getElementById('chatMessageInput');
    const sendBtn = document.getElementById('sendMessageBtn');
    
    if (chatInput && sendBtn) {
        sendBtn.addEventListener('click', function() {
            sendChatMessage();
        });
        
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
});

function sendChatMessage() {
    const chatInput = document.getElementById('chatMessageInput');
    const message = chatInput.value.trim();
    
    if (message && !chatInput.disabled) {
        const chatMessages = document.getElementById('chatMessages');
        const messageList = chatMessages.querySelector('.chat-message-list');
        
        if (messageList) {
            const messageItem = document.createElement('div');
            messageItem.className = 'message-item sent';
            messageItem.innerHTML = `
                <div class="message-content">
                    <p>${message}</p>
                    <span class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
            `;
            
            messageList.appendChild(messageItem);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
        
        chatInput.value = '';
    }
}

// Analytics Dashboard Functions
function initializeCharts() {
    console.log('Initializing analytics charts...');
    
    // Initialize connection growth chart
    initializeConnectionChart();
    
    // Initialize messages activity chart
    initializeMessagesChart();
    
    // Set up chart timeframe selectors
    setupChartTimeframes();
}

function initializeConnectionChart() {
    const ctx = document.getElementById('connectionChart');
    if (!ctx) return;
    
    // Get real data from the page if available
    let chartData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    let chartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Try to get real data from analytics object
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
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#e2e8f0',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#64748b',
                        font: {
                            size: 12
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#64748b',
                        font: {
                            size: 12
                        }
                    }
                }
            },
            elements: {
                point: {
                    hoverBackgroundColor: '#6366f1'
                }
            }
        }
    });
    
    // Store chart reference for updates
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
                    '#22c55e',
                    '#10b981',
                    '#22c55e',
                    '#10b981',
                    '#22c55e',
                    '#10b981',
                    '#22c55e'
                ],
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#e2e8f0',
                        drawBorder: false
                    },
                    ticks: {
                        color: '#64748b',
                        font: {
                            size: 12
                        }
                    }
                    },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#64748b',
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
    
    // Store chart reference for updates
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
    // This function can be expanded to load real data based on timeframe
    // For now, it just logs the change
}

function updateMessagesChart(timeframe) {
    console.log('Updating messages chart for timeframe:', timeframe);
    // This function can be expanded to load real data based on timeframe
    // For now, it just logs the change
}

// Analytics User Selection and Messaging
function selectAnalyticsUser(userId, userName, userImage) {
    console.log('Selecting analytics user:', userId, userName, userImage);
    
    // Remove previous selection
    const connectionItems = document.querySelectorAll('.analytics-sidebar .connection-item');
    connectionItems.forEach(item => {
        item.classList.remove('selected');
    });
    
    // Add selection to clicked item
    const selectedItem = document.querySelector(`[onclick*="${userId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('selected');
    }
    
    // Show messaging interface
    showMessagingInterface(userId, userName, userImage);
}

function showMessagingInterface(userId, userName, userImage) {
    // Create messaging interface in the analytics main area
    const analyticsMain = document.querySelector('.analytics-main');
    if (!analyticsMain) return;
    
    // Save current analytics content
    const currentContent = analyticsMain.innerHTML;
    
    // Create messaging interface
    const messagingHTML = `
        <div class="messaging-interface">
            <div class="messaging-header">
                <button class="back-to-analytics" onclick="backToAnalytics()">
                    <i class="fas fa-arrow-left"></i> Back to Analytics
                </button>
                <div class="chat-user-info">
                    <div class="chat-user-avatar">
                        <img src="${userImage}" alt="${userName}" onerror="this.src='/static/uploads/default-avatar.svg'">
                    </div>
                    <div class="chat-user-details">
                        <h3>${userName}</h3>
                        <span class="chat-status">Online</span>
                    </div>
                </div>
            </div>
            
            <div class="chat-messages" id="analyticsChatMessages">
                <div class="no-messages">
                    <div class="no-messages-icon">
                        <i class="fas fa-comments"></i>
                    </div>
                    <h3>Start a conversation</h3>
                    <p>Send a message to ${userName} to begin chatting</p>
                </div>
            </div>
            
            <div class="chat-input-area">
                <div class="chat-input-container">
                    <input type="text" id="analyticsChatInput" placeholder="Type your message to ${userName}...">
                    <button class="send-message-btn" onclick="sendAnalyticsMessage(${userId}, '${userName}')">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Replace analytics content with messaging interface
    analyticsMain.innerHTML = messagingHTML;
    
    // Store analytics content for back button
    window.analyticsContent = currentContent;
    
    // Focus on input
    setTimeout(() => {
        const input = document.getElementById('analyticsChatInput');
        if (input) input.focus();
    }, 100);
}

function backToAnalytics() {
    const analyticsMain = document.querySelector('.analytics-main');
    if (analyticsMain && window.analyticsContent) {
        analyticsMain.innerHTML = window.analyticsContent;
        // Reinitialize charts
        initializeCharts();
    }
}

function sendAnalyticsMessage(userId, userName) {
    const input = document.getElementById('analyticsChatInput');
    const message = input.value.trim();
    
    if (message) {
        const chatMessages = document.getElementById('analyticsChatMessages');
        
        // Create message element
        const messageElement = document.createElement('div');
        messageElement.className = 'message-item sent';
        messageElement.innerHTML = `
            <div class="message-content">
                <p>${message}</p>
                <span class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            </div>
        `;
        
        // Add message to chat
        chatMessages.appendChild(messageElement);
        
        // Clear input
        input.value = '';
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Show success message
        showNotification(`Message sent to ${userName}!`, 'success');
        
        // In a real app, this would send the message to the backend
        console.log(`Sending message to user ${userId}: ${message}`);
    }
}

// Connection search functionality
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('connectionSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            searchConnections(this.value);
        });
    }
});

function searchConnections(query) {
    const connectionItems = document.querySelectorAll('.analytics-sidebar .connection-item');
    const queryLower = query.toLowerCase();
    
    connectionItems.forEach(item => {
        const name = item.querySelector('.connection-name').textContent.toLowerCase();
        const title = item.querySelector('.connection-title').textContent.toLowerCase();
        const company = item.querySelector('.connection-company').textContent.toLowerCase();
        
        if (name.includes(queryLower) || title.includes(queryLower) || company.includes(queryLower)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Notification system
function showNotification(message, type = 'info') {
    const notificationContainer = document.getElementById('notificationContainer');
    if (!notificationContainer) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    notificationContainer.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Network Tab Navigation
function showNetworkTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.network-tab');
    tabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show target tab
    const targetTab = document.getElementById(tabName + '-tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Activate corresponding tab button
    const activeButton = document.querySelector(`[onclick="showNetworkTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Load data for the active tab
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
            // Search tab is loaded on demand
            break;
    }
    
    console.log(`Switched to ${tabName} network tab`);
}

// Load Section Data
function loadSectionData(sectionName) {
    switch (sectionName) {
        case 'home':
            loadHomeData();
            break;
        case 'network':
            loadNetworkData();
            break;
        case 'jobs':
            loadJobsData();
            break;
        case 'messaging':
            loadMessagingData();
            break;
        case 'notifications':
            loadNotificationsData();
            break;
        case 'create-post':
            loadCreatePostData();
            break;
    }
}

// Load Network Tab Data
function loadNetworkTabData(tabName) {
    switch (tabName) {
        case 'connections':
            loadConnectionsData();
            break;
        case 'requests':
            loadConnectionRequests();
            break;
        case 'suggestions':
            loadConnectionSuggestions();
            break;
    }
}

// Home Section Data
function loadHomeData() {
    console.log('Loading home section data...');
    
    // Update stats with real data if available
    updateDashboardStats();
    
    // Load recent posts
    loadRecentPosts();
    
    // Load activity feed
    loadActivityFeed();
}

// Network Section Data
function loadNetworkData() {
    console.log('Loading network section data...');
    
    // Load connections count
    updateConnectionCount();
    
    // Load current tab data
    loadNetworkTabData(currentNetworkTab);
}

// Jobs Section Data
function loadJobsData() {
    console.log('Loading jobs section data...');
    
    // Load job recommendations
    loadJobRecommendations();
    
    // Apply current filters
    applyJobFilters();
}

// Messaging Section Data
function loadMessagingData() {
    console.log('Loading messaging section data...');
    
    // Load conversations
    loadConversations();
    
    // Load current chat if any
    if (currentChatUser) {
        loadChatHistory(currentChatUser);
    }
}

// Notifications Section Data
function loadNotificationsData() {
    console.log('Loading notifications section data...');
    
    // Load notifications
    loadNotifications();
    
    // Mark notifications as read
    markNotificationsAsRead();
}

// Create Post Section Data
function loadCreatePostData() {
    console.log('Loading create post section data...');
    
    // Initialize post form
    initializePostForm();
}

// Load Recent Posts
function loadRecentPosts() {
    // This would typically fetch from an API
    console.log('Loading recent posts...');
    
    // For now, we'll just update the UI if there are posts
    const postsGrid = document.querySelector('.posts-grid');
    if (postsGrid && postsGrid.children.length === 0) {
        // Show empty state or loading
        showLoadingState(postsGrid, 'Loading posts...');
    }
}

// Load Connections Data
function loadConnectionsData() {
    console.log('Loading connections data...');
    
    const connectionsGrid = document.querySelector('.connections-grid');
    if (connectionsGrid) {
        // This would typically fetch from an API
        showLoadingState(connectionsGrid, 'Loading connections...');
    }
}

// Load Connection Requests
function loadConnectionRequests() {
    console.log('Loading connection requests...');
    
    const requestsList = document.getElementById('requests-tab');
    if (requestsList) {
        // This would typically fetch from an API
        showLoadingState(requestsList, 'Loading connection requests...');
    }
}

// Load Connection Suggestions
function loadConnectionSuggestions() {
    console.log('Loading connection suggestions...');
    
    const suggestionsGrid = document.querySelector('.suggestions-grid');
    if (suggestionsGrid) {
        // This would typically fetch from an API
        showLoadingState(suggestionsGrid, 'Loading suggestions...');
    }
}

// Load Job Recommendations
function loadJobRecommendations() {
    console.log('Loading job recommendations...');
    
    const jobsGrid = document.querySelector('.jobs-grid');
    if (jobsGrid) {
        // This would typically fetch from an API
        showLoadingState(jobsGrid, 'Loading job recommendations...');
    }
}

// Load Conversations
function loadConversations() {
    console.log('Loading conversations...');
    
    const conversationsList = document.querySelector('.conversations-list');
    if (conversationsList) {
        // This would typically fetch from an API
        showLoadingState(conversationsList, 'Loading conversations...');
    }
}

// Load Notifications
function loadNotifications() {
    console.log('Loading notifications...');
    
    const notificationsList = document.querySelector('.notifications-list');
    if (notificationsList) {
        // This would typically fetch from an API
        showLoadingState(notificationsList, 'Loading notifications...');
    }
}

// Initialize Post Form
function initializePostForm() {
    console.log('Initializing post form...');
    
    // Set up form validation
    const textarea = document.querySelector('.post-input-area textarea');
    if (textarea) {
        textarea.addEventListener('input', function() {
            validatePostForm();
        });
    }
}

// Search Functionality
function handleSearch(e) {
    const query = e.target.value;
    
    // Implement real-time search suggestions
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
        
        // Show loading state
        showLoadingSpinner();
        
        // This would typically make an API call
        setTimeout(() => {
            hideLoadingSpinner();
            showSearchResults(query);
        }, 1000);
    }
}

function showSearchSuggestions(query) {
    console.log(`Showing search suggestions for: ${query}`);
    
    // This would typically fetch suggestions from an API
    // For now, we'll just log it
}

function hideSearchSuggestions() {
    console.log('Hiding search suggestions');
}

function showSearchResults(query) {
    console.log(`Showing search results for: ${query}`);
    
    // This would typically display search results
    // For now, we'll just log it
}

// Job Filtering
function filterJobs() {
    console.log('Filtering jobs...');
    
    const searchQuery = document.querySelector('.job-search').value;
    const locationFilter = document.querySelector('.location-filter').value;
    const experienceFilter = document.querySelector('.experience-filter').value;
    
    console.log('Filters:', { searchQuery, locationFilter, experienceFilter });
    
    // This would typically make an API call with filters
    // For now, we'll just log the filters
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
    
    // TODO: Implement actual like API call
    showNotification('Like functionality coming soon!', 'info');
}

function showComments(postId) {
    console.log('Showing comments for post:', postId);
    // TODO: Implement comments display
    showNotification('Comments functionality coming soon!', 'info');
}

function sharePost(postId) {
    console.log('Sharing post:', postId);
    // TODO: Implement share functionality
    showNotification('Share functionality coming soon!', 'info');
}

// Connection Actions
function sendConnectionRequest(userId) {
    console.log(`Sending connection request to user: ${userId}`);
    
    showLoadingSpinner();
    
    // Make API call to send connection request
    fetch('/connections/api/request', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            receiver_id: userId,
            message: 'I would like to connect with you!'
        })
    })
    .then(response => response.json())
    .then(data => {
        hideLoadingSpinner();
        
        if (data.status === 'success') {
            showNotification('Connection request sent successfully!', 'success');
            
            // Update UI to show request sent
            const connectBtn = document.querySelector(`[onclick="sendConnectionRequest(${userId})"]`);
            if (connectBtn) {
                connectBtn.textContent = 'Request Sent';
                connectBtn.disabled = true;
                connectBtn.style.background = '#6c757d';
            }
        } else {
            showNotification('Failed to send connection request. Please try again.', 'error');
        }
    })
    .catch(error => {
        hideLoadingSpinner();
        console.error('Error sending connection request:', error);
        showNotification('Failed to send connection request. Please try again.', 'error');
    });
}

// Messaging Actions
function sendMessage() {
    const chatInput = document.querySelector('.chat-input input');
    const message = chatInput.value.trim();
    
    if (message && currentChatUser) {
        console.log(`Sending message to ${currentChatUser}: ${message}`);
        
        // Add message to chat
        addMessageToChat(message, 'sent');
        
        // Clear input
        chatInput.value = '';
        
        // This would typically make an API call to send the message
        // For now, we'll just add it to the UI
    }
}

function addMessageToChat(message, type) {
    const chatMessages = document.querySelector('.chat-messages');
    if (chatMessages) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        const messageText = document.createElement('p');
        messageText.textContent = message;
        
        const messageTime = document.createElement('span');
        messageTime.className = 'time';
        messageTime.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.appendChild(messageText);
        messageDiv.appendChild(messageTime);
        
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Post Creation
async function createPost() {
    console.log('=== createPost function called ===');
    console.log('Timestamp:', new Date().toISOString());
    
    const form = document.getElementById('createPostForm');
    if (!form) {
        console.error('Form not found in createPost function');
        showNotification('Form not found. Please refresh the page.', 'error');
        return;
    }
    
    console.log('Form found:', form);
    console.log('Form action:', form.action);
    console.log('Form method:', form.method);
    console.log('Form enctype:', form.enctype);
    
    const formData = new FormData(form);
    
    // Log all form data
    console.log('FormData contents:');
    for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
            console.log(`${key}: File - ${value.name} (${value.size} bytes, ${value.type})`);
        } else {
            console.log(`${key}:`, value);
        }
    }
    
    const content = formData.get('content').trim();
    console.log('Content from form:', content);
    
    if (!content) {
        console.log('No content, showing warning');
        showNotification('Please enter some content for your post.', 'warning');
        return;
    }
    
    // Check if image is selected
    const imageFile = formData.get('image');
    if (imageFile && imageFile.size > 0) {
        console.log('Image selected:', imageFile.name, 'Size:', imageFile.size, 'Type:', imageFile.type);
        
        // Validate image size again (client-side)
        if (imageFile.size > 16 * 1024 * 1024) {
            showNotification('Image file is too large. Please select an image under 16MB.', 'error');
            return;
        }
        
        // Validate image type again (client-side)
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(imageFile.type)) {
            showNotification('Please select a valid image file (JPEG, PNG, GIF, WebP, or SVG).', 'error');
            return;
        }
    } else {
        console.log('No image selected');
    }
    
    console.log('Creating post with content:', content);
    if (imageFile && imageFile.size > 0) {
        console.log('And image:', imageFile.name);
    }
    
    showLoadingSpinner();
    
    try {
        console.log('Making API call to /social/posts/create');
        console.log('Request URL:', '/social/posts/create');
        console.log('Request method: POST');
        console.log('Request body (FormData):', formData);
        console.log('FormData entries count:', formData.entries().length);
        
        // Make API call to create post
        const response = await fetch('/social/posts/create', {
            method: 'POST',
            body: formData,
            credentials: 'include' // Include cookies for authentication
        });
        
        console.log('Response received:', response.status, response.statusText);
        console.log('Response headers:', response.headers);
        console.log('Response URL:', response.url);
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error('Error response:', errorData);
            throw new Error(errorData.detail || 'Failed to create post');
        }
        
        const result = await response.json();
        console.log('Success result:', result);
        
        hideLoadingSpinner();
        
        // Show success message with image info if applicable
        if (imageFile && imageFile.size > 0) {
            showNotification(`Post with image "${imageFile.name}" created successfully!`, 'success');
        } else {
            showNotification('Post created successfully!', 'success');
        }
        
        // Reset form
        form.reset();
        
        // Remove image preview if exists
        removeImagePreview();
        
        // Refresh the posts feed to show the new post
        loadPosts();
        
        // Switch back to home section
        showSection('home');
        
    } catch (error) {
        console.error('Error in createPost:', error);
        hideLoadingSpinner();
        showNotification(`Failed to create post: ${error.message}`, 'error');
    }
}

// Notification Actions
function handleNotificationAction(button, action) {
    const notificationItem = button.closest('.notification-item');
    const notificationId = notificationItem.dataset.notificationId;
    
    console.log(`Handling notification ${action} for ID: ${notificationId}`);
    
    if (action === 'accept') {
        // Handle accept action
        showNotification('Connection request accepted!', 'success');
        notificationItem.remove();
    } else if (action === 'decline') {
        // Handle decline action
        showNotification('Connection request declined.', 'info');
        notificationItem.remove();
    }
}

// Utility Functions
function showLoadingState(container, message) {
    if (container) {
        container.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>${message}</p>
            </div>
        `;
    }
}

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
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
    
    // Log to console
    console.log(`[${type.toUpperCase()}] ${message}`);
}

function validatePostForm() {
    const textarea = document.querySelector('.post-input-area textarea');
    const postBtn = document.querySelector('.post-btn');
    
    if (textarea && postBtn) {
        const content = textarea.value.trim();
        postBtn.disabled = !content;
        
        if (content) {
            postBtn.style.opacity = '1';
        } else {
            postBtn.style.opacity = '0.6';
        }
    }
}

// Initialize Charts (placeholder for future implementation)
function initializeCharts() {
    console.log('Initializing charts...');
    
    // This would typically initialize Chart.js charts
    // For now, we'll just log it
}

// Setup Real-time Updates (placeholder for future implementation)
function setupRealTimeUpdates() {
    console.log('Setting up real-time updates...');
    
    // This would typically set up WebSocket connections
    // For now, we'll just log it
}

// Update Dashboard Stats
function updateDashboardStats() {
    console.log('Updating dashboard stats...');
    
    // This would typically fetch real-time stats from an API
    // For now, we'll just log it
}

// Update Connection Count
function updateConnectionCount() {
    console.log('Updating connection count...');
    
    // This would typically fetch real-time connection count from an API
    // For now, we'll just log it
}

// Apply Job Filters
function applyJobFilters() {
    console.log('Applying job filters...');
    
    // This would typically apply filters to job results
    // For now, we'll just log it
}

// Load Chat History
function loadChatHistory(userId) {
    console.log(`Loading chat history for user: ${userId}`);
    
    // This would typically fetch chat history from an API
    // For now, we'll just log it
}

// Mark Notifications as Read
function markNotificationsAsRead() {
    console.log('Marking notifications as read...');
    
    // This would typically make an API call to mark notifications as read
    // For now, we'll just log it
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
        // Show loading state
        postsFeed.innerHTML = `
            <div class="loading-posts">
                <div class="spinner"></div>
                <p>Loading posts...</p>
            </div>
        `;
        
        // Fetch posts from API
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
        
        // Display posts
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

// Refresh Posts After Creating New Post
function refreshPosts() {
    loadPosts();
}

// Export functions for global access
window.showSection = showSection;
window.showNetworkTab = showNetworkTab;
window.likePost = likePost;
window.showComments = showComments;
window.sharePost = sharePost;
window.sendConnectionRequest = sendConnectionRequest;
window.createPost = createPost;

// Image Upload Handler
function handleImageUpload(event) {
    console.log('handleImageUpload function called!');
    console.log('Event:', event);
    console.log('Target:', event.target);
    
    const file = event.target.files[0];
    if (file) {
        console.log('Image selected:', file.name, 'Size:', file.size, 'bytes', 'Type:', file.type);
        
        // Validate file size (max 16MB)
        if (file.size > 16 * 1024 * 1024) {
            showNotification('Image file is too large. Please select an image under 16MB.', 'error');
            event.target.value = ''; // Clear the input
            return;
        }
        
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(file.type)) {
            showNotification('Please select a valid image file (JPEG, PNG, GIF, WebP, or SVG).', 'error');
            event.target.value = ''; // Clear the input
            return;
        }
        
        // Show image preview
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
        // Update the existing preview container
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
    
    // Clear the file input
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.value = '';
    }
    
    showNotification('Image removed.', 'info');
}

// Make image functions globally accessible
window.handleImageUpload = handleImageUpload;
window.showImagePreview = showImagePreview;
window.removeImagePreview = removeImagePreview;

// Test function to verify JavaScript is working
function testJavaScript() {
    console.log('JavaScript is working!');
    showNotification('JavaScript is working! Form submission should work now.', 'success');
    
    // Test if form exists
    const form = document.getElementById('createPostForm');
    if (form) {
        console.log('Form found:', form);
        showNotification('Form found! Ready to post.', 'success');
        
        // Test if image upload exists
        const imageUpload = document.getElementById('imageUpload');
        if (imageUpload) {
            console.log('Image upload found:', imageUpload);
            showNotification('Image upload ready! You can now select images.', 'success');
        } else {
            console.error('Image upload not found!');
            showNotification('Image upload not found! There is an issue.', 'error');
        }
    } else {
        console.error('Form not found!');
        showNotification('Form not found! There is an issue.', 'error');
    }
}

// Make test function globally accessible
window.testJavaScript = testJavaScript;

// Make all functions globally accessible for testing
window.createPost = createPost;
window.handleImageUpload = handleImageUpload;
window.showImagePreview = showImagePreview;
window.removeImagePreview = removeImagePreview;
window.testJavaScript = testJavaScript;

// Global test function
window.testImagePosting = function() {
    console.log('=== Testing Image Posting ===');
    console.log('createPost function:', typeof createPost);
    console.log('handleImageUpload function:', typeof handleImageUpload);
    console.log('showImagePreview function:', typeof showImagePreview);
    console.log('removeImagePreview function:', typeof removeImagePreview);
    
    // Test form
    const form = document.getElementById('createPostForm');
    if (form) {
        console.log('✅ Form found:', form);
        console.log('Form action:', form.action);
        console.log('Form method:', form.method);
        console.log('Form enctype:', form.enctype);
    } else {
        console.error('❌ Form not found!');
    }
    
    // Test image upload
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        console.log('✅ Image upload found:', imageUpload);
        console.log('Image upload accept:', imageUpload.accept);
    } else {
        console.error('❌ Image upload not found!');
    }
    
    // Test preview container
    const previewContainer = document.getElementById('imagePreviewContainer');
    if (previewContainer) {
        console.log('✅ Preview container found:', previewContainer);
    } else {
        console.error('❌ Preview container not found!');
    }
    
    showNotification('Image posting test completed! Check console for details.', 'info');
};

// Show Post Menu
function showPostMenu(postId) {
    console.log('Showing post menu for post:', postId);
    // TODO: Implement post menu (edit, delete, report, etc.)
    showNotification('Post menu functionality coming soon!', 'info');
}

// ==================== CONNECTION MANAGEMENT ====================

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
        
        // Update connection count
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
                <button class="message-btn" onclick="showSection('messaging')" title="Send Message">
                    <i class="fas fa-comment"></i>
                    Message
                </button>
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
        
        // Update request count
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

// Search People
async function searchPeople() {
    const searchInput = document.getElementById('peopleSearchInput');
    const locationFilter = document.getElementById('locationFilter');
    const industryFilter = document.getElementById('industryFilter');
    const searchResults = document.getElementById('searchResults');
    
    if (!searchInput || !searchResults) return;
    
    const query = searchInput.value.trim();
    const location = locationFilter.value;
    const industry = industryFilter.value;
    
    if (!query) {
        searchResults.innerHTML = '<p class="search-placeholder">Enter search terms to find people</p>';
        return;
    }
    
    searchResults.innerHTML = `
        <div class="loading-search">
            <div class="spinner"></div>
            <p>Searching...</p>
        </div>
    `;
    
    try {
        const params = new URLSearchParams({
            q: query,
            ...(location && { location }),
            ...(industry && { industry })
        });
        
        const response = await fetch(`/social/search-people?${params}`, {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to search people');
        }
        
        const results = await response.json();
        console.log('Search results:', results);
        
        if (results.length === 0) {
            searchResults.innerHTML = `
                <div class="no-search-results">
                    <i class="fas fa-search"></i>
                    <h3>No results found</h3>
                    <p>Try different search terms or filters</p>
                </div>
            `;
            return;
        }
        
        displaySearchResults(results);
        
    } catch (error) {
        console.error('Error searching people:', error);
        searchResults.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Search error</h3>
                <p>${error.message}</p>
            </div>
        `;
    }
}

// Display Search Results
function displaySearchResults(results) {
    const searchResults = document.getElementById('searchResults');
    
    const resultsHTML = results.map(person => `
        <div class="search-result-card" data-person-id="${person.id}">
            <div class="result-avatar">
                <img src="${person.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${person.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="result-info">
                <h4 class="result-name">${person.full_name}</h4>
                <p class="result-title">${person.title || 'Professional'}</p>
                <p class="result-company">${person.company || 'Company'}</p>
                <p class="result-location">${person.location || 'Location not specified'}</p>
                <div class="mutual-connections">
                    <i class="fas fa-users"></i>
                    <span>${person.mutual_connections || 0} mutual connections</span>
                </div>
            </div>
            <div class="result-actions">
                <button class="connect-btn" onclick="sendConnectionRequest(${person.id})">
                    <i class="fas fa-user-plus"></i>
                    Connect
                </button>
                <button class="view-profile-btn" onclick="viewProfile(${person.id})" title="View Profile">
                    <i class="fas fa-user"></i>
                    View
                </button>
            </div>
        </div>
    `).join('');
    
    searchResults.innerHTML = resultsHTML;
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
        
        // Update the UI to show request sent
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
        
        // Remove the request card
        const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
        if (requestCard) {
            requestCard.remove();
        }
        
        // Reload requests to update count
        loadConnectionRequests();
        
        // If accepted, reload connections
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
    // TODO: Implement profile view
}

// Load Network Data Based on Active Tab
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
            // Search tab is loaded on demand
            break;
    }
}

// ==================== MESSAGING SYSTEM ====================

let currentConversationId = null;
let conversations = [];

// Load Conversations
async function loadConversations() {
    console.log('Loading conversations...');
    
    const conversationsContainer = document.getElementById('conversationsContainer');
    if (!conversationsContainer) return;
    
    try {
        const response = await fetch('/social/conversations', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch conversations');
        }
        
        conversations = await response.json();
        console.log('Conversations loaded:', conversations);
        
        if (conversations.length === 0) {
            conversationsContainer.innerHTML = `
                <div class="no-conversations">
                    <i class="fas fa-comments"></i>
                    <h3>No conversations yet</h3>
                    <p>Start messaging your connections!</p>
                </div>
            `;
            return;
        }
        
        displayConversations(conversations);
        
    } catch (error) {
        console.error('Error loading conversations:', error);
        conversationsContainer.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading conversations</h3>
                <p>${error.message}</p>
                <button onclick="loadConversations()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Conversations
function displayConversations(conversations) {
    const conversationsContainer = document.getElementById('conversationsContainer');
    const conversationCount = document.getElementById('conversationCount');
    
    if (!conversationsContainer) return;
    
    // Update conversation count
    if (conversationCount) {
        conversationCount.textContent = `${conversations.length} conversation${conversations.length !== 1 ? 's' : ''}`;
    }
    
    if (conversations.length === 0) {
        conversationsContainer.innerHTML = `
            <div class="no-conversations">
                <i class="fas fa-comments"></i>
                <h3>No conversations yet</h3>
                <p>Start messaging your connections!</p>
            </div>
        `;
        return;
    }
    
    const conversationsHTML = conversations.map(conv => `
        <div class="conversation-item ${conv.unread_count > 0 ? 'unread' : ''}" 
             onclick="selectConversation(${conv.id}, '${conv.other_user.full_name}')">
            <div class="conversation-avatar">
                <img src="${conv.other_user.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${conv.other_user.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
                ${conv.unread_count > 0 ? `<span class="unread-badge">${conv.unread_count}</span>` : ''}
            </div>
            <div class="conversation-info">
                <h4 class="conversation-name">${conv.other_user.full_name}</h4>
                <p class="conversation-title">${conv.other_user.title || 'Professional'}</p>
                <p class="conversation-preview">${conv.last_message ? conv.last_message.content : 'No messages yet'}</p>
            </div>
            <div class="conversation-meta">
                <span class="conversation-time">${formatMessageTime(conv.last_message ? conv.last_message.created_at : conv.created_at)}</span>
            </div>
        </div>
    `).join('');
    
    conversationsContainer.innerHTML = conversationsHTML;
}

// Search Conversations
function searchConversations(query) {
    const conversationItems = document.querySelectorAll('.conversation-item');
    const searchTerm = query.toLowerCase();
    
    conversationItems.forEach(item => {
        const name = item.querySelector('.conversation-name').textContent.toLowerCase();
        const title = item.querySelector('.conversation-title').textContent.toLowerCase();
        const preview = item.querySelector('.conversation-preview').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || title.includes(searchTerm) || preview.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Select Conversation
async function selectConversation(conversationId, userName) {
    console.log('Selecting conversation:', conversationId, 'with:', userName);
    
    currentConversationId = conversationId;
    
    // Update active state in conversations list
    document.querySelectorAll('.conversation-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const selectedItem = document.querySelector(`[onclick*="${conversationId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }
    
    // Load and display messages
    await loadConversationMessages(conversationId, userName);
}

// Load Conversation Messages
async function loadConversationMessages(conversationId, userName) {
    console.log('Loading messages for conversation:', conversationId);
    
    const chatArea = document.getElementById('chatArea');
    if (!chatArea) return;
    
    try {
        const response = await fetch(`/social/conversations/${conversationId}/messages`, {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch messages');
        }
        
        const messages = await response.json();
        console.log('Messages loaded:', messages);
        
        displayChat(conversationId, userName, messages);
        
    } catch (error) {
        console.error('Error loading messages:', error);
        chatArea.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading messages</h3>
                <p>${error.message}</p>
                <button onclick="loadConversationMessages(${conversationId}, '${userName}')" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Chat
function displayChat(conversationId, userName, messages) {
    const chatArea = document.getElementById('chatArea');
    
    const chatHTML = `
        <div class="chat-header">
            <div class="chat-user-info">
                <div class="chat-user-avatar">
                    <img src="/static/uploads/default-avatar.svg" alt="${userName}" onerror="this.src='/static/uploads/default-avatar.svg'">
                </div>
                <div class="chat-user-details">
                    <h3>${userName}</h3>
                    <span class="status">Active now</span>
                </div>
            </div>
            <div class="chat-actions">
                <button class="chat-action-btn" title="Voice call">
                    <i class="fas fa-phone"></i>
                </button>
                <button class="chat-action-btn" title="Video call">
                    <i class="fas fa-video"></i>
                </button>
                <button class="chat-action-btn" title="More options">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
            </div>
        </div>
        
        <div class="chat-messages" id="chatMessages">
            ${messages.map(msg => `
                <div class="message ${msg.is_sent_by_me ? 'sent' : 'received'}">
                    <div class="message-content">
                        <p>${msg.content}</p>
                        <span class="time">${formatMessageTime(msg.created_at)}</span>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="chat-input-area">
            <div class="chat-input-wrapper">
                <button class="attachment-btn" title="Attach file">
                    <i class="fas fa-paperclip"></i>
                </button>
                <input type="text" id="messageInput" placeholder="Write a message..." onkeypress="handleMessageKeyPress(event)">
                <button class="emoji-btn" title="Add emoji">
                    <i class="fas fa-smile"></i>
                </button>
            </div>
            <button class="send-btn linkedin-send-btn" onclick="sendMessage()">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
    `;
    
    chatArea.innerHTML = chatHTML;
    
    // Scroll to bottom of messages
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // Focus on message input
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.focus();
    }
}

// Send Message
async function sendMessage() {
    if (!currentConversationId) {
        showNotification('No conversation selected', 'error');
        return;
    }
    
    const messageInput = document.getElementById('messageInput');
    if (!messageInput) return;
    
    const content = messageInput.value.trim();
    if (!content) {
        showNotification('Please enter a message', 'error');
        return;
    }
    
    try {
        const response = await fetch(`/social/conversations/${currentConversationId}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `content=${encodeURIComponent(content)}`,
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to send message');
        }
        
        const newMessage = await response.json();
        console.log('Message sent:', newMessage);
        
        // Clear input
        messageInput.value = '';
        
        // Add message to chat
        addMessageToChat(newMessage);
        
        // Update conversation list with new last message
        updateConversationLastMessage(currentConversationId, content);
        
    } catch (error) {
        console.error('Error sending message:', error);
        showNotification(`Failed to send message: ${error.message}`, 'error');
    }
}

// Handle Message Key Press (Enter to send)
function handleMessageKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Add Message to Chat
function addMessageToChat(message) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const messageHTML = `
        <div class="message sent">
            <p>${message.content}</p>
            <span class="time">${formatMessageTime(message.created_at)}</span>
        </div>
    `;
    
    chatMessages.insertAdjacentHTML('beforeend', messageHTML);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Update Conversation Last Message
function updateConversationLastMessage(conversationId, content) {
    const conversationItem = document.querySelector(`[onclick*="${conversationId}"]`);
    if (!conversationItem) return;
    
    const previewElement = conversationItem.querySelector('.conversation-preview');
    if (previewElement) {
        previewElement.textContent = content;
    }
    
    // Update time
    const timeElement = conversationItem.querySelector('.conversation-time');
    if (timeElement) {
        timeElement.textContent = 'Just now';
    }
    
    // Move conversation to top
    const conversationsContainer = document.getElementById('conversationsContainer');
    if (conversationsContainer && conversationItem) {
        conversationsContainer.insertBefore(conversationItem, conversationsContainer.firstChild);
    }
}

// Show New Message Modal
function showNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (!modal) return;
    
    // Load connections for recipient selection
    loadConnectionsForMessaging();
    
    modal.style.display = 'block';
}

// Close New Message Modal
function closeNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (!modal) return;
    
    modal.style.display = 'none';
    
    // Clear form
    const recipientSelect = document.getElementById('messageRecipient');
    const messageContent = document.getElementById('messageContent');
    if (recipientSelect) recipientSelect.value = '';
    if (messageContent) messageContent.value = '';
}

// Load Connections for Messaging
async function loadConnectionsForMessaging() {
    const recipientSelect = document.getElementById('messageRecipient');
    if (!recipientSelect) return;
    
    try {
        const response = await fetch('/social/connections', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch connections');
        }
        
        const connections = await response.json();
        
        // Clear existing options
        recipientSelect.innerHTML = '<option value="">Select a connection...</option>';
        
        // Add connection options
        connections.forEach(connection => {
            const option = document.createElement('option');
            option.value = connection.id;
            option.textContent = `${connection.full_name} - ${connection.title || 'Professional'} at ${connection.company || 'Company'}`;
            recipientSelect.appendChild(option);
        });
        
    } catch (error) {
        console.error('Error loading connections for messaging:', error);
        showNotification('Failed to load connections', 'error');
    }
}

// Send New Message
async function sendNewMessage() {
    const recipientSelect = document.getElementById('messageRecipient');
    const messageContent = document.getElementById('messageContent');
    
    if (!recipientSelect || !messageContent) return;
    
    const receiverId = recipientSelect.value;
    const content = messageContent.value.trim();
    
    if (!receiverId) {
        showNotification('Please select a recipient', 'error');
        return;
    }
    
    if (!content) {
        showNotification('Please enter a message', 'error');
        return;
    }
    
    try {
        const response = await fetch('/social/conversations/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `receiver_id=${receiverId}&content=${encodeURIComponent(content)}`,
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to send message');
        }
        
        const result = await response.json();
        console.log('New message sent:', result);
        
        showNotification('Message sent successfully!', 'success');
        
        // Close modal
        closeNewMessageModal();
        
        // Reload conversations to show new one
        loadConversations();
        
        // Select the new conversation
        if (result.conversation_id) {
            const recipientName = recipientSelect.options[recipientSelect.selectedIndex].text.split(' - ')[0];
            selectConversation(result.conversation_id, recipientName);
        }
        
    } catch (error) {
        console.error('Error sending new message:', error);
        showNotification(`Failed to send message: ${error.message}`, 'error');
    }
}

// Format Message Time
function formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
}

// Switch Messaging Tab
function switchMessagingTab(tabName) {
    console.log('Switching to messaging tab:', tabName);
    
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.messaging-tabs .tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show target tab content
    const targetTab = document.getElementById(tabName + '-tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Activate corresponding tab button
    const activeButton = document.querySelector(`[onclick="switchMessagingTab('${tabName}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Load tab-specific data
    switch (tabName) {
        case 'conversations':
            loadConversations();
            break;
        case 'connections':
            loadSidebarConnections();
            break;
    }
}

// Load Sidebar Connections
async function loadSidebarConnections() {
    console.log('Loading sidebar connections...');
    
    const connectionsList = document.getElementById('sidebarConnectionsList');
    const connectionCount = document.getElementById('sidebarConnectionCount');
    
    if (!connectionsList) return;
    
    try {
        const response = await fetch('/social/connections', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch connections');
        }
        
        const connections = await response.json();
        console.log('Sidebar connections loaded:', connections);
        
        // Update connection count
        if (connectionCount) {
            connectionCount.textContent = `${connections.length} connection${connections.length !== 1 ? 's' : ''}`;
        }
        
        if (connections.length === 0) {
            connectionsList.innerHTML = `
                <div class="no-connections">
                    <i class="fas fa-users"></i>
                    <h3>No connections yet</h3>
                    <p>Build your network to start messaging!</p>
                </div>
            `;
            return;
        }
        
        displaySidebarConnections(connections);
        
    } catch (error) {
        console.error('Error loading sidebar connections:', error);
        connectionsList.innerHTML = `
            <div class="error-loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error loading connections</h3>
                <p>${error.message}</p>
                <button onclick="loadSidebarConnections()" class="retry-btn">Retry</button>
            </div>
        `;
    }
}

// Display Sidebar Connections
function displaySidebarConnections(connections) {
    const connectionsList = document.getElementById('sidebarConnectionsList');
    
    const connectionsHTML = connections.map(connection => `
        <div class="sidebar-connection-item" onclick="startConversationWithConnection(${connection.id}, '${connection.full_name}')">
            <div class="connection-avatar">
                <img src="${connection.profile_image || '/static/uploads/default-avatar.svg'}" 
                     alt="${connection.full_name}" 
                     onerror="this.src='/static/uploads/default-avatar.svg'">
            </div>
            <div class="connection-info">
                <h4 class="connection-name">${connection.full_name}</h4>
                <p class="connection-title">${connection.title || 'Professional'}</p>
                <p class="connection-company">${connection.company || 'Company'}</p>
            </div>
            <div class="connection-action">
                <button class="message-connection-btn" title="Send message">
                    <i class="fas fa-comment"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    connectionsList.innerHTML = connectionsHTML;
}

// Start Conversation with Connection
async function startConversationWithConnection(connectionId, connectionName) {
    console.log('Starting conversation with connection:', connectionId, connectionName);
    
    // Show new message modal
    showNewMessageModal();
    
    // Pre-select the connection
    const recipientSelect = document.getElementById('messageRecipient');
    if (recipientSelect) {
        recipientSelect.value = connectionId;
    }
    
    // Focus on message content
    const messageContent = document.getElementById('messageContent');
    if (messageContent) {
        messageContent.focus();
    }
}

// ==================== INTERVIEW SYSTEM FUNCTIONS ====================

// Global variables for interview
let currentInterview = null;
let interviewQuestions = [];
let currentQuestionIndex = 0;
let interviewTimer = null;
let answerTimer = null;
let isRecording = false;
let mediaRecorder = null;
let audioChunks = [];

// Initialize interview system
function initializeInterviewSystem() {
    console.log('Initializing interview system...');
    
    // Load interview history
    loadInterviewHistory();
    
    // Setup event listeners
    setupInterviewEventListeners();
}

// Setup interview event listeners
function setupInterviewEventListeners() {
    // Job description textarea auto-resize
    const jobDescription = document.getElementById('jobDescription');
    if (jobDescription) {
        jobDescription.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 200) + 'px';
        });
    }
}




















