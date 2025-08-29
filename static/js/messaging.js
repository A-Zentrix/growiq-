// LinkedIn-Style Messaging System JavaScript

// Global variables
let currentUserId = null;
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
    loadConversations();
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
    
    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    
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
        try {
            const data = JSON.parse(event.data);
            handleWebSocketMessage(data);
        } catch (e) {
            console.error('Error parsing WebSocket message:', e);
        }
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
        case 'message_read':
            handleMessageRead(data);
            break;
        default:
            console.log('Unknown message type:', data.type);
    }
}

// Handle new message from WebSocket
function handleNewMessage(data) {
    if (data.conversation_id === currentConversationId) {
        // Add message to current chat
        addMessageToChat(data.message);
        // Mark as read
        markMessageAsRead(data.message.id);
    }
    
    // Update conversation list
    updateConversationPreview(data.conversation_id, data.message);
    // Update unread count
    updateUnreadCount();
}

// Handle typing indicator
function handleTypingIndicator(data) {
    if (data.conversation_id === currentConversationId) {
        showTypingIndicator(data.user_id, data.is_typing);
    }
}

// Handle message read confirmation
function handleMessageRead(data) {
    // Update message status in chat
    updateMessageStatus(data.message_id, 'read');
}

// Load Conversations
async function loadConversations() {
    try {
        const response = await fetch('/messaging/conversations');
        if (response.ok) {
            const conversations = await response.json();
            displayConversations(conversations);
        } else {
            console.error('Failed to load conversations');
        }
    } catch (error) {
        console.error('Error loading conversations:', error);
    }
}

// Display Conversations
function displayConversations(conversations) {
    const conversationsList = document.getElementById('conversationsList');
    if (!conversationsList) return;
    
    if (conversations.length === 0) {
        conversationsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comments"></i>
                <h3>No conversations yet</h3>
                <p>Start a conversation with your connections</p>
            </div>
        `;
        return;
    }
    
    conversationsList.innerHTML = conversations.map(conversation => `
        <div class="conversation-item" onclick="selectConversation(${conversation.id}, ${conversation.other_user.id})">
            <img src="${conversation.other_user.profile_image || '/static/uploads/default-avatar.svg'}" 
                 alt="Profile" class="conversation-avatar">
            <div class="conversation-content">
                <div class="conversation-header">
                    <h4 class="conversation-name">${conversation.other_user.full_name}</h4>
                    <span class="conversation-time">${formatTime(conversation.last_message_at)}</span>
                </div>
                <p class="conversation-preview">${conversation.last_message_content || 'No messages yet'}</p>
            </div>
            ${conversation.unread_count > 0 ? `<span class="conversation-unread">${conversation.unread_count}</span>` : ''}
        </div>
    `).join('');
}

// Select Conversation
async function selectConversation(conversationId, userId) {
    currentConversationId = conversationId;
    currentConversationUser = userId;
    
    // Update UI
    document.getElementById('chatPlaceholder').style.display = 'none';
    document.getElementById('chatActive').style.display = 'flex';
    
    // Update active conversation in list
    document.querySelectorAll('.conversation-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    // Load conversation details and messages
    await loadConversationDetails(userId);
    await loadMessages(conversationId);
    
    // Mark conversation as read
    markConversationAsRead(conversationId);
}

// Load Conversation Details
async function loadConversationDetails(userId) {
    try {
        const response = await fetch(`/messaging/user/${userId}`);
        if (response.ok) {
            const user = await response.json();
            updateChatHeader(user);
        }
    } catch (error) {
        console.error('Error loading user details:', error);
    }
}

// Update Chat Header
function updateChatHeader(user) {
    document.getElementById('chatUserName').textContent = user.full_name;
    document.getElementById('chatUserAvatar').src = user.profile_image || '/static/uploads/default-avatar.svg';
    document.getElementById('userStatus').textContent = 'Online'; // You can implement real-time status
}

// Load Messages
async function loadMessages(conversationId, page = 1) {
    try {
        const response = await fetch(`/messaging/conversations/${conversationId}/messages?page=${page}&limit=50`);
        if (response.ok) {
            const data = await response.json();
            displayMessages(data.messages, page === 1);
            hasMoreMessages = data.has_more;
            messagePage = page;
        }
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

// Display Messages
function displayMessages(messages, clearExisting = true) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    if (clearExisting) {
        chatMessages.innerHTML = '';
    }
    
    messages.forEach(message => {
        addMessageToChat(message);
    });
    
    // Scroll to bottom
    if (clearExisting) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// Add Message to Chat
function addMessageToChat(message) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = `message ${message.sender_id === currentUserId ? 'sent' : 'received'}`;
    
    messageElement.innerHTML = `
        <img src="${message.sender.profile_image || '/static/uploads/default-avatar.svg'}" 
             alt="Profile" class="message-avatar">
        <div class="message-content">
            <div class="message-bubble">${message.content}</div>
            <div class="message-time">${formatTime(message.created_at)}</div>
        </div>
    `;
    
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Send Message
async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    
    if (!content || !currentConversationId) return;
    
    try {
        const response = await fetch(`/messaging/conversations/${currentConversationId}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ content })
        });
        
        if (response.ok) {
            const message = await response.json();
            addMessageToChat(message);
            messageInput.value = '';
            messageInput.style.height = 'auto';
            
            // Update conversation preview
            updateConversationPreview(currentConversationId, message);
        }
    } catch (error) {
        console.error('Error sending message:', error);
    }
}

