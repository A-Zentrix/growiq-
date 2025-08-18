// LinkedIn-Style Messaging System JavaScript

// Global variables
let currentConversationId = null;
let currentConversationUser = null;
let websocket = null;
let typingTimeout = null;
let messagePage = 1;
let hasMoreMessages = true;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeMessaging();
    setupEventListeners();
    setupWebSocket();
});

// Initialize Messaging System
function initializeMessaging() {
    console.log('Initializing LinkedIn-style messaging system...');
    
    // Initialize emoji picker
    initializeEmojiPicker();
    
    // Setup message input auto-resize
    setupMessageInput();
    
    // Setup search functionality
    setupSearch();
}

// Setup Event Listeners
function setupEventListeners() {
    // Message input events
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('input', handleMessageInput);
        messageInput.addEventListener('keydown', handleMessageKeydown);
        messageInput.addEventListener('paste', handleMessagePaste);
    }
    
    // Search functionality
    const conversationSearch = document.getElementById('conversationSearch');
    if (conversationSearch) {
        conversationSearch.addEventListener('input', handleConversationSearch);
    }
    
    // Connection search in new message modal
    const connectionSearch = document.getElementById('connectionSearch');
    if (connectionSearch) {
        connectionSearch.addEventListener('input', handleConnectionSearch);
    }
    
    // Modal close events
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// Setup WebSocket Connection
function setupWebSocket() {
    if (!currentUserId) return;
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/messaging/ws/${currentUserId}`;
    
    websocket = new WebSocket(wsUrl);
    
    websocket.onopen = function() {
        console.log('WebSocket connected');
    };
    
    websocket.onmessage = function(event) {
            const data = JSON.parse(event.data);
            handleWebSocketMessage(data);
        };
        
    websocket.onclose = function() {
        console.log('WebSocket disconnected');
        // Reconnect after 3 seconds
        setTimeout(setupWebSocket, 3000);
    };
    
    websocket.onerror = function(error) {
            console.error('WebSocket error:', error);
        };
}

// Handle WebSocket Messages
function handleWebSocketMessage(data) {
    switch (data.type) {
        case 'new_message':
            handleNewMessage(data);
            break;
        case 'typing_indicator':
            handleTypingIndicator(data);
            break;
        default:
            console.log('Unknown message type:', data.type);
    }
}

// Handle New Message from WebSocket
function handleNewMessage(data) {
    if (data.conversation_id === currentConversationId) {
        // Add message to current conversation
        addMessageToChat(data.message, false);
        scrollToBottom();
        
        // Mark conversation as read
        markConversationAsRead(data.conversation_id);
    }
    
    // Update conversation list
    updateConversationInList(data.conversation_id, data.message);
}

// Handle Typing Indicator
function handleTypingIndicator(data) {
    if (data.conversation_id === currentConversationId) {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            if (data.is_typing) {
                typingIndicator.style.display = 'block';
            } else {
                typingIndicator.style.display = 'none';
            }
        }
    }
}

// Setup Message Input
function setupMessageInput() {
    const messageInput = document.getElementById('messageInput');
    if (!messageInput) return;
    
    // Auto-resize textarea
    messageInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 100) + 'px';
        
        // Enable/disable send button
        const sendBtn = document.getElementById('sendMessageBtn');
        if (sendBtn) {
            sendBtn.disabled = this.value.trim().length === 0;
        }
    });
}

// Handle Message Input
function handleMessageInput() {
    const messageInput = document.getElementById('messageInput');
    if (!messageInput || !currentConversationId) return;
    
    // Send typing indicator
    sendTypingIndicator(true);
    
    // Clear previous timeout
    if (typingTimeout) {
        clearTimeout(typingTimeout);
    }
    
    // Set new timeout to stop typing indicator
    typingTimeout = setTimeout(() => {
        sendTypingIndicator(false);
    }, 1000);
}

// Handle Message Keydown
function handleMessageKeydown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Handle Message Paste
function handleMessagePaste(event) {
    // Handle file paste if needed
    const items = (event.clipboardData || event.originalEvent.clipboardData).items;
    for (let item of items) {
        if (item.kind === 'file') {
            const file = item.getAsFile();
            handleFileUpload(file);
            break;
        }
    }
}

// Send Typing Indicator
function sendTypingIndicator(isTyping) {
    if (!websocket || !currentConversationId) return;
    
    const data = {
        type: 'typing',
        conversation_id: currentConversationId,
        is_typing: isTyping
    };
    
    websocket.send(JSON.stringify(data));
}

// Send Message
async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    if (!messageInput || !currentConversationId) return;
    
    const content = messageInput.value.trim();
    if (!content) return;
    
    try {
        // Disable send button
        const sendBtn = document.getElementById('sendMessageBtn');
        if (sendBtn) {
            sendBtn.disabled = true;
        }
        
        // Create form data
        const formData = new FormData();
        formData.append('content', content);
        formData.append('message_type', 'text');
        
        // Send message
        const response = await fetch(`/messaging/conversations/${currentConversationId}/messages`, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            // Clear input
            messageInput.value = '';
            messageInput.style.height = 'auto';
            
            // Stop typing indicator
            sendTypingIndicator(false);
            
            // Add message to chat (optimistic update)
            const messageData = {
                id: Date.now(), // Temporary ID
                content: content,
                message_type: 'text',
                sender_id: currentUserId,
                receiver_id: currentConversationUser.id,
                created_at: new Date().toISOString(),
                is_read: false
            };
            
            addMessageToChat(messageData, true);
            scrollToBottom();
            
            // Update conversation in list
            updateConversationInList(currentConversationId, messageData);
        } else {
            throw new Error('Failed to send message');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Failed to send message. Please try again.');
    }
}

// Open Conversation
async function openConversation(conversationId, userName, userImage, userTitle, userCompany) {
    try {
        // Update current conversation
        currentConversationId = conversationId;
        currentConversationUser = {
            id: conversationId,
            name: userName,
            image: userImage,
            title: userTitle,
            company: userCompany
        };
        
        // Update chat header
        updateChatHeader(userName, userImage, userTitle, userCompany);
        
        // Show chat input
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.style.display = 'block';
        }
        
        // Load messages
        await loadConversationMessages(conversationId);
        
        // Mark conversation as read
        await markConversationAsRead(conversationId);
        
        // Update active conversation in list
        updateActiveConversation(conversationId);
        
        // Scroll to bottom
        scrollToBottom();
        
    } catch (error) {
        console.error('Error opening conversation:', error);
        alert('Failed to load conversation. Please try again.');
    }
}

// Update Chat Header
function updateChatHeader(userName, userImage, userTitle, userCompany) {
    const chatHeader = document.getElementById('chatHeader');
    if (!chatHeader) return;
    
    chatHeader.innerHTML = `
        <div class="chat-user-info">
            <div class="chat-user-avatar">
                <img src="${userImage}" alt="${userName}" onerror="this.src='/static/uploads/default-avatar.svg'">
                <div class="online-indicator"></div>
            </div>
            <div class="chat-user-details">
                <h3>${userName}</h3>
                <p>${userTitle || 'Professional'}</p>
                <p class="company">${userCompany || ''}</p>
            </div>
            <div class="chat-actions">
                <button class="btn btn-secondary" onclick="archiveConversation(${currentConversationId})" title="Archive conversation">
                    <i class="fas fa-archive"></i>
                </button>
        </div>
        </div>
    `;
}

// Load Conversation Messages
async function loadConversationMessages(conversationId, page = 1) {
    try {
        const response = await fetch(`/messaging/conversations/${conversationId}/messages?page=${page}&limit=50`);
        
        if (!response.ok) {
            throw new Error('Failed to load messages');
        }
        
        const data = await response.json();
        
        // Clear messages if it's the first page
        if (page === 1) {
            const chatMessages = document.getElementById('chatMessages');
            if (chatMessages) {
                chatMessages.innerHTML = '';
            }
        }
        
        // Add messages to chat
        data.messages.forEach(message => {
            addMessageToChat(message, message.sender_id === currentUserId);
        });
        
        // Update pagination info
        messagePage = page;
        hasMoreMessages = data.has_more;
        
        // Add load more button if needed
        if (hasMoreMessages && page === 1) {
            addLoadMoreButton();
        }
        
    } catch (error) {
        console.error('Error loading messages:', error);
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Failed to load messages. Please try again.</p>
                </div>
            `;
        }
    }
}

