import os
import logging
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from database import get_db
from auth_utils import get_current_user
from models import User, Post, Connection, Comment, Job

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize router
router = APIRouter(tags=["Home"])

# Get templates
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

def get_analytics_data(db: Session, user_id: int):
    """Get comprehensive analytics data for the user's network"""
    try:
        # Get user's connections
        connections = db.query(Connection).filter(
            (Connection.user_id == user_id) | (Connection.connected_user_id == user_id)
        ).filter(Connection.status == 'accepted').all()
        
        # Get connected user IDs
        connected_user_ids = set()
        for conn in connections:
            if conn.user_id == user_id:
                connected_user_ids.add(conn.connected_user_id)
            else:
                connected_user_ids.add(conn.user_id)
        
        # Get network statistics
        network_stats = {
            'total_connections': len(connections),
            'active_connections': len([c for c in connections if c.status == 'accepted']),
            'pending_connections': len([c for c in connections if c.status == 'pending']),
            'total_network_users': len(connected_user_ids) + 1  # +1 for current user
        }
        
        # Get posts from network (user + connections)
        network_posts = db.query(Post).filter(
            Post.user_id.in_(list(connected_user_ids) + [user_id])
        ).order_by(Post.created_at.desc()).limit(50).all()
        
        # Get top performing posts from network
        top_posts = []
        for post in network_posts[:10]:
            # Calculate engagement (likes + comments)
            engagement = 0
            if hasattr(post, 'likes'):
                engagement += len(post.likes) if post.likes else 0
            if hasattr(post, 'comments'):
                engagement += len(post.comments) if post.comments else 0
            
            top_posts.append({
                'id': post.id,
                'content': post.content[:100] + "..." if len(post.content) > 100 else post.content,
                'user_name': post.user.full_name if post.user else "Unknown User",
                'engagement': engagement,
                'created_at': post.created_at
            })
        
        # Sort by engagement
        top_posts.sort(key=lambda x: x['engagement'], reverse=True)
        
        # Get network activity insights
        network_insights = {
            'new_connections_this_week': len([c for c in connections if c.created_at and (datetime.now() - c.created_at).days <= 7]),
            'active_posts_this_week': len([p for p in network_posts if p.created_at and (datetime.now() - p.created_at).days <= 7]),
            'total_network_posts': len(network_posts),
            'network_growth_rate': calculate_growth_rate(db, user_id, connections)
        }
        
        # Get connection growth data (last 12 months)
        connection_growth = get_connection_growth_data(db, user_id)
        
        # Get profile views trend (simulated data for now)
        profile_views_trend = get_profile_views_trend()
        
        # Get network demographics
        network_demographics = get_network_demographics(db, connected_user_ids)
        
        return {
            'network_stats': network_stats,
            'top_posts': top_posts[:5],  # Top 5 posts
            'network_insights': network_insights,
            'connection_growth': connection_growth,
            'profile_views_trend': profile_views_trend,
            'network_demographics': network_demographics
        }
        
    except Exception as e:
        logger.error(f"Error getting analytics data: {e}")
        return get_default_analytics_data()

def get_connection_growth_data(db: Session, user_id: int):
    """Get connection growth data over time"""
    try:
        # Get connections created in the last 12 months
        from datetime import datetime, timedelta
        twelve_months_ago = datetime.now() - timedelta(days=365)
        
        connections = db.query(Connection).filter(
            (Connection.user_id == user_id) | (Connection.connected_user_id == user_id)
        ).filter(Connection.status == 'accepted').filter(Connection.created_at >= twelve_months_ago).all()
        
        # Group by month
        monthly_data = {}
        for conn in connections:
            month_key = conn.created_at.strftime('%Y-%m')
            if month_key not in monthly_data:
                monthly_data[month_key] = 0
            monthly_data[month_key] += 1
        
        # Generate last 12 months data
        growth_data = []
        for i in range(12):
            date = datetime.now() - timedelta(days=30*i)
            month_key = date.strftime('%Y-%m')
            count = monthly_data.get(month_key, 0)
            growth_data.append({
                'month': date.strftime('%b'),
                'count': count
            })
        
        growth_data.reverse()  # Oldest to newest
        return growth_data
        
    except Exception as e:
        logger.error(f"Error getting connection growth data: {e}")
        return get_default_growth_data()

def get_profile_views_trend():
    """Get profile views trend data (simulated for now)"""
    # This would typically come from a profile views tracking system
    return [
        {'day': 'Mon', 'views': 65},
        {'day': 'Tue', 'views': 89},
        {'day': 'Wed', 'views': 120},
        {'day': 'Thu', 'views': 156},
        {'day': 'Fri', 'views': 98},
        {'day': 'Sat', 'views': 145},
        {'day': 'Sun', 'views': 178}
    ]