// Handle Message Input
function handleMessageInput(event) {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    
    // Send typing indicator
    if (currentConversationId) {
        sendTypingIndicator(true);
    }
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
    // Handle file pastes if needed
    const items = event.clipboardData.items;
    for (let item of items) {
        if (item.type.indexOf('image') !== -1) {
            const file = item.getAsFile();
            handleFileUpload(file);
        }
    }
}

// Send Typing Indicator
function sendTypingIndicator(isTyping) {
    if (typingTimeout) {
        clearTimeout(typingTimeout);
    }
    
    if (isTyping) {
        // Send typing indicator
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send(JSON.stringify({
                type: 'typing_indicator',
                conversation_id: currentConversationId,
                is_typing: true
            }));
        }
        
        // Clear typing indicator after 3 seconds
        typingTimeout = setTimeout(() => {
            sendTypingIndicator(false);
        }, 3000);
    } else {
        // Send stop typing indicator
        if (websocket && websocket.readyState === WebSocket.OPEN) {
            websocket.send(JSON.stringify({
                type: 'typing_indicator',
                conversation_id: currentConversationId,
                is_typing: false
            }));
        }
    }
}

// Show Typing Indicator
function showTypingIndicator(userId, isTyping) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    let typingElement = document.getElementById('typingIndicator');
    
    if (isTyping) {
        if (!typingElement) {
            typingElement = document.createElement('div');
            typingElement.id = 'typingIndicator';
            typingElement.className = 'typing-indicator';
            typingElement.innerHTML = `
                <span>${userId === currentUserId ? 'You' : 'Someone'} is typing</span>
                <span class="typing-dots"></span>
            `;
            chatMessages.appendChild(typingElement);
        }
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } else {
        if (typingElement) {
            typingElement.remove();
        }
    }
}

// Mark Message as Read
async function markMessageAsRead(messageId) {
    try {
        await fetch(`/messaging/messages/${messageId}/read`, { method: 'POST' });
    } catch (error) {
        console.error('Error marking message as read:', error);
    }
}

// Mark Conversation as Read
async function markConversationAsRead(conversationId) {
    try {
        await fetch(`/messaging/conversations/${conversationId}/read`, { method: 'POST' });
        // Update unread count
        updateUnreadCount();
    } catch (error) {
        console.error('Error marking conversation as read:', error);
    }
}

// Update Message Status
function updateMessageStatus(messageId, status) {
    const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
    if (messageElement) {
        const statusElement = messageElement.querySelector('.message-status');
        if (statusElement) {
            statusElement.textContent = status;
            statusElement.className = `message-status ${status}`;
        }
    }
}