// Add Message to Chat
function addMessageToChat(message, isSent) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = `message-bubble ${isSent ? 'sent' : 'received'}`;
    
    let messageContent = '';
    
    if (message.message_type === 'text') {
        messageContent = `
            <div class="message-content">${escapeHtml(message.content)}</div>
        `;
    } else if (message.message_type === 'file') {
        messageContent = `
            <div class="message-content">
                <div class="file-message">
                    <div class="file-icon">
                        <i class="fas fa-file"></i>
                    </div>
                    <div class="file-info">
                        <div class="file-name">${escapeHtml(message.file_name)}</div>
                        <div class="file-size">${formatFileSize(message.file_size)}</div>
                    </div>
                </div>
            </div>
        `;
    }
    
    messageElement.innerHTML = `
        ${messageContent}
        <div class="message-time">${formatMessageTime(message.created_at)}</div>
    `;
    
    // Add message to chat
    chatMessages.appendChild(messageElement);
}

// Add Load More Button
function addLoadMoreButton() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const loadMoreBtn = document.createElement('div');
    loadMoreBtn.className = 'load-more-messages';
    loadMoreBtn.innerHTML = `
        <button class="btn btn-secondary" onclick="loadMoreMessages()">
            <i class="fas fa-chevron-up"></i> Load More Messages
        </button>
    `;
    
    chatMessages.insertBefore(loadMoreBtn, chatMessages.firstChild);
}

