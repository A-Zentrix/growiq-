import os
import time
import logging
from flask import render_template, request, redirect, url_for, flash, jsonify, current_app
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from app import app, db
from models import User, Post, Job, Notification, Connection
from datetime import datetime
import uuid

# Allowed file extensions for uploads
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def dashboard():
    # Get current user (for now, use the first user)
    user = User.query.first()
    if not user:
        flash('No user found. Please create an account.', 'error')
        return redirect(url_for('create_user'))
    
    # Get recent posts
    posts = Post.query.order_by(Post.created_at.desc()).limit(10).all()
    
    # Get recent jobs
    jobs = Job.query.filter_by(is_active=True).order_by(Job.posted_at.desc()).limit(5).all()
    
    # Get notifications
    notifications = Notification.query.filter_by(user_id=user.id, is_read=False).order_by(Notification.created_at.desc()).limit(5).all()
    
    # Dashboard statistics
    stats = {
        'total_posts': Post.query.count(),
        'total_connections': Connection.query.filter_by(status='accepted').count(),
        'total_jobs': Job.query.filter_by(is_active=True).count(),
        'unread_notifications': len(notifications)
    }
    
    return render_template('dashboard.html', 
                         user=user, 
                         posts=posts, 
                         jobs=jobs, 
                         notifications=notifications,
                         stats=stats)

@app.route('/create_post', methods=['POST'])
def create_post():
    user = User.query.first()
    if not user:
        flash('Please log in to create a post.', 'error')
        return redirect(url_for('dashboard'))
    
    content = request.form.get('content')
    if not content:
        flash('Post content is required.', 'error')
        return redirect(url_for('dashboard'))
    
    # Handle file upload
    image_path = None
    if 'image' in request.files:
        file = request.files['image']
        if file and file.filename != '' and allowed_file(file.filename):
            # Generate unique filename
            filename = str(uuid.uuid4()) + '.' + file.filename.rsplit('.', 1)[1].lower()
            file_path = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)
            image_path = filename
    
    # Create new post
    post = Post(
        content=content,
        image_path=image_path,
        user_id=user.id
    )
    
    db.session.add(post)
    db.session.commit()
    
    flash('Post created successfully!', 'success')
    return redirect(url_for('dashboard'))

@app.route('/update_profile', methods=['POST'])
def update_profile():
    """Update user profile information."""
    try:
        # Get the first user (for demo purposes)
        user = User.query.first()
        if not user:
            flash('User not found', 'error')
            return redirect(url_for('dashboard'))
        
        # Update user information
        user.full_name = request.form.get('full_name', user.full_name)
        user.title = request.form.get('title', user.title)
        user.company = request.form.get('company', user.company)
        user.location = request.form.get('location', user.location)
        user.bio = request.form.get('bio', user.bio)
        
        # Handle profile image upload
        if 'profile_image' in request.files:
            file = request.files['profile_image']
            if file and file.filename:
                if allowed_file(file.filename):
                    filename = secure_filename(file.filename)
                    # Add timestamp to avoid conflicts
                    timestamp = str(int(time.time()))
                    filename = f"{timestamp}_{filename}"
                    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                    file.save(filepath)
                    user.profile_image = filename
                else:
                    flash('Invalid file type. Please upload an image file.', 'error')
                    return redirect(url_for('dashboard'))
        
        db.session.commit()
        flash('Profile updated successfully!', 'success')
        
    except Exception as e:
        db.session.rollback()
        flash(f'Error updating profile: {str(e)}', 'error')
        logging.error(f"Profile update error: {str(e)}")
    
    return redirect(url_for('dashboard'))

@app.route('/like_post/<int:post_id>', methods=['POST'])
def like_post(post_id):
    post = Post.query.get_or_404(post_id)
    post.likes_count += 1
    db.session.commit()
    return jsonify({'likes': post.likes_count})

@app.route('/profile')
def profile():
    user = User.query.first()
    if not user:
        flash('User not found.', 'error')
        return redirect(url_for('dashboard'))
    
    user_posts = Post.query.filter_by(user_id=user.id).order_by(Post.created_at.desc()).all()
    return render_template('dashboard.html', user=user, posts=user_posts, page='profile')

