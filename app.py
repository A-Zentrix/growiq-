import os
import time
import logging
from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, HTMLResponse, JSONResponse
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
from config import settings
from database_enhanced import (
    test_db_connection, 
    get_db_info, 
    init_database, 
    check_database_health,
    cleanup_database,
    get_db
)
from security import SecurityMiddleware
from logging_config import app_logger, security_logger, performance_logger

# Configure logging
logger = app_logger

# Get the directory where this file is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Upload configuration
UPLOAD_FOLDER = os.path.join(BASE_DIR, settings.UPLOAD_FOLDER.lstrip('./'))
MAX_CONTENT_LENGTH = settings.MAX_FILE_SIZE

# Create upload directory if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting CareerConnect application...")
    
    # Test database connection
    if test_db_connection():
        logger.info("Database connection successful")
        db_info = get_db_info()
        logger.info(f"Database: {db_info}")
        
        # Check database health
        health_status = check_database_health()
        logger.info(f"Database health: {health_status}")
        
        if health_status["overall"] == "unhealthy":
            logger.warning("Database health check failed, attempting to initialize...")
            if not init_database():
                logger.error("Failed to initialize database tables")
                raise RuntimeError("Cannot initialize database tables")
    else:
        logger.error("Database connection failed!")
        raise RuntimeError("Cannot connect to database")
    
    # Create database tables if they don't exist
    try:
        if not init_database():
            logger.warning("Database tables may not be properly initialized")
        else:
            logger.info("Database tables created/verified successfully")
    except Exception as e:
        logger.error(f"Failed to create database tables: {e}")
        raise
    
    logger.info("CareerConnect application started successfully")
    
    yield
    
    # Shutdown
    logger.info("Shutting down CareerConnect application...")
    cleanup_database()

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    description="A professional networking platform dashboard",
    version=settings.APP_VERSION,
    lifespan=lifespan,
    debug=settings.DEBUG
)

# Add security middleware
app.add_middleware(SecurityMiddleware)

# Add trusted host middleware for production
if settings.ENVIRONMENT == "production":
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=settings.ALLOWED_HOSTS
    )

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files with absolute path
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")

# Mount resume tester static files
app.mount("/resume-tester/static", StaticFiles(directory=os.path.join(BASE_DIR, "resume_tester", "static")), name="resume_tester_static")