// Load More Messages
async function loadMoreMessages() {
    if (!currentConversationId || !hasMoreMessages) return;
    
    try {
        await loadConversationMessages(currentConversationId, messagePage + 1);
    } catch (error) {
        console.error('Error loading more messages:', error);
    }
}

// Mark Conversation as Read
async function markConversationAsRead(conversationId) {
    try {
        await fetch(`/messaging/conversations/${conversationId}/read`, {
            method: 'PUT'
        });
        
        // Update unread count in conversation list
        updateUnreadCount(conversationId, 0);
        
    } catch (error) {
        console.error('Error marking conversation as read:', error);
    }
}

// Archive Conversation
async function archiveConversation(conversationId) {
    if (!confirm('Are you sure you want to archive this conversation?')) return;
    
    try {
        const response = await fetch(`/messaging/conversations/${conversationId}/archive`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            // Remove conversation from list
            removeConversationFromList(conversationId);
            
            // Show placeholder
            showChatPlaceholder();
            
            // Reset current conversation
            currentConversationId = null;
            currentConversationUser = null;
            
        } else {
            throw new Error('Failed to archive conversation');
        }
        
    } catch (error) {
        console.error('Error archiving conversation:', error);
        alert('Failed to archive conversation. Please try again.');
    }
}

// Show Chat Placeholder
function showChatPlaceholder() {
    const chatHeader = document.getElementById('chatHeader');
        const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    
    if (chatHeader) {
        chatHeader.innerHTML = `
            <div class="chat-placeholder">
                <i class="fas fa-comments"></i>
                <h3>Your messages</h3>
                <p>Select a conversation to start messaging</p>
            </div>
        `;
    }
    
        if (chatMessages) {
            chatMessages.innerHTML = `
                <div class="chat-placeholder-content">
                    <i class="fas fa-comments"></i>
                <h3>Welcome to CareerConnect Messaging</h3>
                <p>Connect with your professional network through secure messaging</p>
                </div>
            `;
        }
        
    if (chatInput) {
        chatInput.style.display = 'none';
    }
}

// Update Active Conversation
function updateActiveConversation(conversationId) {
    // Remove active class from all conversations
    const conversationItems = document.querySelectorAll('.conversation-item');
    conversationItems.forEach(item => {
        item.classList.remove('active');
    });
    
    // Add active class to current conversation
    const currentItem = document.querySelector(`[onclick*="${conversationId}"]`);
    if (currentItem) {
        currentItem.classList.add('active');
    }
}

// Update Conversation in List
function updateConversationInList(conversationId, message) {
    const conversationItem = document.querySelector(`[onclick*="${conversationId}"]`);
    if (!conversationItem) return;
    
    // Update last message preview
    const previewText = conversationItem.querySelector('.preview-text');
    if (previewText) {
        const isOwnMessage = message.sender_id === currentUserId;
        previewText.textContent = `${isOwnMessage ? 'You: ' : ''}${message.content}`;
    }
    
    // Update time
    const timeElement = conversationItem.querySelector('.conversation-time');
    if (timeElement) {
        timeElement.textContent = formatMessageTime(message.created_at);
    }
    
    // Move conversation to top
    const conversationsList = document.getElementById('conversationsList');
    if (conversationsList && conversationItem.parentNode === conversationsList) {
        conversationsList.insertBefore(conversationItem, conversationsList.firstChild);
    }
}

