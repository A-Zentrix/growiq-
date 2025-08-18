// CareerConnect Inbox System JavaScript

// Global variables
let currentInboxItem = null;
let currentFilter = 'all';

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('CareerConnect Inbox System initialized');
    initializeEventListeners();
});

function initializeEventListeners() {
    // Filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.dataset.filter;
            setActiveFilter(filter);
            filterInboxItems(filter);
        });
    });
}

// ==================== FILTERING SYSTEM ====================
function setActiveFilter(filter) {
    currentFilter = filter;
    
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
}

function filterInboxItems(filter) {
    const inboxItems = document.querySelectorAll('.inbox-item');
    
    inboxItems.forEach(item => {
        const itemType = item.onclick.toString().match(/'([^']+)'/)[1];
        
        if (filter === 'all' || itemType === filter) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// ==================== INBOX ITEM VIEWING ====================
function viewInboxItem(itemId, itemType) {
    console.log('Viewing inbox item:', itemId, 'Type:', itemType);
    
    currentInboxItem = { id: itemId, type: itemType };
    
    // Update active item in list
    updateActiveInboxItem(itemId);
    
    // Load item details
    loadInboxItemDetails(itemId, itemType);
}

function updateActiveInboxItem(itemId) {
    // Remove active class from all items
    document.querySelectorAll('.inbox-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Add active class to current item
    const currentItem = document.querySelector(`[onclick*="${itemId}"]`);
    if (currentItem) {
        currentItem.classList.add('active');
    }
}

async function loadInboxItemDetails(itemId, itemType) {
    try {
        // For now, we'll show different content based on item type
        // In a real implementation, you'd fetch details from the API
        
        const detailPanel = document.querySelector('.inbox-detail-panel');
        if (!detailPanel) return;
        
        let content = '';
        
        switch (itemType) {
            case 'connection_request':
                content = renderConnectionRequestDetails(itemId);
                break;
            case 'message':
                content = renderMessageDetails(itemId);
                break;
            case 'notification':
                content = renderNotificationDetails(itemId);
                break;
            default:
                content = renderGenericDetails(itemId, itemType);
        }
        
        detailPanel.innerHTML = content;
        
        // Mark item as read
        markInboxItemAsRead(itemId);
        
    } catch (error) {
        console.error('Error loading inbox item details:', error);
    }
}

function renderConnectionRequestDetails(itemId) {
    return `
        <div class="inbox-detail-content">
            <div class="detail-header">
                <h3><i class="fas fa-user-plus"></i> Connection Request</h3>
                <div class="detail-actions">
                    <button class="btn btn-success" onclick="acceptConnection(${itemId})">
                        <i class="fas fa-check"></i> Accept
                    </button>
                    <button class="btn btn-danger" onclick="declineConnection(${itemId})">
                        <i class="fas fa-times"></i> Decline
                    </button>
                </div>
            </div>
            
            <div class="detail-body">
                <div class="sender-info">
                    <img src="/static/uploads/default-avatar.svg" alt="Sender" class="sender-avatar">
                    <div class="sender-details">
                        <h4>John Doe</h4>
                        <p>Software Engineer at Tech Corp</p>
                        <span class="sender-location">San Francisco, CA</span>
                    </div>
                </div>
                
                <div class="request-message">
                    <h5>Message:</h5>
                    <p>"Hi! I'd love to connect with you. I've been following your work in the industry and would like to network with fellow professionals."</p>
                </div>
                
                <div class="connection-stats">
                    <div class="stat-item">
                        <span class="stat-number">150+</span>
                        <span class="stat-label">Connections</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">5</span>
                        <span class="stat-label">Mutual Connections</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderMessageDetails(itemId) {
    return `
        <div class="inbox-detail-content">
            <div class="detail-header">
                <h3><i class="fas fa-comment"></i> New Message</h3>
                <div class="detail-actions">
                    <button class="btn btn-primary" onclick="replyToMessage(${itemId})">
                        <i class="fas fa-reply"></i> Reply
                    </button>
                    <button class="btn btn-secondary" onclick="viewConversation(${itemId})">
                        <i class="fas fa-comments"></i> View Chat
                    </button>
                </div>
            </div>
            
            <div class="detail-body">
                <div class="sender-info">
                    <img src="/static/uploads/default-avatar.svg" alt="Sender" class="sender-avatar">
                    <div class="sender-details">
                        <h4>Jane Smith</h4>
                        <p>Product Manager at Innovation Inc</p>
                        <span class="sender-location">New York, NY</span>
                    </div>
                </div>
                
                <div class="message-content">
                    <h5>Message:</h5>
                    <p>"Hey! I saw your recent post about career development. I'd love to discuss some opportunities with you. Are you available for a quick chat this week?"</p>
                </div>
                
                <div class="message-time">
                    <i class="fas fa-clock"></i>
                    <span>Sent 2 hours ago</span>
                </div>
            </div>
        </div>
    `;
}

function renderNotificationDetails(itemId) {
    return `
        <div class="inbox-detail-content">
            <div class="detail-header">
                <h3><i class="fas fa-bell"></i> Notification</h3>
                <div class="detail-actions">
                    <button class="btn btn-secondary" onclick="markAsRead(${itemId})">
                        <i class="fas fa-check-double"></i> Mark as Read
                    </button>
                </div>
            </div>
            
            <div class="detail-body">
                <div class="notification-content">
                    <h5>Your post got a new comment!</h5>
                    <p>Someone commented on your recent post about professional networking. Click to view the comment and engage with your network.</p>
                </div>
                
                <div class="notification-time">
                    <i class="fas fa-clock"></i>
                    <span>Received 1 hour ago</span>
                </div>
                
                <div class="notification-actions">
                    <button class="btn btn-outline" onclick="viewPost(${itemId})">
                        <i class="fas fa-eye"></i> View Post
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderGenericDetails(itemId, itemType) {
    return `
        <div class="inbox-detail-content">
            <div class="detail-header">
                <h3><i class="fas fa-info-circle"></i> Information</h3>
            </div>
            
            <div class="detail-body">
                <div class="generic-content">
                    <h5>Item Details</h5>
                    <p>This is a ${itemType} item with ID ${itemId}.</p>
                    <p>More details will be available soon.</p>
                </div>
            </div>
        </div>
    `;
}

// ==================== ACTION FUNCTIONS ====================
async function acceptConnection(itemId) {
    try {
        console.log('Accepting connection:', itemId);
        
        // In a real implementation, you'd call the API to accept the connection
        showNotification('Connection accepted successfully!', 'success');
        
        // Update the inbox item
        updateInboxItemStatus(itemId, 'accepted');
        
        // Refresh the detail view
        if (currentInboxItem) {
            loadInboxItemDetails(currentInboxItem.id, currentInboxItem.type);
        }
        
    } catch (error) {
        console.error('Error accepting connection:', error);
        showNotification('Failed to accept connection', 'error');
    }
}

async function declineConnection(itemId) {
    try {
        console.log('Declining connection:', itemId);
        
        // In a real implementation, you'd call the API to decline the connection
        showNotification('Connection declined', 'info');
        
        // Update the inbox item
        updateInboxItemStatus(itemId, 'declined');
        
        // Refresh the detail view
        if (currentInboxItem) {
            loadInboxItemDetails(currentInboxItem.id, currentInboxItem.type);
        }
        
    } catch (error) {
        console.error('Error declining connection:', error);
        showNotification('Failed to decline connection', 'error');
    }
}

function replyToMessage(itemId) {
    console.log('Replying to message:', itemId);
    
    // Redirect to messaging page
    window.location.href = `/messaging`;
}

function viewConversation(itemId) {
    console.log('Viewing conversation:', itemId);
    
    // Redirect to messaging page
    window.location.href = `/messaging`;
}

function viewPost(itemId) {
    console.log('Viewing post:', itemId);
    
    // Redirect to home page to view the post
    window.location.href = `/home`;
}

async function markAsRead(itemId) {
    try {
        console.log('Marking as read:', itemId);
        
        // In a real implementation, you'd call the API to mark as read
        showNotification('Marked as read', 'success');
        
        // Update the inbox item
        updateInboxItemStatus(itemId, 'read');
        
    } catch (error) {
        console.error('Error marking as read:', error);
        showNotification('Failed to mark as read', 'error');
    }
}

// ==================== UTILITY FUNCTIONS ====================
function updateInboxItemStatus(itemId, status) {
    const inboxItem = document.querySelector(`[onclick*="${itemId}"]`);
    if (inboxItem) {
        // Remove unread styling
        inboxItem.classList.remove('unread');
        
        // Remove unread badge
        const unreadBadge = inboxItem.querySelector('.unread-badge');
        if (unreadBadge) {
            unreadBadge.remove();
        }
        
        // Update status if needed
        if (status === 'accepted') {
            inboxItem.style.opacity = '0.6';
            inboxItem.style.pointerEvents = 'none';
        }
    }
}

async function markInboxItemAsRead(itemId) {
    try {
        // In a real implementation, you'd call the API to mark as read
        updateInboxItemStatus(itemId, 'read');
    } catch (error) {
        console.error('Error marking item as read:', error);
    }
}

function showNotification(message, type = 'info') {
    // Simple notification system
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        background: ${type === 'error' ? '#dc3545' : type === 'success' ? '#28a745' : '#17a2b8'};
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// ==================== CSS ANIMATIONS ====================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    .inbox-item.active {
        background-color: #e3f2fd;
        border-left: 4px solid #1a73e8;
    }
    
    .inbox-item.unread {
        background-color: #fff3cd;
        border-left: 4px solid #ffc107;
    }
    
    .detail-actions {
        display: flex;
        gap: 10px;
    }
    
    .sender-info {
        display: flex;
        align-items: center;
        margin-bottom: 20px;
        padding: 15px;
        background: #f8f9fa;
        border-radius: 8px;
    }
    
    .sender-avatar {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        margin-right: 15px;
    }
    
    .sender-details h4 {
        margin: 0 0 5px 0;
        color: #212529;
    }
    
    .sender-details p {
        margin: 0 0 5px 0;
        color: #6c757d;
    }
    
    .sender-location {
        font-size: 12px;
        color: #6c757d;
    }
    
    .request-message,
    .message-content,
    .notification-content {
        margin-bottom: 20px;
        padding: 15px;
        background: #f8f9fa;
        border-radius: 8px;
    }
    
    .connection-stats {
        display: flex;
        gap: 20px;
    }
    
    .stat-item {
        text-align: center;
        padding: 15px;
        background: white;
        border-radius: 8px;
        border: 1px solid #e9ecef;
    }
    
    .stat-number {
        display: block;
        font-size: 24px;
        font-weight: 600;
        color: #1a73e8;
    }
    
    .stat-label {
        font-size: 12px;
        color: #6c757d;
        text-transform: uppercase;
    }
    
    .message-time,
    .notification-time {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #6c757d;
        font-size: 14px;
        margin-top: 15px;
    }
    
    .notification-actions {
        margin-top: 20px;
    }
    
    .btn-outline {
        background: none;
        border: 1px solid #1a73e8;
        color: #1a73e8;
        padding: 8px 16px;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .btn-outline:hover {
        background: #1a73e8;
        color: white;
    }
`;
document.head.appendChild(style);
