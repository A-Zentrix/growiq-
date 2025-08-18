// Connections Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    initializeConnectionsPage();
});

function initializeConnectionsPage() {
    // Initialize tab functionality
    initializeTabs();
    
    // Initialize search functionality
    initializeSearch();
    
    // Initialize floating action buttons
    initializeFloatingActions();
    
    // Initialize modals
    initializeModals();
    
    // Initialize character counters
    initializeCharacterCounters();
    
    // Initialize connection sorting
    initializeConnectionSorting();
}

// Tab Management
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            
            // Remove active class from all tabs and panes
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanes.forEach(pane => pane.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding pane
            this.classList.add('active');
            const targetPane = document.getElementById(targetTab);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });
}

// Search Functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const connectionSearch = document.getElementById('connection-search');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            performGlobalSearch(this.value);
        });
    }
    
    if (connectionSearch) {
        connectionSearch.addEventListener('input', function() {
            performConnectionSearch(this.value);
        });
    }
}

function performGlobalSearch(query) {
    // Implement global search functionality
    console.log('Global search for:', query);
}

function performConnectionSearch(query) {
    const connectionCards = document.querySelectorAll('.connection-card');
    
    connectionCards.forEach(card => {
        const name = card.querySelector('h3').textContent.toLowerCase();
        const title = card.querySelector('.connection-title').textContent.toLowerCase();
        const company = card.querySelector('.connection-company').textContent.toLowerCase();
        
        const matches = name.includes(query.toLowerCase()) || 
                       title.includes(query.toLowerCase()) || 
                       company.includes(query.toLowerCase());
        
        card.style.display = matches ? 'block' : 'none';
    });
}

// Floating Action Buttons
function initializeFloatingActions() {
    const fabMain = document.getElementById('fab-main');
    const fabMenu = document.getElementById('fab-menu');
    
    if (fabMain && fabMenu) {
        fabMain.addEventListener('click', function() {
            fabMain.classList.toggle('active');
            fabMenu.classList.toggle('active');
        });
        
        // Handle fab item clicks
        const fabItems = document.querySelectorAll('.fab-item');
        fabItems.forEach(item => {
            item.addEventListener('click', function() {
                const action = this.getAttribute('data-action');
                handleFabAction(action);
            });
        });
    }
}

function handleFabAction(action) {
    switch (action) {
        case 'connect':
            showConnectionModal();
            break;
        case 'message':
            showMessageModal();
            break;
        case 'invite':
            showInviteModal();
            break;
        case 'export':
            exportNetworkData();
            break;
        default:
            console.log('Unknown action:', action);
    }
}

// Modal Management
function initializeModals() {
    // Connection modal
    const connectionModal = document.getElementById('connection-modal');
    const connectionModalClose = document.getElementById('connection-modal-close');
    const cancelConnection = document.getElementById('cancel-connection');
    
    if (connectionModalClose) {
        connectionModalClose.addEventListener('click', () => {
            connectionModal.classList.remove('active');
        });
    }
    
    if (cancelConnection) {
        cancelConnection.addEventListener('click', () => {
            connectionModal.classList.remove('active');
        });
    }
    
    // Profile modal
    const profileModal = document.getElementById('profile-modal');
    const profileModalClose = document.getElementById('profile-modal-close');
    
    if (profileModalClose) {
        profileModalClose.addEventListener('click', () => {
            profileModal.classList.remove('active');
        });
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.classList.remove('active');
        }
    });
}

// Character Counters
function initializeCharacterCounters() {
    const messageTextarea = document.getElementById('connection-message');
    const charCount = document.getElementById('message-char-count');
    
    if (messageTextarea && charCount) {
        messageTextarea.addEventListener('input', function() {
            const currentLength = this.value.length;
            charCount.textContent = currentLength;
            
            if (currentLength > 280) {
                charCount.style.color = 'var(--error-color)';
            } else if (currentLength > 250) {
                charCount.style.color = 'var(--warning-color)';
            } else {
                charCount.style.color = 'var(--text-secondary)';
            }
        });
    }
}

// Connection Sorting
function initializeConnectionSorting() {
    const sortSelect = document.getElementById('connection-sort');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            const sortBy = this.value;
            sortConnections(sortBy);
        });
    }
}

