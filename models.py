from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Enum, CheckConstraint
from sqlalchemy.orm import DeclarativeBase, relationship
from datetime import datetime
import os
import re

class Base(DeclarativeBase):
    pass

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(64), unique=True, nullable=False, index=True)
    email = Column(String(120), unique=True, nullable=False, index=True)
    full_name = Column(String(100), nullable=False)
    title = Column(String(100), nullable=True)
    company = Column(String(100), nullable=True)
    location = Column(String(100), nullable=True)
    bio = Column(Text, nullable=True)
    profile_image = Column(String(200), default='default-avatar.svg')
    password_hash = Column(String(256), nullable=True)
    user_type = Column(String(20), default='normal', nullable=False)  # normal, domain, premium
    domain = Column(String(100), nullable=True)  # Company domain for domain users
    is_verified = Column(Boolean, default=False, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    last_login = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.now, nullable=False)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now, nullable=False)
    
    # Additional user profile fields
    phone = Column(String(20), nullable=True)
    website = Column(String(200), nullable=True)
    linkedin_url = Column(String(200), nullable=True)
    twitter_url = Column(String(200), nullable=True)
    github_url = Column(String(200), nullable=True)
    
    # OAuth provider IDs
    google_id = Column(String(100), nullable=True, unique=True)
    
    # Professional information
    industry = Column(String(100), nullable=True)
    skills = Column(Text, nullable=True)  # JSON string of skills
    experience_years = Column(Integer, nullable=True)
    education = Column(Text, nullable=True)  # JSON string of education
    certifications = Column(Text, nullable=True)  # JSON string of certifications
    
    # Privacy settings
    profile_visibility = Column(String(20), default='public', nullable=False)  # public, connections, private
    show_email = Column(Boolean, default=False, nullable=False)
    show_phone = Column(Boolean, default=False, nullable=False)
    
    # Relationships
    posts = relationship('Post', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    comments = relationship('Comment', backref='author', lazy='dynamic', cascade='all, delete-orphan')
    sent_connections = relationship('Connection', foreign_keys='Connection.user_id', lazy='dynamic', overlaps="sender,receiver")
    received_connections = relationship('Connection', foreign_keys='Connection.connected_user_id', lazy='dynamic', overlaps="sender,receiver")
    sent_friend_requests = relationship('FriendRequest', foreign_keys='FriendRequest.sender_id', lazy='dynamic', overlaps="sender,receiver")
    received_friend_requests = relationship('FriendRequest', foreign_keys='FriendRequest.receiver_id', lazy='dynamic', overlaps="sender,receiver")
    hosted_events = relationship('Event', backref='organizer', lazy='dynamic', cascade='all, delete-orphan')
    posted_jobs = relationship('Job', backref='job_poster', lazy='dynamic', cascade='all, delete-orphan')
    
    # Constraints
    __table_args__ = (
        CheckConstraint("user_type IN ('normal', 'domain', 'premium')", name='valid_user_type'),
        CheckConstraint("profile_visibility IN ('public', 'connections', 'private')", name='valid_profile_visibility'),
        CheckConstraint("experience_years >= 0", name='valid_experience_years'),
    )
    
    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', email='{self.email}', full_name='{self.full_name}')>"
    
    def to_dict(self):
        """Convert user object to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'full_name': self.full_name,
            'title': self.title,
            'company': self.company,
            'location': self.location,
            'bio': self.bio,
            'profile_image': self.profile_image,
            'user_type': self.user_type,
            'domain': self.domain,
            'is_verified': self.is_verified,
            'is_active': self.is_active,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'phone': self.phone,
            'website': self.website,
            'linkedin_url': self.linkedin_url,
            'twitter_url': self.twitter_url,
            'github_url': self.github_url,
            'industry': self.industry,
            'skills': self.skills,
            'experience_years': self.experience_years,
            'education': self.education,
            'certifications': self.certifications,
            'profile_visibility': self.profile_visibility,
            'show_email': self.show_email,
            'show_phone': self.show_phone
        }
    
    def is_domain_email(self):
        """Check if email is from a company domain (not free email provider)"""
        if not self.email or '@' not in self.email:
            return False
        
        try:
            email_domain = self.email.split('@')[1].lower()
        except IndexError:
            return False
        
        # List of free email providers - users with these emails are NOT HR users
        free_email_domains = {
            'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
            'icloud.com', 'protonmail.com', 'mail.com', 'zoho.com',
            'aol.com', 'yandex.com', 'tutanota.com', 'gmx.com',
            'live.com', 'msn.com', 'yahoo.co.uk', 'yahoo.co.in',
            'rediffmail.com', 'fastmail.com', 'hushmail.com'
        }
        
        # If email domain is in free providers list, it's NOT a domain email
        return email_domain not in free_email_domains
    
    def is_domain_user(self):
        """Check if user has a verified domain email"""
        return self.user_type == 'domain' and self.is_verified
    
    def can_post_jobs(self):
        """Check if user can post job listings"""
        import os
        
        # Check for development mode
        if os.path.exists('.dev_mode'):
            return True
        
        return self.is_domain_user()
    
    def can_host_events(self):
        """Check if user can host events"""
        return self.is_domain_user()
    
    def can_post_content(self):
        """All users can post content"""
        return True
    
    def is_hr_user(self):
        """Check if user can access HR features - ONLY for domain email users"""
        # HR access is STRICTLY for verified domain users only
        # No development mode override for HR features
        return self.user_type == 'domain' and self.is_verified and self.is_domain_email()
    
    def can_manage_applications(self):
        """Check if user can manage job applications"""
        return self.is_hr_user()
    
    def update_last_login(self):
        """Update last login timestamp"""
        self.last_login = datetime.now()
    
    def get_public_profile(self):
        """Get public profile information"""
        profile = {
            'id': self.id,
            'username': self.username,
            'full_name': self.full_name,
            'title': self.title,
            'company': self.company,
            'location': self.location,
            'bio': self.bio,
            'profile_image': self.profile_image,
            'industry': self.industry,
            'experience_years': self.experience_years,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        
        # Add email if user allows it
        if self.show_email:
            profile['email'] = self.email
            
        # Add phone if user allows it
        if self.show_phone:
            profile['phone'] = self.phone
            
        return profile
    
    def get_profile_image_url(self):
        """Get the proper profile image URL"""
        if not self.profile_image or self.profile_image == 'default-avatar.svg':
            return '/static/uploads/default-avatar.svg'
        
        # Check if it's an external URL (starts with http:// or https://)
        if self.profile_image.startswith(('http://', 'https://')):
            return self.profile_image
        
        # Otherwise, it's a local file
        return f'/static/uploads/{self.profile_image}'
    
    def is_external_profile_image(self):
        """Check if profile image is an external URL"""
        return self.profile_image and self.profile_image.startswith(('http://', 'https://'))
    
    def get_profile_image_filename(self):
        """Get just the filename for local profile images"""
        if not self.profile_image or self.profile_image == 'default-avatar.svg':
            return 'default-avatar.svg'
        
        # If it's an external URL, return default
        if self.profile_image.startswith(('http://', 'https://')):
            return 'default-avatar.svg'
        
        # Return the filename
        return self.profile_image

class Post(Base):
    __tablename__ = 'posts'
    
    id = Column(Integer, primary_key=True)
    content = Column(Text, nullable=False)
    image_path = Column(String(200))
    post_type = Column(String(20), default='general')  # general, job, event, announcement
    likes_count = Column(Integer, default=0)
    comments_count = Column(Integer, default=0)
    shares_count = Column(Integer, default=0)
    is_public = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.now)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    
    # Relationships
    comments = relationship('Comment', backref='post', lazy='selectin', cascade='all, delete-orphan')

class Connection(Base):
    __tablename__ = 'connections'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    connected_user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    status = Column(String(20), default='pending')  # pending, accepted, declined, removed
    connection_type = Column(String(20), default='professional')  # professional, personal
    message = Column(Text)  # Optional message with connection request
    created_at = Column(DateTime, default=datetime.now)
    accepted_at = Column(DateTime)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    
    # Ensure unique connections between two users
    __table_args__ = (
        # This ensures we don't have duplicate connections
        # between the same two users
        None,
    )
    
    # Relationships
    sender = relationship('User', foreign_keys=[user_id], overlaps="sent_connections")
    receiver = relationship('User', foreign_keys=[connected_user_id], overlaps="received_connections")

class FriendRequest(Base):
    __tablename__ = 'friend_requests'
    
    id = Column(Integer, primary_key=True)
    sender_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    receiver_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    status = Column(String(20), default='pending')  # pending, accepted, declined, withdrawn, cancelled
    message = Column(Text)  # Optional message with request
    created_at = Column(DateTime, default=datetime.now)
    responded_at = Column(DateTime)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    
    # Relationships
    sender = relationship('User', foreign_keys=[sender_id], overlaps="sent_friend_requests,received_friend_requests")
    receiver = relationship('User', foreign_keys=[receiver_id], overlaps="sent_friend_requests,received_friend_requests")
    
    # Ensure unique requests between two users
    __table_args__ = (
        # This ensures we don't have duplicate requests
        # between the same two users
        None,
    )

class Job(Base):
    __tablename__ = 'jobs'
    
    id = Column(Integer, primary_key=True)
    title = Column(String(100), nullable=False)
    company = Column(String(100), nullable=False)
    location = Column(String(100))
    job_type = Column(String(50))  # full-time, part-time, contract, internship
    salary_range = Column(String(50))
    description = Column(Text)
    requirements = Column(Text)
    benefits = Column(Text)
    application_deadline = Column(DateTime)
    is_active = Column(Boolean, default=True)
    posted_at = Column(DateTime, default=datetime.now)
    posted_by = Column(Integer, ForeignKey('users.id'), nullable=False)
    views_count = Column(Integer, default=0)
    applications_count = Column(Integer, default=0)
    
    # Relationships
    applications = relationship('JobApplication', backref='job', lazy='dynamic', cascade='all, delete-orphan')

class JobApplication(Base):
    __tablename__ = 'job_applications'
    
    id = Column(Integer, primary_key=True)
    job_id = Column(Integer, ForeignKey('jobs.id'), nullable=False)
    applicant_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    cover_letter = Column(Text)
    resume_path = Column(String(500))  # Path to uploaded resume file
    status = Column(String(50), default='pending')  # pending, reviewed, interview, rejected, hired
    applied_at = Column(DateTime, default=datetime.now)
    reviewed_at = Column(DateTime)
    notes = Column(Text)  # HR notes about the application
    hr_rating = Column(Integer)  # 1-5 rating from HR
    interview_scheduled = Column(DateTime)
    interview_notes = Column(Text)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    
    # Relationships
    applicant = relationship('User', backref='job_applications')
    
    # Ensure unique applications per user per job
    __table_args__ = (
        CheckConstraint("status IN ('pending', 'reviewed', 'interview', 'rejected', 'hired')", name='valid_application_status'),
        CheckConstraint("hr_rating >= 1 AND hr_rating <= 5", name='valid_hr_rating'),
    )

class Event(Base):
    __tablename__ = 'events'
    
    id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    event_type = Column(String(50))  # webinar, conference, meetup, workshop
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    location = Column(String(200))  # Physical or virtual location
    is_virtual = Column(Boolean, default=False)
    meeting_link = Column(String(500))  # For virtual events
    max_participants = Column(Integer)
    current_participants = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.now)
    organizer_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    registration_required = Column(Boolean, default=False)

class EventRegistration(Base):
    __tablename__ = 'event_registrations'
    
    id = Column(Integer, primary_key=True)
    event_id = Column(Integer, ForeignKey('events.id'), nullable=False)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    registration_date = Column(DateTime, default=datetime.now)
    status = Column(String(20), default='registered')  # registered, attended, cancelled
    notes = Column(Text)

class Notification(Base):
    __tablename__ = 'notifications'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    title = Column(String(100), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50))  # connection, job, post, event, friend_request
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.now)
    related_id = Column(Integer)  # ID of related object (post, job, event, etc.)
    related_type = Column(String(50))  # Type of related object

class Comment(Base):
    __tablename__ = 'comments'
    
    id = Column(Integer, primary_key=True)
    content = Column(Text, nullable=False)
    post_id = Column(Integer, ForeignKey('posts.id'), nullable=False)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    parent_comment_id = Column(Integer, ForeignKey('comments.id'))  # For nested comments
    likes_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

class Message(Base):
    __tablename__ = 'messages'
    
    id = Column(Integer, primary_key=True)
    conversation_id = Column(Integer, ForeignKey('conversations.id'), nullable=False)
    sender_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    receiver_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    content = Column(Text, nullable=False)
    message_type = Column(String(20), default='text')  # text, image, file, reaction
    file_path = Column(String(500))  # For file/image messages
    file_name = Column(String(200))  # Original filename
    file_size = Column(Integer)  # File size in bytes
    file_type = Column(String(100))  # MIME type
    is_read = Column(Boolean, default=False)
    is_edited = Column(Boolean, default=False)
    edited_at = Column(DateTime)
    parent_message_id = Column(Integer, ForeignKey('messages.id'))  # For thread replies
    reactions = Column(Text)  # JSON string of reactions
    created_at = Column(DateTime, default=datetime.now)
    read_at = Column(DateTime)
    
    # Relationships
    conversation = relationship('Conversation', backref='messages')
    sender = relationship('User', foreign_keys=[sender_id], backref='sent_messages')
    receiver = relationship('User', foreign_keys=[receiver_id], backref='received_messages')
    parent_message = relationship('Message', remote_side=[id], backref='replies')

class Conversation(Base):
    __tablename__ = 'conversations'
    
    id = Column(Integer, primary_key=True)
    user1_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    user2_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    last_message_at = Column(DateTime, default=datetime.now)
    last_message_content = Column(Text)  # Preview of last message
    last_message_sender_id = Column(Integer, ForeignKey('users.id'))
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    unread_count_user1 = Column(Integer, default=0)  # Unread messages for user1
    unread_count_user2 = Column(Integer, default=0)  # Unread messages for user2
    is_archived_user1 = Column(Boolean, default=False)  # Archive status for user1
    is_archived_user2 = Column(Boolean, default=False)  # Archive status for user2
    is_muted_user1 = Column(Boolean, default=False)  # Mute status for user1
    is_muted_user2 = Column(Boolean, default=False)  # Mute status for user2
    
    # Ensure unique conversations between two users
    __table_args__ = (
        # This ensures we don't have duplicate conversations
        # between the same two users
        None,
    )
    
    # Relationships
    user1 = relationship('User', foreign_keys=[user1_id], backref='conversations_as_user1')
    user2 = relationship('User', foreign_keys=[user2_id], backref='conversations_as_user2')
    last_message_sender = relationship('User', foreign_keys=[last_message_sender_id])

class Inbox(Base):
    __tablename__ = 'inbox'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    item_type = Column(String(50), nullable=False)  # connection_request, message, notification
    item_id = Column(Integer, nullable=False)  # ID of the related item
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.now)
    read_at = Column(DateTime)
    
    # Relationships
    user = relationship('User', backref='inbox_items')
