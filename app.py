import os
import logging
from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, HTMLResponse
from contextlib import asynccontextmanager
from database import (
    engine, 
    test_db_connection, 
    get_db_info, 
    init_database, 
    check_database_health,
    cleanup_database
)
from fastapi.responses import RedirectResponse

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Get the directory where this file is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Upload configuration
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'static', 'uploads')
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size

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
    title="CareerConnect Dashboard",
    description="A professional networking platform dashboard",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files with absolute path
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")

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

# Global exception handler for authentication errors
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions, especially authentication errors"""
    if exc.status_code == 401:  # Unauthorized
        # Redirect to login page for authentication errors
        return RedirectResponse(url="/auth/login", status_code=303)
    elif exc.status_code == 403:  # Forbidden
        # Redirect to login page for forbidden errors
        return RedirectResponse(url="/auth/login", status_code=303)
    
    # For other HTTP errors, return a simple error page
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

# Root redirect to login
@app.get("/")
async def root():
    """Root endpoint - redirect to login page"""
    return RedirectResponse(url="/auth/login", status_code=303)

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

logger.info("CareerConnect FastAPI application configured successfully")