function sortConnections(sortBy) {
    const connectionsGrid = document.getElementById('connections-grid');
    const connectionCards = Array.from(connectionsGrid.querySelectorAll('.connection-card'));
    
    connectionCards.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                const nameA = a.querySelector('h3').textContent.toLowerCase();
                const nameB = b.querySelector('h3').textContent.toLowerCase();
                return nameA.localeCompare(nameB);
            
            case 'company':
                const companyA = a.querySelector('.connection-company').textContent.toLowerCase();
                const companyB = b.querySelector('.connection-company').textContent.toLowerCase();
                return companyA.localeCompare(companyB);
            
            case 'mutual':
                const mutualA = parseInt(a.querySelector('.connection-mutual span').textContent);
                const mutualB = parseInt(b.querySelector('.connection-mutual span').textContent);
                return mutualB - mutualA;
            
            case 'recent':
            default:
                return 0; // Keep current order for recent
        }
    });
    
    // Re-append sorted cards
    connectionCards.forEach(card => {
        connectionsGrid.appendChild(card);
    });
}

// Connection Request Functions
async function sendConnectionRequest(userId, message = '') {
    try {
        const formData = new FormData();
        formData.append('receiver_id', userId);
        if (message) {
            formData.append('message', message);
        }
        
        const response = await fetch('/connections/api/send-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request sent successfully!', 'success');
            
            // Update UI - remove from suggestions, add to sent requests
            updateUIAfterRequestSent(userId);
            
            // Refresh suggestions
            await refreshSuggestions();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to send connection request', 'error');
        }
    } catch (error) {
        console.error('Error sending connection request:', error);
        showNotification('Failed to send connection request', 'error');
    }
}

// Handle connection request form submission
document.addEventListener('DOMContentLoaded', function() {
    const connectionForm = document.getElementById('connection-request-form');
    
    if (connectionForm) {
        connectionForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const message = document.getElementById('connection-message').value;
            const userId = window.currentConnectionUserId;
            
            if (userId) {
                submitConnectionRequest(userId, message);
            }
        });
    }
});

function submitConnectionRequest(userId, message) {
    // Show loading state
    const submitBtn = document.querySelector('#connection-request-form button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;
    
    // Make API call to send connection request
    fetch('/connections/api/send-request', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            'receiver_id': userId,
            'message': message
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            showNotification('Connection request sent successfully!', 'success');
            
            // Close modal
            const connectionModal = document.getElementById('connection-modal');
            connectionModal.classList.remove('active');
            
            // Update UI to show request was sent
            updateConnectionRequestUI(userId);
        } else {
            showNotification(data.message || 'Failed to send connection request', 'error');
        }
    })
    .catch(error => {
        console.error('Error sending connection request:', error);
        showNotification('Failed to send connection request. Please try again.', 'error');
    })
    .finally(() => {
        // Reset button state
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function updateConnectionRequestUI(userId) {
    // Find the suggestion card and update it to show request sent
    const suggestionCard = document.querySelector(`[data-suggestion-id="${userId}"]`);
    if (suggestionCard) {
        const actions = suggestionCard.querySelector('.suggestion-actions');
        actions.innerHTML = `
            <button class="btn-secondary btn-modern" disabled>
                <i class="fas fa-clock"></i>
                Request Sent
            </button>
        `;
    }
}

// Accept/Decline Connection Requests
async function acceptRequest(requestId) {
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        formData.append('response', 'accept');
        
        const response = await fetch('/connections/api/respond-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request accepted!', 'success');
            
            // Update UI - remove from pending, add to connections
            updateUIAfterRequestAccepted(requestId);
            
            // Refresh all data
            await refreshAllConnectionData();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to accept request', 'error');
        }
    } catch (error) {
        console.error('Error accepting request:', error);
        showNotification('Failed to accept request', 'error');
    }
}

async function declineRequest(requestId) {
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        formData.append('response', 'decline');
        
        const response = await fetch('/connections/api/respond-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request declined', 'info');
            
            // Update UI - remove from pending
            updateUIAfterRequestDeclined(requestId);
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to decline request', 'error');
        }
    } catch (error) {
        console.error('Error declining request:', error);
        showNotification('Failed to decline request', 'error');
    }
}