// Update Unread Count
function updateUnreadCount(conversationId, count) {
    const conversationItem = document.querySelector(`[onclick*="${conversationId}"]`);
    if (!conversationItem) return;
    
    let unreadBadge = conversationItem.querySelector('.unread-badge');
    
    if (count > 0) {
        if (!unreadBadge) {
            unreadBadge = document.createElement('span');
            unreadBadge.className = 'unread-badge';
            const conversationMeta = conversationItem.querySelector('.conversation-meta');
            if (conversationMeta) {
                conversationMeta.appendChild(unreadBadge);
            }
        }
        unreadBadge.textContent = count;
    } else if (unreadBadge) {
        unreadBadge.remove();
    }
}

// Remove Conversation from List
function removeConversationFromList(conversationId) {
    const conversationItem = document.querySelector(`[onclick*="${conversationId}"]`);
    if (conversationItem) {
        conversationItem.remove();
    }
}

// Setup Search
function setupSearch() {
    // Conversation search is handled by handleConversationSearch
    // Connection search is handled by handleConnectionSearch
}

// Handle Conversation Search
function handleConversationSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const conversationItems = document.querySelectorAll('.conversation-item');
    
    conversationItems.forEach(item => {
        const userName = item.querySelector('h4').textContent.toLowerCase();
        const userTitle = item.querySelector('.user-title').textContent.toLowerCase();
        
        if (userName.includes(searchTerm) || userTitle.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Handle Connection Search
function handleConnectionSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const connectionItems = document.querySelectorAll('.connection-item');
    
    connectionItems.forEach(item => {
        const userName = item.querySelector('h4').textContent.toLowerCase();
        const userTitle = item.querySelector('p').textContent.toLowerCase();
        const userCompany = item.querySelector('.company').textContent.toLowerCase();
        
        if (userName.includes(searchTerm) || userTitle.includes(searchTerm) || userCompany.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Show New Message Modal
function showNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Close New Message Modal
function closeNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Start Conversation
async function startConversation(userId, userName, userImage) {
    try {
        // Create conversation
        const formData = new FormData();
        formData.append('receiver_id', userId);
        
        const response = await fetch('/messaging/conversations', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const data = await response.json();
            
            // Close modal
            closeNewMessageModal();
            
            // Open conversation
            await openConversation(data.conversation_id, userName, userImage);
            
            } else {
            throw new Error('Failed to create conversation');
        }
        
    } catch (error) {
        console.error('Error starting conversation:', error);
        alert('Failed to start conversation. Please try again.');
    }
}

// Initialize Emoji Picker
function initializeEmojiPicker() {
    const emojiGrid = document.getElementById('emojiGrid');
    if (!emojiGrid) return;
    
    const emojis = ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'];
    
    emojis.forEach(emoji => {
        const emojiElement = document.createElement('div');
        emojiElement.className = 'emoji-item';
        emojiElement.textContent = emoji;
        emojiElement.onclick = () => insertEmoji(emoji);
        emojiGrid.appendChild(emojiElement);
    });
}

// Insert Emoji
function insertEmoji(emoji) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        const cursorPos = messageInput.selectionStart;
        const textBefore = messageInput.value.substring(0, cursorPos);
        const textAfter = messageInput.value.substring(cursorPos);
        
        messageInput.value = textBefore + emoji + textAfter;
        messageInput.selectionStart = cursorPos + emoji.length;
        messageInput.selectionEnd = cursorPos + emoji.length;
        
        // Trigger input event to update send button
        messageInput.dispatchEvent(new Event('input'));
    }
    
    closeEmojiPicker();
}

// Show Emoji Picker
function showEmojiPicker() {
    const modal = document.getElementById('emojiPickerModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Close Emoji Picker
function closeEmojiPicker() {
    const modal = document.getElementById('emojiPickerModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Attach File
function attachFile() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,.pdf,.doc,.docx,.txt';
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            handleFileUpload(file);
        }
    };
    input.click();
}

// Handle File Upload
async function handleFileUpload(file) {
    if (!currentConversationId) {
        alert('Please select a conversation first');
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('content', `Sent a file: ${file.name}`);
        formData.append('message_type', 'file');
        formData.append('file', file);
        
        const response = await fetch(`/messaging/conversations/${currentConversationId}/messages`, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            // File will be added to chat via WebSocket
            console.log('File uploaded successfully');
        } else {
            throw new Error('Failed to upload file');
        }
        
    } catch (error) {
        console.error('Error uploading file:', error);
        alert('Failed to upload file. Please try again.');
    }
}

// Close All Modals
function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.style.display = 'none';
    });
}

// Scroll to Bottom
function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatMessageTime(timestamp) {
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
        return 'Unknown';
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Show Archived Conversations
function showArchivedConversations() {
    // This would be implemented to show archived conversations
    alert('Archived conversations feature coming soon!');
}