def get_network_demographics(db: Session, connected_user_ids: set):
    """Get demographics of user's network"""
    try:
        if not connected_user_ids:
            return {'total_users': 0, 'professionals': 0, 'students': 0, 'companies': 0}
        
        users = db.query(User).filter(User.id.in_(list(connected_user_ids))).all()
        
        demographics = {
            'total_users': len(users),
            'professionals': len([u for u in users if u.user_type == 'professional']),
            'students': len([u for u in users if u.user_type == 'student']),
            'companies': len([u for u in users if u.user_type == 'company'])
        }
        
        return demographics
        
    except Exception as e:
        logger.error(f"Error getting network demographics: {e}")
        return {'total_users': 0, 'professionals': 0, 'students': 0, 'companies': 0}

def calculate_growth_rate(db: Session, user_id: int, connections: list):
    """Calculate network growth rate"""
    try:
        if not connections:
            return 0
        
        # Get connections from last month vs previous month
        from datetime import datetime, timedelta
        one_month_ago = datetime.now() - timedelta(days=30)
        two_months_ago = datetime.now() - timedelta(days=60)
        
        recent_connections = len([c for c in connections if c.created_at and c.created_at >= one_month_ago])
        previous_connections = len([c for c in connections if c.created_at and c.created_at >= two_months_ago and c.created_at < one_month_ago])
        
        if previous_connections == 0:
            return recent_connections * 100
        
        growth_rate = ((recent_connections - previous_connections) / previous_connections) * 100
        return round(growth_rate, 1)
        
    except Exception as e:
        logger.error(f"Error calculating growth rate: {e}")
        return 0

def get_default_analytics_data():
    """Return default analytics data if there's an error"""
    return {
        'network_stats': {'total_connections': 0, 'active_connections': 0, 'pending_connections': 0, 'total_network_users': 0},
        'top_posts': [],
        'network_insights': {'new_connections_this_week': 0, 'active_posts_this_week': 0, 'total_network_posts': 0, 'network_growth_rate': 0},
        'connection_growth': get_default_growth_data(),
        'profile_views_trend': get_profile_views_trend(),
        'network_demographics': {'total_users': 0, 'professionals': 0, 'students': 0, 'companies': 0}
    }

def get_default_growth_data():
    """Return default growth data"""
    return [
        {'month': 'Jan', 'count': 0},
        {'month': 'Feb', 'count': 0},
        {'month': 'Mar', 'count': 0},
        {'month': 'Apr', 'count': 0},
        {'month': 'May', 'count': 0},
        {'month': 'Jun', 'count': 0},
        {'month': 'Jul', 'count': 0},
        {'month': 'Aug', 'count': 0},
        {'month': 'Sep', 'count': 0},
        {'month': 'Oct', 'count': 0},
        {'month': 'Nov', 'count': 0},
        {'month': 'Dec', 'count': 0}
    ]

@router.get("/home", response_class=HTMLResponse)
async def home_page(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Display LinkedIn-style home page"""
    try:
        # Get user's posts
        posts = db.query(Post).filter(Post.user_id == current_user.id).order_by(Post.created_at.desc()).limit(10).all()
        
        # Get all posts from network (user's posts + connections' posts)
        # For now, just get recent posts from all users
        all_posts = db.query(Post).order_by(Post.created_at.desc()).limit(20).all()
        
        # Get user's connections
        connections = db.query(Connection).filter(
            (Connection.user_id == current_user.id) | (Connection.connected_user_id == current_user.id)
        ).filter(Connection.status == 'accepted').limit(10).all()
        
        # Get connection count
        connection_count = db.query(Connection).filter(
            (Connection.user_id == current_user.id) | (Connection.connected_user_id == current_user.id)
        ).filter(Connection.status == 'accepted').count()
        
        # Get post count
        post_count = db.query(Post).filter(Post.user_id == current_user.id).count()
        
        # Get active jobs for the jobs section
        jobs = db.query(Job).filter(Job.is_active == True).order_by(Job.posted_at.desc()).all()
        
        # Get suggested connections (users not connected to)
        connected_user_ids = set()
        for conn in connections:
            if conn.user_id == current_user.id:
                connected_user_ids.add(conn.connected_user_id)
            else:
                connected_user_ids.add(conn.user_id)
        
        # Add current user to avoid suggesting themselves
        connected_user_ids.add(current_user.id)
        
        # Get suggested users
        suggested_connections = db.query(User).filter(
            ~User.id.in_(connected_user_ids)
        ).limit(5).all()
        
        # Get recent connections for sidebar
        recent_connections = []
        for conn in connections[:5]:
            if conn.user_id == current_user.id:
                other_user = db.query(User).filter(User.id == conn.connected_user_id).first()
            else:
                other_user = db.query(User).filter(User.id == conn.user_id).first()
            if other_user:
                recent_connections.append(other_user)
        
        # Get user's liked posts
        user_liked_posts = set()  # For now, empty set. Will implement like system later
        
        # Get analytics data for dashboard
        analytics_data = get_analytics_data(db, current_user.id)
        
        return templates.TemplateResponse("home.html", {
            "request": request,
            "user": current_user,
            "posts": all_posts,
            "connections": connections,
            "recent_connections": recent_connections,
            "suggested_connections": suggested_connections,
            "connection_count": connection_count,
            "post_count": post_count,
            "user_liked_posts": user_liked_posts,
            "jobs": jobs,
            "analytics": analytics_data
        })
        
    except Exception as e:
        logger.error(f"Home page error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while loading home page"
        )