async function respondToRequest(requestId, response) {
    // Show loading state
    const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    const actionButtons = requestCard.querySelector('.request-actions');
    const originalHTML = actionButtons.innerHTML;
    
    actionButtons.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    
    // Make API call to respond to request
    fetch('/connections/api/respond-request', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            'request_id': requestId,
            'response': response
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            if (response === 'accept') {
                showNotification('Connection request accepted!', 'success');
                // Move to connections tab
                moveRequestToConnections(requestId);
            } else {
                showNotification('Connection request declined', 'info');
                // Remove from pending requests
                removeRequestCard(requestId);
            }
        } else {
            showNotification(data.message || 'Failed to process request', 'error');
            actionButtons.innerHTML = originalHTML;
        }
    })
    .catch(error => {
        console.error('Error responding to request:', error);
        showNotification('Failed to process request. Please try again.', 'error');
        actionButtons.innerHTML = originalHTML;
    });
}

function moveRequestToConnections(requestId) {
    const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (requestCard) {
        // Clone the card and modify it for connections
        const connectionCard = requestCard.cloneNode(true);
        connectionCard.classList.remove('request-card');
        connectionCard.classList.add('connection-card');
        connectionCard.setAttribute('data-connection-id', requestId);
        
        // Update the actions
        const actions = connectionCard.querySelector('.request-actions');
        actions.className = 'connection-actions';
        actions.innerHTML = `
            <button class="btn-secondary btn-modern btn-sm" onclick="sendMessage(${requestId})">
                <i class="fas fa-envelope"></i>
                Message
            </button>
            <button class="btn-primary btn-modern btn-sm" onclick="viewProfile(${requestId})">
                <i class="fas fa-eye"></i>
                View
            </button>
        `;
        
        // Add to connections grid
        const connectionsGrid = document.getElementById('connections-grid');
        connectionsGrid.appendChild(connectionCard);
        
        // Remove from pending requests
        removeRequestCard(requestId);
        
        // Update stats
        updateConnectionStats();
    }
}

function removeRequestCard(requestId) {
    const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (requestCard) {
        requestCard.remove();
        updateConnectionStats();
    }
}

function updateConnectionStats() {
    // Update the pending requests count
    const pendingRequests = document.querySelectorAll('.request-card');
    const pendingCount = pendingRequests.length;
    
    // Update the widget value
    const pendingWidget = document.querySelector('.widget-value');
    if (pendingWidget) {
        pendingWidget.textContent = pendingCount;
    }
    
    // Update the tab badge
    const tabBadge = document.querySelector('.tab-btn[data-tab="pending-requests"] .tab-badge');
    if (tabBadge) {
        if (pendingCount > 0) {
            tabBadge.textContent = pendingCount;
            tabBadge.style.display = 'flex';
        } else {
            tabBadge.style.display = 'none';
        }
    }
}

// Withdraw Connection Request
async function withdrawRequest(requestId) {
    if (!confirm('Are you sure you want to withdraw this connection request?')) {
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        
        const response = await fetch('/connections/api/withdraw-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request withdrawn', 'info');
            
            // Update UI - remove from sent requests
            updateUIAfterRequestWithdrawn(requestId);
            
            // Refresh suggestions
            await refreshSuggestions();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to withdraw request', 'error');
        }
    } catch (error) {
        console.error('Error withdrawing request:', error);
        showNotification('Failed to withdraw request', 'error');
    }
}

function removeSentRequestCard(requestId) {
    const sentRequestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (sentRequestCard) {
        sentRequestCard.remove();
    }
}

// View Profile
function viewProfile(userId) {
    // Load user profile data
    fetch(`/connections/api/profile/${userId}`)
        .then(response => response.json())
        .then(data => {
            showProfileModal(data);
        })
        .catch(error => {
            console.error('Error loading profile:', error);
            showNotification('Failed to load profile. Please try again.', 'error');
        });
}