@app.route('/jobs')
def jobs():
    user = User.query.first()
    all_jobs = Job.query.filter_by(is_active=True).order_by(Job.posted_at.desc()).all()
    return render_template('dashboard.html', user=user, jobs=all_jobs, page='jobs')

@app.route('/connections')
def connections():
    user = User.query.first()
    if not user:
        return redirect(url_for('dashboard'))
    
    user_connections = db.session.query(Connection, User).join(
        User, Connection.connected_user_id == User.id
    ).filter(
        Connection.user_id == user.id,
        Connection.status == 'accepted'
    ).all()
    
    return render_template('dashboard.html', user=user, connections=user_connections, page='connections')

@app.route('/notifications')
def notifications():
    user = User.query.first()
    if not user:
        return redirect(url_for('dashboard'))
    
    user_notifications = Notification.query.filter_by(user_id=user.id).order_by(Notification.created_at.desc()).all()
    return render_template('dashboard.html', user=user, notifications=user_notifications, page='notifications')

@app.route('/analytics')
def analytics():
    user = User.query.first()
    if not user:
        return redirect(url_for('dashboard'))
    
    # Analytics data
    analytics_data = {
        'post_views': 1250,
        'profile_views': 89,
        'search_appearances': 156,
        'engagement_rate': 4.2
    }
    
    return render_template('dashboard.html', user=user, analytics=analytics_data, page='analytics')

@app.route('/messages')
def messages():
    user = User.query.first()
    return render_template('dashboard.html', user=user, page='messages')

@app.route('/create_user', methods=['GET', 'POST'])
def create_user():
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        full_name = request.form.get('full_name')
        password = request.form.get('password')
        
        if User.query.filter_by(username=username).first():
            flash('Username already exists.', 'error')
            return render_template('create_user.html')
        
        if User.query.filter_by(email=email).first():
            flash('Email already exists.', 'error')
            return render_template('create_user.html')
        
        user = User(
            username=username,
            email=email,
            full_name=full_name,
            password_hash=generate_password_hash(password)
        )
        
        db.session.add(user)
        db.session.commit()
        
        flash('Account created successfully!', 'success')
        return redirect(url_for('dashboard'))
    
    return render_template('create_user.html')

# Initialize sample data
@app.route('/init_sample_data')
def init_sample_data():
    # Add sample jobs
    if not Job.query.first():
        sample_jobs = [
            Job(title='Senior Frontend Developer', company='TechCorp Inc.', location='Remote', 
                job_type='full-time', salary_range='$120k - $160k'),
            Job(title='Product Manager', company='Innovation Labs', location='San Francisco, CA', 
                job_type='full-time', salary_range='$140k - $180k'),
            Job(title='UX Designer', company='Design Studio', location='New York, NY', 
                job_type='contract', salary_range='$80k - $110k'),
            Job(title='Data Scientist', company='Analytics Pro', location='Boston, MA', 
                job_type='full-time', salary_range='$130k - $170k'),
            Job(title='DevOps Engineer', company='Cloud Solutions', location='Remote', 
                job_type='full-time', salary_range='$115k - $150k')
        ]
        
        for job in sample_jobs:
            db.session.add(job)
    
    # Add sample notifications
    user = User.query.first()
    if user and not Notification.query.first():
        sample_notifications = [
            Notification(user_id=user.id, title='New Connection Request', 
                        message='Sarah Johnson wants to connect with you', notification_type='connection'),
            Notification(user_id=user.id, title='Job Alert', 
                        message='New Senior Developer position matches your profile', notification_type='job'),
            Notification(user_id=user.id, title='Post Liked', 
                        message='Your recent post received 25 likes', notification_type='post')
        ]
        
        for notification in sample_notifications:
            db.session.add(notification)
    
    db.session.commit()
    flash('Sample data initialized successfully!', 'success')
    return redirect(url_for('dashboard'))
