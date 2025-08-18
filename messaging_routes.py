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
        
        return HTMLResponse(
            content=f"""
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
                    <div class="messaging-header">
                        <div class="header-left">
                            <h1><i class="fas fa-comments"></i> Messaging</h1>
                            <span class="unread-badge" id="totalUnread">{sum(unread_counts.values())}</span>
                        </div>
                        <div class="header-actions">
                            <button class="btn btn-primary" onclick="showNewMessageModal()">
                                <i class="fas fa-plus"></i> New Message
                            </button>
                            <button class="btn btn-secondary" onclick="showArchivedConversations()">
                                <i class="fas fa-archive"></i> Archived
                            </button>
                        </div>
                    </div>
                    
                    <div class="messaging-layout">
                        <!-- Conversations List -->
                        <div class="conversations-panel">
                            <div class="conversations-header">
                                <div class="search-box">
                                    <i class="fas fa-search"></i>
                                    <input type="text" id="conversationSearch" placeholder="Search messages...">
                                </div>
                            </div>
                            
                            <div class="conversations-list" id="conversationsList">
                                {render_conversations_list(conversations, current_user.id)}
                            </div>
                        </div>
                        
                        <!-- Chat Area -->
                        <div class="chat-panel">
                            <div class="chat-header" id="chatHeader">
                                <div class="chat-placeholder">
                                    <i class="fas fa-comments"></i>
                                    <h3>Your messages</h3>
                                    <p>Select a conversation to start messaging</p>
                                </div>
                            </div>
                            
                            <div class="chat-messages" id="chatMessages">
                                <div class="chat-placeholder-content">
                                    <i class="fas fa-comments"></i>
                                    <h3>Welcome to CareerConnect Messaging</h3>
                                    <p>Connect with your professional network through secure messaging</p>
                                </div>
                            </div>
                            
                            <div class="chat-input" id="chatInput" style="display: none;">
                                <div class="input-wrapper">
                                    <div class="input-actions">
                                        <button class="btn-attachment" onclick="attachFile()" title="Attach file">
                                            <i class="fas fa-paperclip"></i>
                                        </button>
                                        <button class="btn-emoji" onclick="showEmojiPicker()" title="Add emoji">
                                            <i class="fas fa-smile"></i>
                                        </button>
                                    </div>
                                    <div class="message-input-container">
                                        <textarea id="messageInput" placeholder="Write a message..." rows="1"></textarea>
                                        <button id="sendMessageBtn" onclick="sendMessage()" disabled>
                                            <i class="fas fa-paper-plane"></i>
                                        </button>
                                    </div>
                                </div>
                                <div class="typing-indicator" id="typingIndicator" style="display: none;">
                                    <span class="typing-text">Someone is typing...</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- New Message Modal -->
                <div id="newMessageModal" class="modal" style="display: none;">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h3>New Message</h3>
                            <span class="close" onclick="closeNewMessageModal()">&times;</span>
                        </div>
                        <div class="modal-body">
                            <div class="search-connections">
                                <input type="text" id="connectionSearch" placeholder="Search your connections...">
                            </div>
                            <div class="connections-list" id="connectionsList">
                                {render_connections_for_messaging(current_user.id, db)}
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Emoji Picker Modal -->
                <div id="emojiPickerModal" class="modal emoji-modal" style="display: none;">
                    <div class="modal-content emoji-content">
                        <div class="modal-header">
                            <h3>Add Emoji</h3>
                            <span class="close" onclick="closeEmojiPicker()">&times;</span>
                        </div>
                        <div class="modal-body">
                            <div class="emoji-grid" id="emojiGrid">
                                <!-- Emojis will be populated by JavaScript -->
                            </div>
                        </div>
                    </div>
                </div>
                
                <script src="/static/js/messaging.js"></script>
                <script>
                    // Initialize messaging with current user
                    var currentUserId = {current_user.id};
                    var currentUserName = "{current_user.full_name}";
                    var currentUserImage = "{current_user.profile_image or '/static/uploads/default-avatar.svg'}";
                </script>
            </body>
            </html>
            """
        )
        
    except Exception as e:
        logging.error(f"Error loading messaging page: {str(e)}")
        raise HTTPException(status_code=500, detail="Error loading messaging page")