function showProfileModal(user) {
    const profileModal = document.getElementById('profile-modal');
    const profileModalBody = document.getElementById('profile-modal-body');
    
    // Populate modal with user data
    profileModalBody.innerHTML = `
        <div class="profile-modal-content">
            <div class="profile-header">
                <img src="/static/uploads/${user.profile_image || 'default-avatar.svg'}" alt="Profile" class="profile-avatar">
                <div class="profile-info">
                    <h3>${user.full_name}</h3>
                    <p class="profile-title">${user.title || 'Professional'}</p>
                    <p class="profile-company">${user.company || 'Company'}</p>
                    <p class="profile-location">${user.location || 'Location'}</p>
                </div>
            </div>
            ${user.bio ? `<div class="profile-bio"><p>${user.bio}</p></div>` : ''}
            <div class="profile-actions">
                <button class="btn-primary btn-modern" onclick="sendConnectionRequest(${user.id})">
                    <i class="fas fa-user-plus"></i>
                    Connect
                </button>
                <button class="btn-secondary btn-modern" onclick="sendMessage(${user.id})">
                    <i class="fas fa-envelope"></i>
                    Message
                </button>
            </div>
        </div>
    `;
    
    profileModal.classList.add('active');
}

// Send Message
function sendMessage(userId) {
    // Implement message functionality
    console.log('Send message to user:', userId);
    showNotification('Message functionality coming soon!', 'info');
}

// Show Connection Modal
function showConnectionModal() {
    const connectionModal = document.getElementById('connection-modal');
    connectionModal.classList.add('active');
}

// Show Message Modal
function showMessageModal() {
    showNotification('Message functionality coming soon!', 'info');
}

// Show Invite Modal
function showInviteModal() {
    showNotification('Invite functionality coming soon!', 'info');
}

// Export Network Data
function exportNetworkData() {
    // Implement network export functionality
    showNotification('Export functionality coming soon!', 'info');
}

// Notification System
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
    
    // Handle close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Enhanced search with debouncing
const debouncedSearch = debounce(performConnectionSearch, 300);

// Initialize enhanced search if element exists
document.addEventListener('DOMContentLoaded', function() {
    const connectionSearch = document.getElementById('connection-search');
    if (connectionSearch) {
        connectionSearch.addEventListener('input', function() {
            debouncedSearch(this.value);
        });
    }
});

// Connection Management Functions
async function sendConnectionRequest(userId, message = '') {
    try {
        const formData = new FormData();
        formData.append('receiver_id', userId);
        if (message) {
            formData.append('message', message);
        }
        
        const response = await fetch('/connections/api/send-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request sent successfully!', 'success');
            
            // Update UI - remove from suggestions, add to sent requests
            updateUIAfterRequestSent(userId);
            
            // Refresh suggestions
            await refreshSuggestions();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to send connection request', 'error');
        }
    } catch (error) {
        console.error('Error sending connection request:', error);
        showNotification('Failed to send connection request', 'error');
    }
}

async function acceptRequest(requestId) {
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        formData.append('response', 'accept');
        
        const response = await fetch('/connections/api/respond-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request accepted!', 'success');
            
            // Update UI - remove from pending, add to connections
            updateUIAfterRequestAccepted(requestId);
            
            // Refresh all data
            await refreshAllConnectionData();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to accept request', 'error');
        }
    } catch (error) {
        console.error('Error accepting request:', error);
        showNotification('Failed to accept request', 'error');
    }
}

async function declineRequest(requestId) {
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        formData.append('response', 'decline');
        
        const response = await fetch('/connections/api/respond-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request declined', 'info');
            
            // Update UI - remove from pending
            updateUIAfterRequestDeclined(requestId);
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to decline request', 'error');
        }
    } catch (error) {
        console.error('Error declining request:', error);
        showNotification('Failed to decline request', 'error');
    }
}

async function withdrawRequest(requestId) {
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        
        const response = await fetch('/connections/api/withdraw-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request withdrawn', 'info');
            
            // Update UI - remove from sent requests
            updateUIAfterRequestWithdrawn(requestId);
            
            // Refresh suggestions
            await refreshSuggestions();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to withdraw request', 'error');
        }
    } catch (error) {
        console.error('Error withdrawing request:', error);
        showNotification('Failed to withdraw request', 'error');
    }
}

async function removeConnection(connectionId) {
    if (!confirm('Are you sure you want to remove this connection?')) {
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('connection_id', connectionId);
        
        const response = await fetch('/connections/api/remove-connection', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection removed successfully', 'success');
            
            // Update UI - remove from connections
            updateUIAfterConnectionRemoved(connectionId);
            
            // Refresh stats
            await refreshConnectionStats();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to remove connection', 'error');
        }
    } catch (error) {
        console.error('Error removing connection:', error);
        showNotification('Failed to remove connection', 'error');
    }
}