# Mount mock interview static files
app.mount("/mock-interview/static", StaticFiles(directory=os.path.join(BASE_DIR, "mockinterviwe", "static")), name="mock_interview_static")

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring"""
    try:
        db_health = check_database_health()
        return {
            "status": "healthy",
            "timestamp": time.time(),
            "version": settings.APP_VERSION,
            "environment": settings.ENVIRONMENT,
            "database": db_health,
            "uptime": time.time() - app.start_time if hasattr(app, 'start_time') else 0
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return {
            "status": "unhealthy",
            "timestamp": time.time(),
            "error": str(e)
        }

# Redirect old default avatar path to correct location
@app.get("/default-avatar.svg")
async def redirect_default_avatar():
    """Redirect old default avatar path to correct location"""
    from fastapi.responses import RedirectResponse
    return RedirectResponse(url="/static/uploads/default-avatar.svg", status_code=301)

# Performance monitoring middleware
@app.middleware("http")
async def performance_middleware(request: Request, call_next):
    start_time = time.time()
    
    # Process request
    response = await call_next(request)
    
    # Calculate duration
    duration = time.time() - start_time
    
    # Log performance
    performance_logger.log_request_time(
        endpoint=str(request.url.path),
        method=request.method,
        duration=duration,
        status_code=response.status_code
    )
    
    # Add performance header
    response.headers["X-Response-Time"] = str(duration)
    
    return response

# Templates with absolute path
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

# Store templates in app state for global access
app.state.templates = templates

# Global template access function
def get_templates():
    """Get templates from app state"""
    return app.state.templates

# Make templates globally accessible
app.templates = templates

# Import routes after app creation to avoid circular imports
from auth_routes import router as auth_router
from dashboard_routes import router as dashboard_router
from home_routes import router as home_router
from api_routes import router as api_router

from connection_routes import router as connection_router
from social_routes import router as social_router
from job_routes import router as job_router
from interview_routes import router as interview_router
from messaging_routes import router as messaging_router
from hr_routes import router as hr_router
from resume_tester_routes import router as resume_tester_router
from mockinterview_routes import router as mockinterview_router
from test_results_routes import router as test_results_router
from oauth_routes import router as oauth_router
from profile_api_routes import router as profile_api_router

# Include routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["Dashboard"])
app.include_router(home_router, tags=["Home"])
app.include_router(api_router, tags=["API"])

app.include_router(connection_router, tags=["Connections"])
app.include_router(social_router, tags=["Social"])
app.include_router(job_router, tags=["Jobs"])
app.include_router(interview_router, tags=["Interview"])
app.include_router(messaging_router, tags=["Messaging"])
app.include_router(hr_router, tags=["HR Management"])
app.include_router(resume_tester_router, tags=["Resume Tester"])
app.include_router(mockinterview_router, tags=["Mock Interview"])
app.include_router(test_results_router, tags=["Test Results"])
app.include_router(oauth_router, tags=["OAuth"])
app.include_router(profile_api_router, tags=["Profile API"])

# Global exception handler for authentication errors
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions, especially authentication errors"""
    
    # Check if this is an API request
    is_api_request = (
        request.url.path.startswith("/api/") or
        "application/json" in request.headers.get("accept", "") or
        "application/json" in request.headers.get("content-type", "")
    )
    
    if exc.status_code == 401:  # Unauthorized
        if is_api_request:
            # Return JSON response for API requests
            return JSONResponse(
                status_code=401,
                content={"success": False, "message": "Authentication required", "code": "AUTH_REQUIRED"}
            )
        else:
            # Redirect to login page for browser requests
            return RedirectResponse(url="/auth/login", status_code=303)
            
    elif exc.status_code == 403:  # Forbidden
        if is_api_request:
            # Return JSON response for API requests
            return JSONResponse(
                status_code=403,
                content={"success": False, "message": "Access forbidden", "code": "ACCESS_FORBIDDEN"}
            )
        else:
            # Redirect to login page for browser requests
            return RedirectResponse(url="/auth/login", status_code=303)
    
    # For other HTTP errors
    if is_api_request:
        # Return JSON response for API requests
        return JSONResponse(
            status_code=exc.status_code,
            content={"success": False, "message": exc.detail, "code": f"HTTP_{exc.status_code}"}
        )
    else:
        # Return HTML error page for browser requests
        return HTMLResponse(
            content=f"""
            <html>
                <head><title>Error {exc.status_code}</title></head>
                <body>
                    <h1>Error {exc.status_code}</h1>
                    <p>{exc.detail}</p>
                    <a href="/auth/login">Go to Login</a>
                </body>
            </html>
            """,
            status_code=exc.status_code
        )

# Root route - redirect to home or show login
@app.get("/")
async def root():
    """Root route - redirect to home or show login"""
    return RedirectResponse(url="/home", status_code=303)

# Auto-login for testing
@app.get("/auto-login")
async def auto_login():
    """Auto login with first user for testing"""
    from models import User
    from database_enhanced import get_db
    from auth_utils import create_session_token
    
    db = next(get_db())
    user = db.query(User).first()
    
    if not user:
        return HTMLResponse("No users found. Please create a user first.")
    
    token = create_session_token(user.id)
    
    response = RedirectResponse(url="/test_profile_update.html", status_code=303)
    response.set_cookie("session_token", token, path="/")
    return response