// Update Conversation Preview
function updateConversationPreview(conversationId, message) {
    const conversationElement = document.querySelector(`[data-conversation-id="${conversationId}"]`);
    if (conversationElement) {
        const previewElement = conversationElement.querySelector('.conversation-preview');
        const timeElement = conversationElement.querySelector('.conversation-time');
        
        if (previewElement) previewElement.textContent = message.content;
        if (timeElement) timeElement.textContent = formatTime(message.created_at);
    }
}

// Update Unread Count
async function updateUnreadCount() {
    try {
        const response = await fetch('/messaging/unread-count');
        if (response.ok) {
            const data = await response.json();
            const totalUnread = document.getElementById('totalUnread');
            if (totalUnread) {
                totalUnread.textContent = data.total;
            }
        }
    } catch (error) {
        console.error('Error updating unread count:', error);
    }
}

// Initialize Emoji Picker
function initializeEmojiPicker() {
    const emojiGrid = document.getElementById('emojiGrid');
    if (!emojiGrid) return;
    
    const emojis = {
        smileys: ['😊', '😂', '😍', '😎', '😭', '😡', '😱', '😴', '🤔', '😅', '😉', '😋', '😘', '😜', '😝', '😞'],
        animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔'],
        food: ['🍕', '🍔', '🍟', '🌭', '🍿', '🧂', '🥨', '🥯', '🥖', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓'],
        activities: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏉', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🎯', '🎳']
    };
    
    // Show default category (smileys)
    showEmojiCategory('smileys', emojis.smileys);
    
    // Setup category switching
    document.querySelectorAll('.emoji-category').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.emoji-category').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            showEmojiCategory(btn.dataset.category, emojis[btn.dataset.category]);
        });
    });
}

// Show Emoji Category
function showEmojiCategory(category, emojiList) {
    const emojiGrid = document.getElementById('emojiGrid');
    if (!emojiGrid) return;
    
    emojiGrid.innerHTML = emojiList.map(emoji => `
        <button class="emoji-item" onclick="insertEmoji('${emoji}')">${emoji}</button>
    `).join('');
}

// Insert Emoji
function insertEmoji(emoji) {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        const start = messageInput.selectionStart;
        const end = messageInput.selectionEnd;
        const text = messageInput.value;
        messageInput.value = text.substring(0, start) + emoji + text.substring(end);
        messageInput.focus();
        messageInput.setSelectionRange(start + emoji.length, start + emoji.length);
    }
    
    // Hide emoji picker
    toggleEmojiPicker();
}

// Toggle Emoji Picker
function toggleEmojiPicker() {
    const emojiPicker = document.getElementById('emojiPicker');
    if (emojiPicker) {
        emojiPicker.style.display = emojiPicker.style.display === 'none' ? 'block' : 'none';
    }
}

// Setup Message Input
function setupMessageInput() {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('focus', () => {
            messageInput.style.borderColor = '#0a66c2';
        });
        
        messageInput.addEventListener('blur', () => {
            messageInput.style.borderColor = '#ddd';
        });
    }
}

// Setup Search
function setupSearch() {
    // Search functionality is already set up in setupEventListeners
}