async function cancelRequest(requestId) {
    try {
        const formData = new FormData();
        formData.append('request_id', requestId);
        
        const response = await fetch('/connections/api/cancel-request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showNotification('Connection request cancelled', 'info');
            
            // Update UI - remove from sent requests
            updateUIAfterRequestCancelled(requestId);
            
            // Refresh suggestions
            await refreshSuggestions();
            
        } else {
            const error = await response.json();
            showNotification(error.detail || 'Failed to cancel request', 'error');
        }
    } catch (error) {
        console.error('Error cancelling request:', error);
        showNotification('Failed to cancel request', 'error');
    }
}

// UI Update Functions
function updateUIAfterRequestSent(userId) {
    // Remove from suggestions
    const suggestionCard = document.querySelector(`[data-suggestion-id="${userId}"]`);
    if (suggestionCard) {
        suggestionCard.remove();
    }
    
    // Update suggestions count
    updateSuggestionsCount();
}

function updateUIAfterRequestAccepted(requestId) {
    // Remove from pending requests
    const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (requestCard) {
        requestCard.remove();
    }
    
    // Update pending requests count
    updatePendingRequestsCount();
}

function updateUIAfterRequestDeclined(requestId) {
    // Remove from pending requests
    const requestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (requestCard) {
        requestCard.remove();
    }
    
    // Update pending requests count
    updatePendingRequestsCount();
}

function updateUIAfterRequestWithdrawn(requestId) {
    // Remove from sent requests
    const sentRequestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (sentRequestCard) {
        sentRequestCard.remove();
    }
    
    // Update sent requests count
    updateSentRequestsCount();
}

function updateUIAfterConnectionRemoved(connectionId) {
    // Remove from connections
    const connectionCard = document.querySelector(`[data-connection-id="${connectionId}"]`);
    if (connectionCard) {
        connectionCard.remove();
    }
    
    // Update connections count
    updateConnectionsCount();
}

function updateUIAfterRequestCancelled(requestId) {
    // Remove from sent requests
    const sentRequestCard = document.querySelector(`[data-request-id="${requestId}"]`);
    if (sentRequestCard) {
        sentRequestCard.remove();
    }
    
    // Update sent requests count
    updateSentRequestsCount();
}

// Count Update Functions
function updateSuggestionsCount() {
    const suggestionsContainer = document.getElementById('suggestions-container');
    const count = suggestionsContainer ? suggestionsContainer.children.length : 0;
    
    // Update tab badge if exists
    const suggestionsTab = document.querySelector('[data-tab="suggestions"]');
    if (suggestionsTab) {
        let badge = suggestionsTab.querySelector('.tab-badge');
        if (count > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'tab-badge';
                suggestionsTab.appendChild(badge);
            }
            badge.textContent = count;
        } else if (badge) {
            badge.remove();
        }
    }
}

function updatePendingRequestsCount() {
    const requestsContainer = document.getElementById('requests-container');
    const count = requestsContainer ? requestsContainer.children.length : 0;
    
    // Update tab badge
    const pendingTab = document.querySelector('[data-tab="pending-requests"]');
    if (pendingTab) {
        let badge = pendingTab.querySelector('.tab-badge');
        if (count > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'tab-badge';
                pendingTab.appendChild(badge);
            }
            badge.textContent = count;
        } else if (badge) {
            badge.remove();
        }
    }
    
    // Update stats widget
    const statsWidget = document.querySelector('.widget:has(.widget-title:contains("Pending Requests"))');
    if (statsWidget) {
        const valueElement = statsWidget.querySelector('.widget-value');
        if (valueElement) {
            valueElement.textContent = count;
        }
    }
}

function updateSentRequestsCount() {
    const sentRequestsContainer = document.getElementById('sent-requests-container');
    const count = sentRequestsContainer ? sentRequestsContainer.children.length : 0;
    
    // Update stats widget if exists
    const statsWidget = document.querySelector('.widget:has(.widget-title:contains("Sent Requests"))');
    if (statsWidget) {
        const valueElement = statsWidget.querySelector('.widget-value');
        if (valueElement) {
            valueElement.textContent = count;
        }
    }
}