# Test profile update page
@app.get("/test_profile_update.html")
async def test_profile_page():
    """Serve the profile test page"""
    with open("test_profile_update.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Root endpoint - let home routes handle this
# The home routes will check authentication and redirect if needed

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        db_status = test_db_connection()
        return {
            "status": "healthy" if db_status else "unhealthy",
            "database": "connected" if db_status else "disconnected",
            "timestamp": "2025-08-11T17:30:00Z"
        }
    except Exception as e:
        return {
            "status": "error",
            "error": str(e),
            "timestamp": "2025-08-11T17:30:00Z"
        }

# Debug page endpoint
@app.get("/debug")
async def debug_page():
    """Debug page for testing login functionality"""
    with open("debug_login.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Test posting page endpoint
@app.get("/test-posting")
async def test_posting_page():
    """Test page for testing posting functionality"""
    with open("test_posting.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Test image posting page endpoint
@app.get("/test-image-posting")
async def test_image_posting_page():
    """Test page for testing image posting functionality"""
    with open("test_image_posting.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Test interview interface page endpoint
@app.get("/test-interview")
async def test_interview_interface_page():
    """Test page for testing interview interface functionality"""
    with open("test_interview_interface.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Test API status page endpoint
@app.get("/test-api-status")
async def test_api_status_page():
    """Test page for testing API status and fallback functionality"""
    with open("test_api_status.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Debug HR access endpoint
@app.get("/debug-hr-access")
async def debug_hr_access():
    """Debug endpoint to test HR access without authentication"""
    try:
        from models import User
        
        db = next(get_db())
        users = db.query(User).filter(User.user_type == 'domain').limit(5).all()
        
        debug_info = []
        for user in users:
            try:
                debug_info.append({
                    "username": user.username,
                    "email": user.email,
                    "user_type": user.user_type,
                    "is_verified": user.is_verified,
                    "domain_id": user.domain_id,
                    "hr_id": user.hr_id,
                    "is_hr_user": user.is_hr_user(),
                    "access_type": user.get_access_type(),
                    "has_domain_access": user.has_domain_access()
                })
            except Exception as e:
                debug_info.append({
                    "username": user.username,
                    "error": str(e)
                })
        
        db.close()
        
        return {
            "status": "success",
            "message": "HR access debug information",
            "users": debug_info
        }
        
    except Exception as e:
        return {
            "status": "error",
            "message": f"Error: {str(e)}"
        }

# Test resume upload fix page endpoint
@app.get("/test-resume-upload")
async def test_resume_upload_page():
    """Test page for verifying resume upload fix"""
    with open("test_resume_upload.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Test mock interview integration page endpoint
@app.get("/test-mock-interview")
async def test_mock_interview_page():
    """Test page for verifying mock interview integration"""
    with open("test_mock_interview.html", "r") as f:
        content = f.read()
    return HTMLResponse(content=content)

# Profile Management API Routes
@app.post("/api/update-profile")
async def update_profile(request: Request):
    """Update user profile information"""
    try:
        # Get current user from session
        session_token = request.cookies.get("session_token")
        if not session_token:
            raise HTTPException(status_code=401, detail="Not authenticated")
        
        # Get user from session
        from auth_utils import get_user_from_session
        session_data = get_user_from_session(session_token)
        if not session_data:
            raise HTTPException(status_code=401, detail="Session expired")
        
        user_id = session_data['user_id']
        
        # Get profile data from request
        profile_data = await request.json()
        
        # Update user profile in database
        from models import User
        
        db = next(get_db())
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Update user fields
        if 'first_name' in profile_data and 'last_name' in profile_data:
            user.set_names(profile_data['first_name'], profile_data['last_name'])
        if 'title' in profile_data:
            user.title = profile_data['title']
        if 'company' in profile_data:
            user.company = profile_data['company']
        if 'industry' in profile_data:
            user.industry = profile_data['industry']
        if 'experience' in profile_data:
            user.experience = profile_data['experience']
        if 'experience_years' in profile_data:
            user.experience_years = profile_data['experience_years']
        if 'bio' in profile_data:
            user.bio = profile_data['bio']
        if 'skills' in profile_data:
            user.skills = profile_data['skills']
        if 'interests' in profile_data:
            user.interests = profile_data['interests']
        if 'education' in profile_data:
            user.education = profile_data['education']
        if 'certifications' in profile_data:
            user.certifications = profile_data['certifications']
        if 'phone' in profile_data:
            user.phone = profile_data['phone']
        if 'location' in profile_data:
            user.location = profile_data['location']
        if 'website' in profile_data:
            user.website = profile_data['website']
        if 'linkedin_url' in profile_data:
            user.linkedin_url = profile_data['linkedin_url']
        if 'github_url' in profile_data:
            user.github_url = profile_data['github_url']
        if 'twitter_url' in profile_data:
            user.twitter_url = profile_data['twitter_url']
        if 'portfolio_url' in profile_data:
            user.portfolio_url = profile_data['portfolio_url']
        if 'profile_visibility' in profile_data:
            user.profile_visibility = profile_data['profile_visibility']
        if 'show_email' in profile_data:
            user.show_email = profile_data['show_email']
        if 'show_phone' in profile_data:
            user.show_phone = profile_data['show_phone']
        
        # Save changes
        db.commit()
        
        return {"success": True, "message": "Profile updated successfully"}
        
    except Exception as e:
        logger.error(f"Error updating profile: {e}")
        return {"success": False, "message": str(e)}

@app.post("/api/upload-profile-picture")
async def upload_profile_picture(request: Request):
    """
    Production-ready profile picture upload endpoint
    
    Features:
    - Secure file validation
    - File size limits (2MB)
    - MIME type validation
    - Filename sanitization
    - Cloud storage ready
    - Comprehensive error handling
    """
    try:
        # Authentication check
        session_token = request.cookies.get("session_token")
        if not session_token:
            return {"success": False, "message": "Authentication required", "code": "AUTH_REQUIRED"}
        
        from auth_utils import get_user_from_session
        session_data = get_user_from_session(session_token)
        if not session_data:
            return {"success": False, "message": "Session expired", "code": "SESSION_EXPIRED"}
        
        user_id = session_data['user_id']
        
        # Get form data
        form = await request.form()
        file = form.get("profile_picture")
        
        if not file:
            return {"success": False, "message": "No file uploaded", "code": "NO_FILE"}
        
        # File validation
        validation_result = await validate_profile_picture(file)
        if not validation_result["valid"]:
            return {"success": False, "message": validation_result["message"], "code": validation_result["code"]}
        
        # Generate secure filename
        filename = generate_secure_filename(file.filename)
        
        # Save file to storage
        storage_result = await save_profile_picture(file, filename)
        if not storage_result["success"]:
            return {"success": False, "message": storage_result["message"], "code": "STORAGE_ERROR"}
        
        # Update database
        db_result = await update_user_profile_picture(user_id, storage_result["file_url"])
        if not db_result["success"]:
            return {"success": False, "message": db_result["message"], "code": "DB_ERROR"}
        
        return {
            "success": True, 
            "message": "Profile picture uploaded successfully",
            "file_url": storage_result["file_url"],
            "filename": filename
        }
        
    except Exception as e:
        logger.error(f"Error uploading profile picture: {e}")
        return {"success": False, "message": "Internal server error", "code": "INTERNAL_ERROR"}

async def validate_profile_picture(file) -> dict:
    """Validate uploaded profile picture file"""
    try:
        # Check file size (2MB limit)
        if file.size > 2 * 1024 * 1024:
            return {"valid": False, "message": "File size must be less than 2MB", "code": "FILE_TOO_LARGE"}
        
        # Check MIME type
        allowed_mimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
        if file.content_type not in allowed_mimes:
            return {"valid": False, "message": "Only JPG, PNG, and WebP images are allowed", "code": "INVALID_TYPE"}
        
        # Check file extension
        allowed_extensions = ['.jpg', '.jpeg', '.png', '.webp']
        file_extension = os.path.splitext(file.filename)[1].lower()
        if file_extension not in allowed_extensions:
            return {"valid": False, "message": "Invalid file extension", "code": "INVALID_EXTENSION"}
        
        return {"valid": True, "message": "File validation passed", "code": "VALID"}
        
    except Exception as e:
        logger.error(f"File validation error: {e}")
        return {"valid": False, "message": "File validation failed", "code": "VALIDATION_ERROR"}

def generate_secure_filename(original_filename: str) -> str:
    """Generate a secure, unique filename"""
    import uuid
    import re
    
    # Remove any path components and get just the filename
    filename = os.path.basename(original_filename)
    
    # Remove any non-alphanumeric characters except dots and hyphens
    filename = re.sub(r'[^a-zA-Z0-9.-]', '', filename)
    
    # Generate unique identifier
    unique_id = str(uuid.uuid4())
    
    # Get file extension
    file_extension = os.path.splitext(filename)[1].lower()
    
    # Create secure filename: timestamp_uuid.extension
    timestamp = int(time.time())
    secure_filename = f"{timestamp}_{unique_id}{file_extension}"
    
    return secure_filename

async def save_profile_picture(file, filename: str) -> dict:
    """Save profile picture to storage (local or cloud)"""
    try:
        # For now, save to local storage
        # In production, you can easily switch to S3 or other cloud storage
        
        upload_dir = os.path.join(BASE_DIR, "static", "uploads", "profile_pictures")
        os.makedirs(upload_dir, exist_ok=True)
        
        file_path = os.path.join(upload_dir, filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Generate file URL
        file_url = f"/static/uploads/profile_pictures/{filename}"
        
        return {"success": True, "file_url": file_url, "message": "File saved successfully"}
        
    except Exception as e:
        logger.error(f"Error saving profile picture: {e}")
        return {"success": False, "message": f"Failed to save file: {str(e)}"}

async def update_user_profile_picture(user_id: int, file_url: str) -> dict:
    """Update user's profile picture in database"""
    try:
        from models import User
        
        db = next(get_db())
        user = db.query(User).filter(User.id == user_id).first()
        
        if not user:
            return {"success": False, "message": "User not found"}
        
        # Update profile picture
        user.update_profile_pic(file_url)
        db.commit()
        
        return {"success": True, "message": "Profile picture updated in database"}
        
    except Exception as e:
        logger.error(f"Error updating database: {e}")
        return {"success": False, "message": f"Database update failed: {str(e)}"}

@app.post("/api/test-upload-profile-image")
async def test_upload_profile_image(request: Request):
    """Test endpoint for profile image upload (no authentication required)"""
    try:
        # Get form data
        form = await request.form()
        file = form.get("profile_image")
        
        if not file:
            return {"success": False, "message": "No file uploaded"}
        
        # Validate file type
        if not file.content_type.startswith('image/'):
            return {"success": False, "message": "File must be an image (JPG, PNG, GIF)"}
        
        # Validate file size (5MB limit)
        if file.size > 5 * 1024 * 1024:
            return {"success": False, "message": "File size must be less than 5MB"}
        
        # Generate unique filename
        import uuid
        import os
        file_extension = os.path.splitext(file.filename)[1]
        filename = f"test_{uuid.uuid4()}{file_extension}"
        
        # Save file to uploads directory
        upload_dir = os.path.join(BASE_DIR, "static", "uploads")
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, filename)
        
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        return {"success": True, "message": "Test image uploaded successfully", "filename": filename}
        
    except Exception as e:
        logger.error(f"Error in test upload: {e}")
        return {"success": False, "message": f"Server error: {str(e)}"}

# Import and include streak routes
try:
    from streak_routes import router as streak_router
    app.include_router(streak_router, tags=["Streaks"])
    logger.info("Streak routes included successfully")
except Exception as e:
    logger.warning(f"Could not include streak routes: {e}")

# Import and include job recommendation routes
try:
    from job_recommendation_routes import router as job_recommendation_router
    app.include_router(job_recommendation_router, tags=["Job Recommendations"])
    logger.info("Job recommendation routes included successfully")
except Exception as e:
    logger.warning(f"Could not include job recommendation routes: {e}")

# Import and include test auth routes for debugging
try:
    from test_auth_route import router as test_auth_router
    app.include_router(test_auth_router, tags=["Test Auth"])
    logger.info("Test auth routes included successfully")
except Exception as e:
    logger.warning(f"Could not include test auth routes: {e}")

logger.info("CareerConnect FastAPI application configured successfully")
