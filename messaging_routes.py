import logging
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Request, Form, Query, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.responses import HTMLResponse, JSONResponse
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, or_, func, desc, asc, text
from database import get_db
from models import User, Connection, Message, Conversation, Inbox
from auth_utils import get_current_user
from datetime import datetime, timedelta
import json
import os
import uuid
from pathlib import Path

# Initialize router
router = APIRouter(prefix="/messaging", tags=["messaging"])

# WebSocket connection manager for real-time messaging
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}
        self.user_conversations: Dict[int, List[int]] = {}  # user_id -> conversation_ids

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.active_connections[user_id] = websocket
        logging.info(f"User {user_id} connected to WebSocket")

    def disconnect(self, user_id: int):
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        if user_id in self.user_conversations:
            del self.user_conversations[user_id]
        logging.info(f"User {user_id} disconnected from WebSocket")

    async def send_personal_message(self, message: str, user_id: int):
        if user_id in self.active_connections:
            try:
                await self.active_connections[user_id].send_text(message)
            except Exception as e:
                logging.error(f"Error sending message to user {user_id}: {e}")
                self.disconnect(user_id)

    async def send_to_conversation(self, message_data: dict, conversation_id: int, exclude_user_id: int = None):
        """Send message to all users in a conversation"""
        # Get conversation participants
        db = next(get_db())
        try:
            conversation = db.query(Conversation).filter(Conversation.id == conversation_id).first()
            if conversation:
                participants = [conversation.user1_id, conversation.user2_id]
                for user_id in participants:
                    if user_id != exclude_user_id and user_id in self.active_connections:
                        try:
                            await self.active_connections[user_id].send_text(json.dumps(message_data))
                        except Exception as e:
                            logging.error(f"Error sending to user {user_id}: {e}")
                            self.disconnect(user_id)
        finally:
            db.close()

manager = ConnectionManager()

# ==================== MESSAGING PAGES ====================