function updateConnectionsCount() {
    const connectionsGrid = document.getElementById('connections-grid');
    const count = connectionsGrid ? connectionsGrid.children.length : 0;
    
    // Update stats widget
    const statsWidget = document.querySelector('.widget:has(.widget-title:contains("Total Connections"))');
    if (statsWidget) {
        const valueElement = statsWidget.querySelector('.widget-value');
        if (valueElement) {
            valueElement.textContent = count;
        }
    }
}

// Refresh Functions
async function refreshSuggestions() {
    try {
        const response = await fetch('/connections/api/suggestions?page=1&limit=10');
        if (response.ok) {
            const data = await response.json();
            updateSuggestionsUI(data.suggestions);
        }
    } catch (error) {
        console.error('Error refreshing suggestions:', error);
    }
}

async function refreshAllConnectionData() {
    try {
        // Refresh connections
        const connectionsResponse = await fetch('/connections/api/connections?page=1&limit=20');
        if (connectionsResponse.ok) {
            const connectionsData = await connectionsResponse.json();
            updateConnectionsUI(connectionsData.connections);
        }
        
        // Refresh pending requests
        const pendingResponse = await fetch('/connections/api/pending-requests?page=1&limit=20');
        if (pendingResponse.ok) {
            const pendingData = await pendingResponse.json();
            updatePendingRequestsUI(pendingData.requests);
        }
        
        // Refresh sent requests
        const sentResponse = await fetch('/connections/api/sent-requests?page=1&limit=20');
        if (sentResponse.ok) {
            const sentData = await sentResponse.json();
            updateSentRequestsUI(sentData.requests);
        }
        
        // Refresh stats
        await refreshConnectionStats();
        
    } catch (error) {
        console.error('Error refreshing connection data:', error);
    }
}

async function refreshConnectionStats() {
    try {
        const response = await fetch('/connections/api/stats');
        if (response.ok) {
            const stats = await response.json();
            updateStatsUI(stats);
        }
    } catch (error) {
        console.error('Error refreshing stats:', error);
    }
}

// UI Update Functions
function updateSuggestionsUI(suggestions) {
    const container = document.getElementById('suggestions-container');
    if (!container) return;
    
    container.innerHTML = suggestions.map(suggestion => `
        <div class="suggestion-card" data-suggestion-id="${suggestion.id}">
            <div class="suggestion-header">
                <img src="/static/uploads/${suggestion.profile_image || 'default-avatar.svg'}" alt="Profile" class="suggestion-avatar">
                <div class="suggestion-info">
                    <h3>${suggestion.full_name}</h3>
                    <p class="suggestion-title">${suggestion.title || 'Professional'}</p>
                    <p class="suggestion-company">${suggestion.company || 'Company'}</p>
                    <div class="suggestion-reason">
                        <i class="fas fa-lightbulb"></i>
                        <span>${suggestion.reason}</span>
                    </div>
                    <div class="suggestion-mutual">
                        <i class="fas fa-link"></i>
                        <span>${suggestion.mutual_count} mutual connections</span>
                    </div>
                </div>
            </div>
            <div class="suggestion-actions">
                <button class="btn-primary btn-modern" onclick="sendConnectionRequest(${suggestion.id})">
                    <i class="fas fa-user-plus"></i>
                    Connect
                </button>
                <button class="btn-secondary btn-modern btn-sm" onclick="viewProfile(${suggestion.id})">
                    <i class="fas fa-eye"></i>
                    View Profile
                </button>
            </div>
        </div>
    `).join('');
    
    updateSuggestionsCount();
}