// Handle Conversation Search
function handleConversationSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const conversationItems = document.querySelectorAll('.conversation-item');
    
    conversationItems.forEach(item => {
        const name = item.querySelector('.conversation-name').textContent.toLowerCase();
        const preview = item.querySelector('.conversation-preview').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || preview.includes(searchTerm)) {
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
        const name = item.querySelector('h4').textContent.toLowerCase();
        const info = item.querySelector('p').textContent.toLowerCase();
        
        if (name.includes(searchTerm) || info.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Switch Tab
function switchTab(tabName) {
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Load conversations based on tab
    loadConversationsByTab(tabName);
}

// Load Conversations by Tab
async function loadConversationsByTab(tabName) {
    try {
        const response = await fetch(`/messaging/conversations?tab=${tabName}`);
        if (response.ok) {
            const conversations = await response.json();
            displayConversations(conversations);
        }
    } catch (error) {
        console.error('Error loading conversations by tab:', error);
    }
}

// Toggle Search
function toggleSearch() {
    const searchContainer = document.getElementById('searchContainer');
    if (searchContainer) {
        searchContainer.style.display = searchContainer.style.display === 'none' ? 'block' : 'none';
    }
}

// Open New Message Modal
async function openNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (modal) {
        modal.style.display = 'block';
        await loadConnections();
    }
}

// Close New Message Modal
function closeNewMessageModal() {
    const modal = document.getElementById('newMessageModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Load Connections
async function loadConnections() {
    try {
        const response = await fetch('/messaging/connections');
        if (response.ok) {
            const connections = await response.json();
            displayConnections(connections);
        }
    } catch (error) {
        console.error('Error loading connections:', error);
    }
}

// Display Connections
function displayConnections(connections) {
    const connectionsList = document.getElementById('connectionsList');
    if (!connectionsList) return;
    
    if (connections.length === 0) {
        connectionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No connections found</h3>
                <p>Connect with other professionals to start messaging</p>
            </div>
        `;
        return;
    }
    
    connectionsList.innerHTML = connections.map(connection => `
        <div class="connection-item" onclick="startConversation(${connection.id})">
            <img src="${connection.profile_image || '/static/uploads/default-avatar.svg'}" 
                 alt="Profile" class="connection-avatar">
            <div class="connection-info">
                <h4>${connection.full_name}</h4>
                <p>${connection.title || 'Professional'}</p>
            </div>
        </div>
    `).join('');
}

// Start Conversation
async function startConversation(userId) {
    try {
        const response = await fetch('/messaging/conversations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId })
        });
        
        if (response.ok) {
            const conversation = await response.json();
            closeNewMessageModal();
            selectConversation(conversation.id, userId);
        }
    } catch (error) {
        console.error('Error starting conversation:', error);
    }
}

// Toggle User Menu
function toggleUserMenu() {
    const modal = document.getElementById('userMenuModal');
    if (modal) {
        modal.style.display = modal.style.display === 'none' ? 'block' : 'none';
    }
}

// Mute User
function muteUser() {
    if (currentConversationId) {
        // Implement mute functionality
        console.log('Muting user in conversation:', currentConversationId);
    }
    closeAllModals();
}

// Archive Conversation
function archiveConversation() {
    if (currentConversationId) {
        // Implement archive functionality
        console.log('Archiving conversation:', currentConversationId);
    }
    closeAllModals();
}

// Block User
function blockUser() {
    if (currentConversationId) {
        // Implement block functionality
        console.log('Blocking user in conversation:', currentConversationId);
    }
    closeAllModals();
}

// Report User
function reportUser() {
    if (currentConversationId) {
        // Implement report functionality
        console.log('Reporting user in conversation:', currentConversationId);
    }
    closeAllModals();
}

// Open File Upload
function openFileUpload() {
    const modal = document.getElementById('fileUploadModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Close File Upload
function closeFileUpload() {
    const modal = document.getElementById('fileUploadModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Handle File Upload
function handleFileUpload(file) {
    // Implement file upload functionality
    console.log('File uploaded:', file.name);
}

// Send Files
async function sendFiles() {
    const fileInput = document.getElementById('fileInput');
    const files = fileInput.files;
    
    if (files.length === 0) return;
    
    try {
        const formData = new FormData();
        for (let file of files) {
            formData.append('files', file);
        }
        
        const response = await fetch(`/messaging/conversations/${currentConversationId}/files`, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            closeFileUpload();
            // Refresh messages to show new files
            loadMessages(currentConversationId, 1);
        }
    } catch (error) {
        console.error('Error sending files:', error);
    }
}

// Close All Modals
function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.style.display = 'none';
    });
}

// Format Time
function formatTime(timestamp) {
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
}

// Load More Messages
async function loadMoreMessages() {
    if (!hasMoreMessages || !currentConversationId) return;
    
    await loadMessages(currentConversationId, messagePage + 1);
}

// Scroll to Load More
function setupScrollToLoadMore() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    chatMessages.addEventListener('scroll', () => {
        if (chatMessages.scrollTop === 0 && hasMoreMessages) {
            loadMoreMessages();
        }
    });
}

// Initialize scroll to load more
setupScrollToLoadMore();
