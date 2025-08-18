import os
import logging
import secrets
from datetime import datetime, timedelta
from typing import Optional
from fastapi import Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from database import get_db
from models import User

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Session storage (in production, use Redis or database)
user_sessions = {}

def save_sessions_to_file():
    """Save sessions to file for persistence"""
    try:
        import json
        with open('.sessions.json', 'w') as f:
            # Convert datetime objects to strings for JSON serialization
            serializable_sessions = {}
            for token, session_data in user_sessions.items():
                serializable_sessions[token] = {
                    'user_id': session_data['user_id'],
                    'created_at': session_data['created_at'].isoformat(),
                    'expires_at': session_data['expires_at'].isoformat()
                }
            json.dump(serializable_sessions, f)
    except Exception as e:
        logger.warning(f"Failed to save sessions: {e}")

def load_sessions_from_file():
    """Load sessions from file on startup"""
    try:
        import json
        import os
        if os.path.exists('.sessions.json'):
            with open('.sessions.json', 'r') as f:
                serializable_sessions = json.load(f)
                for token, session_data in serializable_sessions.items():
                    user_sessions[token] = {
                        'user_id': session_data['user_id'],
                        'created_at': datetime.fromisoformat(session_data['created_at']),
                        'expires_at': datetime.fromisoformat(session_data['expires_at'])
                    }
            logger.info(f"Loaded {len(user_sessions)} sessions from file")
    except Exception as e:
        logger.warning(f"Failed to load sessions: {e}")

# Load sessions on module import
load_sessions_from_file()

def create_session_token(user_id: int) -> str:
    """Create a secure session token"""
    token = secrets.token_urlsafe(32)
    user_sessions[token] = {
        'user_id': user_id,
        'created_at': datetime.now(),
        'expires_at': datetime.now() + timedelta(hours=24)
    }
    logger.info(f"Session token created for user {user_id}: {token[:20]}...")
    logger.info(f"Total active sessions: {len(user_sessions)}")
    
    # Save sessions to file for persistence
    save_sessions_to_file()
    
    return token

def get_user_from_session(token: str) -> Optional[dict]:
    """Get user from session token"""
    logger.info(f"Looking for session token: {token[:20]}...")
    logger.info(f"Available session tokens: {list(user_sessions.keys())[:5] if user_sessions else 'None'}")
    
    if token not in user_sessions:
        logger.warning(f"Session token not found: {token[:20]}...")
        return None
    
    session_data = user_sessions[token]
    if datetime.now() > session_data['expires_at']:
        logger.info(f"Session token expired: {token[:20]}...")
        del user_sessions[token]
        return None
    
    logger.info(f"Session token found for user {session_data['user_id']}")
    return session_data

def cleanup_expired_sessions():
    """Clean up expired sessions"""
    current_time = datetime.now()
    expired_tokens = [
        token for token, session_data in user_sessions.items()
        if current_time > session_data['expires_at']
    ]
    for token in expired_tokens:
        del user_sessions[token]

def validate_profile_image(image_value: str) -> str:
    """Validate and process profile image value"""
    if not image_value:
        return 'default-avatar.svg'
    
    image_value = image_value.strip()
    
    # If it's an external URL, validate the format
    if image_value.startswith(('http://', 'https://')):
        # Basic URL validation
        if len(image_value) > 500:  # Reasonable max length for URLs
            raise ValueError("Profile image URL is too long")
        return image_value
    
    # If it's a local filename, validate it exists
    if not image_value or image_value == 'default-avatar.svg':
        return 'default-avatar.svg'
    
    # Check if the file exists in uploads directory
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    uploads_dir = os.path.join(BASE_DIR, "static", "uploads")
    image_path = os.path.join(uploads_dir, image_value)
    
    if not os.path.exists(image_path):
        logger.warning(f"Profile image file not found: {image_path}")
        return 'default-avatar.svg'
    
    return image_value

# Utility function to get current user
def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user"""
    session_token = request.cookies.get("session_token")
    logger.info(f"Cookie session_token: {session_token[:20] if session_token else 'None'}...")
    
    if not session_token:
        logger.warning("No session token in cookies")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
    
    session_data = get_user_from_session(session_token)
    if not session_data:
        logger.warning("Session data not found or expired")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired"
        )
    
    user = db.query(User).filter(User.id == session_data['user_id']).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user