# ==================== API ENDPOINTS ====================

@router.get("/conversations")
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's conversations"""
    try:
        conversations = await get_user_conversations(current_user.id, db)
        return {"conversations": conversations}
    except Exception as e:
        logging.error(f"Error getting conversations: {e}")
        raise HTTPException(status_code=500, detail="Error getting conversations")

@router.get("/conversations/{conversation_id}/messages")
async def get_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100)
):
    """Get messages for a specific conversation"""
    try:
        # Verify user is part of conversation
        conversation = db.query(Conversation).filter(
            and_(
                Conversation.id == conversation_id,
                or_(
                    Conversation.user1_id == current_user.id,
                    Conversation.user2_id == current_user.id
                )
            )
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Get messages with pagination
        offset = (page - 1) * limit
        messages = db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).order_by(desc(Message.created_at)).offset(offset).limit(limit).all()
        
        # Mark messages as read
        unread_messages = [msg for msg in messages if not msg.is_read and msg.receiver_id == current_user.id]
        for msg in unread_messages:
            msg.is_read = True
            msg.read_at = datetime.now()
        
        # Update unread count
        if current_user.id == conversation.user1_id:
            conversation.unread_count_user1 = max(0, conversation.unread_count_user1 - len(unread_messages))
        else:
            conversation.unread_count_user2 = max(0, conversation.unread_count_user2 - len(unread_messages))
        
        db.commit()
        
        # Format messages for response
        formatted_messages = []
        for msg in reversed(messages):  # Reverse to show oldest first
            formatted_messages.append({
                "id": msg.id,
                "content": msg.content,
                "message_type": msg.message_type,
                "sender_id": msg.sender_id,
                "receiver_id": msg.receiver_id,
                "is_read": msg.is_read,
                "created_at": msg.created_at.isoformat(),
                "file_path": msg.file_path,
                "file_name": msg.file_name,
                "reactions": json.loads(msg.reactions) if msg.reactions else {}
            })
        
        return {
            "messages": formatted_messages,
            "conversation_id": conversation_id,
            "has_more": len(messages) == limit
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error getting messages: {e}")
        raise HTTPException(status_code=500, detail="Error getting messages")

@router.post("/conversations/{conversation_id}/messages")
async def send_message(
    conversation_id: int,
    content: str = Form(...),
    message_type: str = Form("text"),
    file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message in a conversation"""
    try:
        # Verify user is part of conversation
        conversation = db.query(Conversation).filter(
            and_(
                Conversation.id == conversation_id,
                or_(
                    Conversation.user1_id == current_user.id,
                    Conversation.user2_id == current_user.id
                )
            )
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Determine receiver
        receiver_id = conversation.user2_id if conversation.user1_id == current_user.id else conversation.user1_id
        
        # Handle file upload if present
        file_path = None
        file_name = None
        file_size = None
        file_type = None
        
        if file:
            # Create upload directory if it doesn't exist
            upload_dir = Path("static/uploads/messages")
            upload_dir.mkdir(parents=True, exist_ok=True)
            
            # Generate unique filename
            file_extension = file.filename.split(".")[-1] if "." in file.filename else ""
            unique_filename = f"{uuid.uuid4()}.{file_extension}"
            file_path = str(upload_dir / unique_filename)
            
            # Save file
            with open(file_path, "wb") as buffer:
                content_bytes = await file.read()
                buffer.write(content_bytes)
                file_size = len(content_bytes)
            
            file_path = f"/static/uploads/messages/{unique_filename}"
            file_name = file.filename
            file_type = file.content_type
        
        # Create message
        message = Message(
            conversation_id=conversation_id,
            sender_id=current_user.id,
            receiver_id=receiver_id,
            content=content,
            message_type=message_type,
            file_path=file_path,
            file_name=file_name,
            file_size=file_size,
            file_type=file_type,
            reactions="{}"
        )
        
        db.add(message)
        
        # Update conversation
        conversation.last_message_at = datetime.now()
        conversation.last_message_content = content[:100] + "..." if len(content) > 100 else content
        conversation.last_message_sender_id = current_user.id
        
        # Update unread count for receiver
        if receiver_id == conversation.user1_id:
            conversation.unread_count_user1 += 1
        else:
            conversation.unread_count_user2 += 1
        
        db.commit()
        
        # Send real-time update
        message_data = {
            "type": "new_message",
            "message": {
                "id": message.id,
                "content": message.content,
                "message_type": message.message_type,
                "sender_id": message.sender_id,
                "receiver_id": message.receiver_id,
                "created_at": message.created_at.isoformat(),
                "file_path": file_path,
                "file_name": file_name
            },
            "conversation_id": conversation_id
        }
        
        await manager.send_to_conversation(message_data, conversation_id, current_user.id)
        
        return {"message": "Message sent successfully", "message_id": message.id}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error sending message: {e}")
        raise HTTPException(status_code=500, detail="Error sending message")

@router.post("/conversations")
async def create_conversation(
    receiver_id: int = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new conversation with a user"""
    try:
        # Check if users are connected
        connection = db.query(Connection).filter(
            and_(
                Connection.status == 'accepted',
                or_(
                    and_(Connection.user_id == current_user.id, Connection.connected_user_id == receiver_id),
                    and_(Connection.user_id == receiver_id, Connection.connected_user_id == current_user.id)
                )
            )
        ).first()
        
        if not connection:
            raise HTTPException(status_code=403, detail="You can only message your connections")
        
        # Check if conversation already exists
        existing_conversation = db.query(Conversation).filter(
            or_(
                and_(Conversation.user1_id == current_user.id, Conversation.user2_id == receiver_id),
                and_(Conversation.user1_id == receiver_id, Conversation.user2_id == current_user.id)
            )
        ).first()
        
        if existing_conversation:
            return {"conversation_id": existing_conversation.id, "message": "Conversation already exists"}
        
        # Create new conversation
        conversation = Conversation(
            user1_id=current_user.id,
            user2_id=receiver_id
        )
        
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        
        return {"conversation_id": conversation.id, "message": "Conversation created successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error creating conversation: {e}")
        raise HTTPException(status_code=500, detail="Error creating conversation")

@router.put("/conversations/{conversation_id}/read")
async def mark_conversation_read(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark all messages in a conversation as read"""
    try:
        # Verify user is part of conversation
        conversation = db.query(Conversation).filter(
            and_(
                Conversation.id == conversation_id,
                or_(
                    Conversation.user1_id == current_user.id,
                    Conversation.user2_id == current_user.id
                )
            )
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Mark all unread messages as read
        unread_messages = db.query(Message).filter(
            and_(
                Message.conversation_id == conversation_id,
                Message.receiver_id == current_user.id,
                Message.is_read == False
            )
        ).all()
        
        for msg in unread_messages:
            msg.is_read = True
            msg.read_at = datetime.now()
        
        # Update unread count
        if current_user.id == conversation.user1_id:
            conversation.unread_count_user1 = 0
        else:
            conversation.unread_count_user2 = 0
        
        db.commit()
        
        return {"message": "Conversation marked as read"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error marking conversation as read: {e}")
        raise HTTPException(status_code=500, detail="Error marking conversation as read")

@router.put("/conversations/{conversation_id}/archive")
async def archive_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Archive a conversation"""
    try:
        conversation = db.query(Conversation).filter(
            and_(
                Conversation.id == conversation_id,
                or_(
                    Conversation.user1_id == current_user.id,
                    Conversation.user2_id == current_user.id
                )
            )
        ).first()
        
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        
        # Set archive status
        if current_user.id == conversation.user1_id:
            conversation.is_archived_user1 = True
        else:
            conversation.is_archived_user2 = True
        
        db.commit()
        
        return {"message": "Conversation archived successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error archiving conversation: {e}")
        raise HTTPException(status_code=500, detail="Error archiving conversation")

# ==================== WEB SOCKET ENDPOINT ====================

@router.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int, db: Session = Depends(get_db)):
    """WebSocket endpoint for real-time messaging"""
    await manager.connect(websocket, user_id)
    
    try:
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Handle different message types
            if message_data["type"] == "typing":
                await handle_typing_indicator(message_data, user_id, db)
            elif message_data["type"] == "read":
                await handle_message_read(message_data, user_id, db)
                
    except WebSocketDisconnect:
        manager.disconnect(user_id)
    except Exception as e:
        logging.error(f"WebSocket error: {str(e)}")
        manager.disconnect(user_id)

# ==================== HELPER FUNCTIONS ====================

async def get_user_conversations(user_id: int, db: Session) -> List[Dict]:
    """Get all conversations for a user"""
    conversations = db.query(Conversation).filter(
        or_(
            Conversation.user1_id == user_id,
            Conversation.user2_id == user_id
        )
    ).filter(
        or_(
            and_(Conversation.user1_id == user_id, Conversation.is_archived_user1 == False),
            and_(Conversation.user2_id == user_id, Conversation.is_archived_user2 == False)
        )
    ).order_by(desc(Conversation.last_message_at)).all()
    
    formatted_conversations = []
    for conv in conversations:
        # Get the other user in the conversation
        other_user_id = conv.user2_id if conv.user1_id == user_id else conv.user1_id
        other_user = db.query(User).filter(User.id == other_user_id).first()
        
        # Get unread count for current user
        unread_count = conv.unread_count_user1 if conv.user1_id == user_id else conv.unread_count_user2
        
        formatted_conversations.append({
            "id": conv.id,
            "other_user": {
                "id": other_user.id,
                "full_name": other_user.full_name,
                "profile_image": other_user.profile_image,
                "title": other_user.title,
                "company": other_user.company
            },
            "last_message": {
                "content": conv.last_message_content,
                "sender_id": conv.last_message_sender_id,
                "timestamp": conv.last_message_at.isoformat()
            },
            "unread_count": unread_count,
            "created_at": conv.created_at.isoformat()
        })
    
    return formatted_conversations

async def get_unread_message_counts(user_id: int, db: Session) -> Dict[int, int]:
    """Get unread message counts for all conversations"""
    conversations = db.query(Conversation).filter(
        or_(
            Conversation.user1_id == user_id,
            Conversation.user2_id == user_id
        )
    ).all()
    
    unread_counts = {}
    for conv in conversations:
        if conv.user1_id == user_id:
            unread_counts[conv.id] = conv.unread_count_user1
        else:
            unread_counts[conv.id] = conv.unread_count_user2
    
    return unread_counts

async def handle_typing_indicator(data: Dict, user_id: int, db: Session):
    """Handle typing indicator"""
    conversation_id = data.get("conversation_id")
    is_typing = data.get("is_typing", False)
    
    typing_data = {
        "type": "typing_indicator",
        "conversation_id": conversation_id,
        "user_id": user_id,
        "is_typing": is_typing
    }
    
    await manager.send_to_conversation(typing_data, conversation_id, user_id)

async def handle_message_read(data: Dict, user_id: int, db: Session):
    """Handle message read status"""
    conversation_id = data.get("conversation_id")
    message_id = data.get("message_id")
    
    # Mark message as read in database
    message = db.query(Message).filter(
        and_(
            Message.id == message_id,
            Message.receiver_id == user_id
        )
    ).first()
    
    if message and not message.is_read:
        message.is_read = True
        message.read_at = datetime.now()
        db.commit()

def render_conversations_list(conversations: List[Dict], current_user_id: int) -> str:
    """Render HTML for conversations list"""
    if not conversations:
        return """
        <div class="no-conversations">
            <i class="fas fa-comments"></i>
            <h3>No conversations yet</h3>
            <p>Start a conversation with your connections</p>
        </div>
        """
    
    html = ""
    for conv in conversations:
        other_user = conv["other_user"]
        last_message = conv["last_message"]
        is_own_message = last_message["sender_id"] == current_user_id
        
        html += f"""
        <div class="conversation-item" onclick="openConversation({conv['id']}, '{other_user['full_name']}', '{other_user['profile_image']}', '{other_user['title'] or ''}', '{other_user['company'] or ''}')">
            <div class="conversation-avatar">
                <img src="{other_user['profile_image'] or '/static/uploads/default-avatar.svg'}" alt="{other_user['full_name']}" onerror="this.src='/static/uploads/default-avatar.svg'">
                <div class="online-indicator"></div>
            </div>
            <div class="conversation-content">
                <div class="conversation-header">
                    <h4>{other_user['full_name']}</h4>
                    <span class="conversation-time">{format_timestamp(last_message['timestamp'])}</span>
                </div>
                <div class="conversation-preview">
                    <span class="preview-text">{'You: ' if is_own_message else ''}{last_message['content']}</span>
                </div>
                <div class="conversation-meta">
                    <span class="user-title">{other_user['title'] or 'Professional'}</span>
                    {f'<span class="unread-badge">{conv["unread_count"]}</span>' if conv["unread_count"] > 0 else ''}
                </div>
            </div>
        </div>
        """
    
    return html

def render_connections_for_messaging(current_user_id: int, db: Session) -> str:
    """Render HTML for connections list in new message modal"""
    connections = db.query(Connection).filter(
        and_(
            Connection.status == 'accepted',
            or_(
                Connection.user_id == current_user_id,
                Connection.connected_user_id == current_user_id
            )
        )
    ).all()
    
    if not connections:
        return """
        <div class="no-connections">
            <i class="fas fa-users"></i>
            <h3>No connections yet</h3>
            <p>Connect with people to start messaging</p>
        </div>
        """
    
    html = ""
    for conn in connections:
        # Get the other user in the connection
        other_user_id = conn.connected_user_id if conn.user_id == current_user_id else conn.user_id
        other_user = db.query(User).filter(User.id == other_user_id).first()
        
        if other_user:
            html += f"""
            <div class="connection-item" onclick="startConversation({other_user.id}, '{other_user.full_name}', '{other_user.profile_image or '/static/uploads/default-avatar.svg'}')">
                <div class="connection-avatar">
                    <img src="{other_user.profile_image or '/static/uploads/default-avatar.svg'}" alt="{other_user.full_name}" onerror="this.src='/static/uploads/default-avatar.svg'">
                </div>
                <div class="connection-content">
                    <h4>{other_user.full_name}</h4>
                    <p>{other_user.title or 'Professional'}</p>
                    <p class="company">{other_user.company or ''}</p>
                </div>
            </div>
            """
    
    return html

def format_timestamp(timestamp_str: str) -> str:
    """Format timestamp for display"""
    try:
        timestamp = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
        now = datetime.now()
        diff = now - timestamp.replace(tzinfo=None)
        
        if diff.days > 0:
            return timestamp.strftime('%b %d')
        elif diff.seconds > 3600:
            hours = diff.seconds // 3600
            return f'{hours}h ago'
        elif diff.seconds > 60:
            minutes = diff.seconds // 60
            return f'{minutes}m ago'
        else:
            return 'Just now'
    except:
        return 'Unknown'