function updateConnectionsUI(connections) {
    const container = document.getElementById('connections-grid');
    if (!container) return;
    
    container.innerHTML = connections.map(connection => `
        <div class="connection-card" data-connection-id="${connection.id}">
            <div class="connection-header">
                <img src="/static/uploads/${connection.user.profile_image || 'default-avatar.svg'}" alt="Profile" class="connection-avatar">
                <div class="connection-info">
                    <h3>${connection.user.full_name}</h3>
                    <p class="connection-title">${connection.user.title || 'Professional'}</p>
                    <p class="connection-company">${connection.user.company || 'Company'}</p>
                    <div class="connection-mutual">
                        <i class="fas fa-link"></i>
                        <span>${connection.mutual_count || 0} mutual connections</span>
                    </div>
                </div>
                <div class="connection-actions">
                    <button class="btn-secondary btn-modern btn-sm" onclick="sendMessage(${connection.user.id})">
                        <i class="fas fa-envelope"></i>
                        Message
                    </button>
                    <button class="btn-secondary btn-modern btn-sm" onclick="viewProfile(${connection.user.id})">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                    <button class="btn-danger btn-modern btn-sm" onclick="removeConnection(${connection.id})">
                        <i class="fas fa-user-minus"></i>
                        Remove
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    updateConnectionsCount();
}

function updatePendingRequestsUI(requests) {
    const container = document.getElementById('requests-container');
    if (!container) return;
    
    container.innerHTML = requests.map(request => `
        <div class="request-card" data-request-id="${request.id}">
            <div class="request-header">
                <img src="/static/uploads/${request.sender.profile_image || 'default-avatar.svg'}" alt="Profile" class="request-avatar">
                <div class="request-info">
                    <h3>${request.sender.full_name}</h3>
                    <p class="request-title">${request.sender.title || 'Professional'}</p>
                    <p class="request-company">${request.sender.company || 'Company'}</p>
                    ${request.message ? `<p class="request-message">${request.message}</p>` : ''}
                    <div class="request-mutual">
                        <i class="fas fa-link"></i>
                        <span>${request.mutual_count || 0} mutual connections</span>
                    </div>
                </div>
            </div>
            <div class="request-actions">
                <button class="btn-primary btn-modern" onclick="acceptRequest(${request.id})">
                    <i class="fas fa-check"></i>
                    Accept
                </button>
                <button class="btn-secondary btn-modern" onclick="declineRequest(${request.id})">
                    <i class="fas fa-times"></i>
                    Decline
                </button>
                <button class="btn-secondary btn-modern btn-sm" onclick="viewProfile(${request.sender.id})">
                    <i class="fas fa-eye"></i>
                    View Profile
                </button>
            </div>
        </div>
    `).join('');
    
    updatePendingRequestsCount();
}

function updateSentRequestsUI(requests) {
    const container = document.getElementById('sent-requests-container');
    if (!container) return;
    
    container.innerHTML = requests.map(request => `
        <div class="sent-request-card" data-request-id="${request.id}">
            <div class="sent-request-header">
                <img src="/static/uploads/${request.receiver.profile_image || 'default-avatar.svg'}" alt="Profile" class="sent-request-avatar">
                <div class="sent-request-info">
                    <h3>${request.receiver.full_name}</h3>
                    <p class="sent-request-title">${request.receiver.title || 'Professional'}</p>
                    <p class="sent-request-company">${request.receiver.company || 'Company'}</p>
                    <div class="sent-request-status">
                        <span class="status-badge status-pending">Pending</span>
                        <span class="sent-date">Sent ${new Date(request.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
            <div class="sent-request-actions">
                <button class="btn-secondary btn-modern btn-sm" onclick="cancelRequest(${request.id})">
                    <i class="fas fa-times"></i>
                    Cancel
                </button>
                <button class="btn-secondary btn-modern btn-sm" onclick="viewProfile(${request.receiver.id})">
                    <i class="fas fa-eye"></i>
                    View Profile
                </button>
            </div>
        </div>
    `).join('');
    
    updateSentRequestsCount();
}

function updateStatsUI(stats) {
    // Update stats widgets
    const totalConnectionsWidget = document.querySelector('.widget:has(.widget-title:contains("Total Connections"))');
    if (totalConnectionsWidget) {
        const valueElement = totalConnectionsWidget.querySelector('.widget-value');
        if (valueElement) {
            valueElement.textContent = stats.total_connections || 0;
        }
    }
    
    const pendingRequestsWidget = document.querySelector('.widget:has(.widget-title:contains("Pending Requests"))');
    if (pendingRequestsWidget) {
        const valueElement = pendingRequestsWidget.querySelector('.widget-value');
        if (valueElement) {
            valueElement.textContent = stats.pending_requests || 0;
        }
    }
    
    const mutualConnectionsWidget = document.querySelector('.widget:has(.widget-title:contains("Mutual Connections"))');
    if (mutualConnectionsWidget) {
        const valueElement = mutualConnectionsWidget.querySelector('.widget-value');
        if (valueElement) {
            valueElement.textContent = stats.mutual_connections || 0;
        }
    }
}