@router.get("/", response_class=HTMLResponse)
async def messaging_page(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Main LinkedIn-style messaging page"""
    try:
        # Get user's conversations
        conversations = await get_user_conversations(current_user.id, db)
        
        # Get unread message counts
        unread_counts = await get_unread_message_counts(current_user.id, db)
        
        # Build HTML content using string formatting to avoid f-string conflicts
        html_template = """
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>CareerConnect - Messages</title>
                <link rel="stylesheet" href="/static/css/style.css">
                <link rel="stylesheet" href="/static/css/messaging.css">
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.1.1/css/all.min.css">
            </head>
            <body>
                <div class="messaging-container">
                    <!-- Header -->
                    <div class="messaging-header">
                        <div class="header-left">
                            <h1><i class="fas fa-comments"></i> Messaging</h1>
                            <span class="unread-badge" id="totalUnread">{unread_count}</span>
                        </div>
                        <div class="header-actions">
                            <button class="btn btn-primary" onclick="openNewMessageModal()">
                                <i class="fas fa-plus"></i> New Message
                            </button>
                            <button class="btn btn-secondary" onclick="toggleSearch()">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Main Layout -->
                    <div class="messaging-layout">
                        <!-- Conversations Panel -->
                        <div class="conversations-panel">
                            <div class="conversations-header">
                                <div class="search-container" id="searchContainer" style="display: none;">
                                    <input type="text" id="conversationSearch" placeholder="Search conversations..." class="search-input">
                                </div>
                                <div class="conversations-tabs">
                                    <button class="tab-btn active" data-tab="all">All</button>
                                    <button class="tab-btn" data-tab="unread">Unread</button>
                                    <button class="tab-btn" data-tab="archived">Archived</button>
                                </div>
                            </div>
                            
                            <div class="conversations-list" id="conversationsList">
                                <!-- Conversations will be loaded here -->
                            </div>
                        </div>

                        <!-- Chat Panel -->
                        <div class="chat-panel" id="chatPanel">
                            <div class="chat-placeholder" id="chatPlaceholder">
                                <div class="placeholder-content">
                                    <i class="fas fa-comments"></i>
                                    <h3>Select a conversation</h3>
                                    <p>Choose a conversation from the list to start messaging</p>
                                </div>
                            </div>
                            
                            <div class="chat-active" id="chatActive" style="display: none;">
                                <div class="chat-header">
                                    <div class="chat-user-info">
                                        <img src="/static/uploads/default-avatar.svg" alt="Profile" class="chat-user-avatar" id="chatUserAvatar">
                                        <div class="chat-user-details">
                                            <h3 id="chatUserName">User Name</h3>
                                            <span class="user-status" id="userStatus">Online</span>
                                        </div>
                                    </div>
                                    <div class="chat-actions">
                                        <button class="action-btn" onclick="toggleUserMenu()">
                                            <i class="fas fa-ellipsis-v"></i>
                                        </button>
                                    </div>
                                </div>
                                
                                <div class="chat-messages" id="chatMessages">
                                    <!-- Messages will be loaded here -->
                                </div>
                                
                                <div class="chat-input-container">
                                    <div class="input-actions">
                                        <button class="action-btn" onclick="toggleEmojiPicker()">
                                            <i class="far fa-smile"></i>
                                        </button>
                                        <button class="action-btn" onclick="openFileUpload()">
                                            <i class="fas fa-paperclip"></i>
                                        </button>
                                    </div>
                                    <div class="message-input-wrapper">
                                        <textarea 
                                            id="messageInput" 
                                            placeholder="Type a message..." 
                                            class="message-input"
                                            rows="1"
                                        ></textarea>
                                        <button class="send-btn" onclick="sendMessage()">
                                            <i class="fas fa-paper-plane"></i>
                                        </button>
                                    </div>
                                </div>
                                
                                <!-- Emoji Picker -->
                                <div class="emoji-picker" id="emojiPicker" style="display: none;">
                                    <div class="emoji-categories">
                                        <button class="emoji-category active" data-category="smileys">😊</button>
                                        <button class="tab-btn" data-category="animals">🐶</button>
                                        <button class="tab-btn" data-category="food">🍕</button>
                                        <button class="tab-btn" data-category="activities">⚽</button>
                                    </div>
                                    <div class="emoji-grid" id="emojiGrid">
                                        <!-- Emojis will be loaded here -->
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- New Message Modal -->
                <div class="modal" id="newMessageModal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>New Message</h3>
                            <button class="close-btn" onclick="closeNewMessageModal()">&times;</button>
                        </div>
                        <div class="modal-body">
                            <div class="search-container">
                                <input type="text" id="connectionSearch" placeholder="Search connections..." class="search-input">
                            </div>
                            <div class="connections-list" id="connectionsList">
                                <!-- Connections will be loaded here -->
                            </div>
                        </div>
                    </div>
                </div>

                <!-- User Menu Modal -->
                <div class="modal" id="userMenuModal">
                    <div class="modal-content user-menu">
                        <div class="menu-item" onclick="muteUser()">
                            <i class="fas fa-volume-mute"></i> Mute
                        </div>
                        <div class="menu-item" onclick="archiveConversation()">
                            <i class="fas fa-archive"></i> Archive
                        </div>
                        <div class="menu-item" onclick="blockUser()">
                            <i class="fas fa-ban"></i> Block
                        </div>
                        <div class="menu-item" onclick="reportUser()">
                            <i class="fas fa-flag"></i> Report
                        </div>
                    </div>
                </div>

                <!-- File Upload Modal -->
                <div class="modal" id="fileUploadModal">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>Send File</h3>
                            <button class="close-btn" onclick="closeFileUploadModal()">&times;</button>
                        </div>
                        <div class="modal-body">
                            <div class="file-upload-area">
                                <input type="file" id="fileInput" multiple accept="image/*,.pdf,.doc,.docx,.txt">
                                <div class="upload-placeholder">
                                    <i class="fas fa-cloud-upload-alt"></i>
                                    <p>Drag & drop files here or click to browse</p>
                                </div>
                            </div>
                            <div class="selected-files" id="selectedFiles"></div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" onclick="closeFileUploadModal()">Cancel</button>
                            <button class="btn btn-primary" onclick="sendFiles()">Send Files</button>
                        </div>
                    </div>
                </div>

                <!-- Scripts -->
                <script src="/static/js/messaging.js"></script>
                <script>
                    // Global variables
                    let currentUserId = {user_id};
                    let currentConversationId = null;
                    let currentConversationUser = null;
                    let websocket = null;
                    let typingTimeout = null;
                    let messagePage = 1;
                    let hasMoreMessages = true;
                    
                    // Initialize when page loads
                    document.addEventListener('DOMContentLoaded', function() {{
                        initializeMessaging();
                        setupEventListeners();
                        setupWebSocket();
                        loadConversations();
                    }});
                </script>
            </body>
            </html>
            """
        
        # Format the template with the required values
        html_content = html_template.format(
            unread_count=sum(unread_counts.values()),
            user_id=current_user.id
        )
            
        
        return HTMLResponse(content=html_content)
    except Exception as e:
        logging.error(f"Error rendering messaging page: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

# ==================== API ENDPOINTS ====================

@router.get("/conversations")
async def get_conversations(
    tab: str = Query("all", description="Tab filter: all, unread, archived"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's conversations with optional filtering"""
    try:
        conversations = await get_user_conversations(current_user.id, db, tab)
        return conversations
    except Exception as e:
        logging.error(f"Error getting conversations: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/conversations/{conversation_id}/messages")
async def get_messages(
    conversation_id: int,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get messages for a specific conversation"""
    try:
        # Verify user is part of conversation
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id,
            or_(Conversation.user1_id == current_user.id, Conversation.user2_id == current_user.id)
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Get messages with pagination
        offset = (page - 1) * limit
        messages = db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).order_by(desc(Message.created_at)).offset(offset).limit(limit).all()
        
        # Get total count for pagination
        total = db.query(Message).filter(Message.conversation_id == conversation_id).count()
        has_more = offset + limit < total
        
        # Format messages with sender info
        formatted_messages = []
        for message in messages:
            sender = db.query(User).filter(User.id == message.sender_id).first()
            formatted_messages.append({
                "id": message.id,
                "content": message.content,
                "message_type": message.message_type,
                "sender_id": message.sender_id,
                "receiver_id": message.receiver_id,
                "is_read": message.is_read,
                "created_at": message.created_at.isoformat(),
                "sender": {
                    "id": sender.id,
                    "full_name": sender.full_name,
                    "profile_image": sender.profile_image
                } if sender else None
            })
        
        return {
            "messages": formatted_messages,
            "has_more": has_more,
            "total": total,
            "page": page,
            "limit": limit
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting messages: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/conversations/{conversation_id}/messages")
async def create_message(
    conversation_id: int,
    message_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new message in a conversation"""
    try:
        # Verify user is part of conversation
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id,
            or_(Conversation.user1_id == current_user.id, Conversation.user2_id == current_user.id)
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Determine receiver
        receiver_id = conversation.user2_id if conversation.user1_id == current_user.id else conversation.user1_id
        
        # Create message
        message = Message(
            conversation_id=conversation_id,
            sender_id=current_user.id,
            receiver_id=receiver_id,
            content=message_data.get("content", ""),
            message_type=message_data.get("message_type", "text"),
            created_at=datetime.now()
        )
        
        db.add(message)
        
        # Update conversation
        conversation.last_message_at = datetime.now()
        conversation.last_message_content = message.content
        conversation.last_message_sender_id = current_user.id
        
        # Update unread count for receiver
        if conversation.user1_id == receiver_id:
            conversation.unread_count_user1 += 1
        else:
            conversation.unread_count_user2 += 1
        
        db.commit()
        db.refresh(message)
        
        # Send real-time notification
        await manager.send_to_conversation({
            "type": "new_message",
            "conversation_id": conversation_id,
            "message": {
                "id": message.id,
                "content": message.content,
                "message_type": message.message_type,
                "sender_id": message.sender_id,
                "receiver_id": message.receiver_id,
                "created_at": message.created_at.isoformat(),
                "sender": {
                    "id": current_user.id,
                    "full_name": current_user.full_name,
                    "profile_image": current_user.profile_image
                }
            }
        }, conversation_id, current_user.id)
        
        return message
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error creating message: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/conversations")
async def create_conversation(
    conversation_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new conversation with another user"""
    try:
        other_user_id = conversation_data.get("user_id")
        if not other_user_id:
            raise HTTPException(status_code=400, detail="user_id is required")
        
        # Check if conversation already exists
        existing_conversation = db.query(Conversation).filter(
            or_(
                and_(Conversation.user1_id == current_user.id, Conversation.user2_id == other_user_id),
                and_(Conversation.user1_id == other_user_id, Conversation.user2_id == current_user.id)
            )
        ).first()
        
        if existing_conversation:
            return {"id": existing_conversation.id, "message": "Conversation already exists"}
        
        # Create new conversation
        conversation = Conversation(
            user1_id=current_user.id,
            user2_id=other_user_id,
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        
        return {"id": conversation.id, "message": "Conversation created successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error creating conversation: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/conversations/{conversation_id}/read")
async def mark_conversation_read(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all messages in a conversation as read"""
    try:
        # Verify user is part of conversation
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id,
            or_(Conversation.user1_id == current_user.id, Conversation.user2_id == current_user.id)
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Mark all unread messages as read
        unread_messages = db.query(Message).filter(
            Message.conversation_id == conversation_id,
            Message.receiver_id == current_user.id,
            Message.is_read == False
        ).all()
        
        for message in unread_messages:
            message.is_read = True
            message.read_at = datetime.now()
        
        # Reset unread count
        if conversation.user1_id == current_user.id:
            conversation.unread_count_user1 = 0
        else:
            conversation.unread_count_user2 = 0
        
        db.commit()
        
        return {"message": "Conversation marked as read"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error marking conversation as read: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/messages/{message_id}/read")
async def mark_message_read(
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a specific message as read"""
    try:
        message = db.query(Message).filter(
            Message.id == message_id,
            Message.receiver_id == current_user.id
        ).first()
        
        if not message:
            raise HTTPException(status_code=404, detail="Message not found")
        
        message.is_read = True
        message.read_at = datetime.now()
        
        db.commit()
        
        # Send read receipt
        await manager.send_to_conversation({
            "type": "message_read",
            "message_id": message_id
        }, message.conversation_id, current_user.id)
        
        return {"message": "Message marked as read"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error marking message as read: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/connections")
async def get_connections(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's connections for starting new conversations"""
    try:
        connections = db.query(Connection).filter(
            Connection.user_id == current_user.id,
            Connection.status == "accepted"
        ).all()
        
        formatted_connections = []
        for connection in connections:
            other_user = db.query(User).filter(User.id == connection.connection_id).first()
            if other_user:
                formatted_connections.append({
                    "id": other_user.id,
                    "full_name": other_user.full_name,
                    "profile_image": other_user.profile_image,
                    "title": other_user.title,
                    "company": other_user.company
                })
        
        return formatted_connections
        
    except Exception as e:
        logging.error(f"Error getting connections: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/user/{user_id}")
async def get_user_details(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get details of a specific user"""
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return {
            "id": user.id,
            "full_name": user.full_name,
            "profile_image": user.profile_image,
            "title": user.title,
            "company": user.company
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting user details: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/unread-count")
async def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get total unread message count for current user"""
    try:
        total_unread = db.query(Message).filter(
            Message.receiver_id == current_user.id,
            Message.is_read == False
        ).count()
        
        return {"total": total_unread}
        
    except Exception as e:
        logging.error(f"Error getting unread count: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

# ==================== WEB SOCKET ENDPOINT ====================

@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: int,
    db: Session = Depends(get_db)
):
    """WebSocket endpoint for real-time messaging"""
    try:
        # Verify user exists
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            await websocket.close(code=4004, reason="User not found")
            return
        
        # Connect to WebSocket
        await manager.connect(websocket, user_id)
        
        try:
            while True:
                # Receive message from client
                data = await websocket.receive_text()
                message_data = json.loads(data)
                
                # Handle different message types
                if message_data.get("type") == "typing_indicator":
                    # Forward typing indicator to other users in conversation
                    conversation_id = message_data.get("conversation_id")
                    is_typing = message_data.get("is_typing", False)
                    
                    if conversation_id:
                        await manager.send_to_conversation({
                            "type": "typing_indicator",
                            "conversation_id": conversation_id,
                            "user_id": user_id,
                            "is_typing": is_typing
                        }, conversation_id, user_id)
                
        except WebSocketDisconnect:
            manager.disconnect(user_id)
            
    except Exception as e:
        logging.error(f"WebSocket error: {e}")
        if websocket.client_state.value != 3:  # Not closed
            await websocket.close(code=1011, reason="Internal error")

# ==================== HELPER FUNCTIONS ====================

async def get_user_conversations(user_id: int, db: Session, tab: str = "all") -> List[Dict]:
    """Get user's conversations with optional filtering"""
    try:
        query = db.query(Conversation).filter(
            or_(Conversation.user1_id == user_id, Conversation.user2_id == user_id)
        )
        
        # Apply tab filtering
        if tab == "unread":
            query = query.filter(
                or_(
                    and_(Conversation.user1_id == user_id, Conversation.unread_count_user1 > 0),
                    and_(Conversation.user2_id == user_id, Conversation.unread_count_user2 > 0)
                )
            )
        elif tab == "archived":
            query = query.filter(
                or_(
                    and_(Conversation.user1_id == user_id, Conversation.is_archived_user1 == True),
                    and_(Conversation.user2_id == user_id, Conversation.is_archived_user2 == True)
                )
            )
        
        conversations = query.order_by(desc(Conversation.last_message_at)).all()
        
        formatted_conversations = []
        for conversation in conversations:
            # Get other user details
            other_user_id = conversation.user2_id if conversation.user1_id == user_id else conversation.user1_id
            other_user = db.query(User).filter(User.id == other_user_id).first()
            
            if other_user:
                # Get unread count for current user
                unread_count = (conversation.unread_count_user1 if conversation.user1_id == user_id 
                              else conversation.unread_count_user2)
                
                formatted_conversations.append({
                    "id": conversation.id,
                    "other_user": {
                        "id": other_user.id,
                        "full_name": other_user.full_name,
                        "profile_image": other_user.profile_image
                    },
                    "last_message_at": conversation.last_message_at.isoformat() if conversation.last_message_at else None,
                    "last_message_content": conversation.last_message_content,
                    "unread_count": unread_count
                })
        
        return formatted_conversations
        
    except Exception as e:
        logging.error(f"Error getting user conversations: {e}")
        return []

async def get_unread_message_counts(user_id: int, db: Session) -> Dict[int, int]:
    """Get unread message counts for each conversation"""
    try:
        conversations = db.query(Conversation).filter(
            or_(Conversation.user1_id == user_id, Conversation.user2_id == user_id)
        ).all()
        
        unread_counts = {}
        for conversation in conversations:
            if conversation.user1_id == user_id:
                unread_counts[conversation.id] = conversation.unread_count_user1
            else:
                unread_counts[conversation.id] = conversation.unread_count_user2
        
        return unread_counts
        
    except Exception as e:
        logging.error(f"Error getting unread message counts: {e}")
        return {}

# ==================== MESSAGING SYSTEM ENABLED ====================
# Messaging system is now active and fully functional
