import os
import logging
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Request, Form, Query, Response
from fastapi.responses import HTMLResponse, RedirectResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from typing import Optional
from database_enhanced import get_db
from models import User, Job, JobApplication
from auth_utils import get_user_from_session

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize router
router = APIRouter(tags=["Jobs"])

# Get templates
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

# ==================== TEST ROUTE ====================

@router.get("/debug/test", response_class=HTMLResponse)
async def test_route(request: Request):
    """Simple test route to check if routing is working"""
    return HTMLResponse("""
    <!DOCTYPE html>
    <html>
    <head><title>Test Route</title></head>
    <body>
        <h1>Test Route Working!</h1>
        <p>If you can see this, the job routes are working correctly.</p>
        <a href="/home">Back to Home</a>
    </body>
    </html>
    """)

# ==================== JOB POSTING (Domain Users Only) ====================

@router.get("/jobs/post", response_class=HTMLResponse)
async def job_posting_page(request: Request, db: Session = Depends(get_db)):
    """Display job posting form (domain users only)"""
    try:
        # Check if user is authenticated
        session_token = request.cookies.get("session_token")
        if not session_token:
            return RedirectResponse(url="/auth/login", status_code=302)
        
        session_data = get_user_from_session(session_token)
        if not session_data:
            return RedirectResponse(url="/auth/login", status_code=302)
        
        # Get user from database
        current_user = db.query(User).filter(User.id == session_data['user_id']).first()
        if not current_user:
            return RedirectResponse(url="/auth/login", status_code=302)
        
        # Check if user can post jobs
        if not current_user.can_post_jobs():
            return templates.TemplateResponse("job_posting.html", {
                "request": request,
                "error": "Only verified domain users can post jobs. Please use a company email address."
            })
        
        return templates.TemplateResponse("job_posting.html", {
            "request": request,
            "user": current_user
        })
        
    except Exception as e:
        logger.error(f"Error accessing job posting page: {e}")
        return RedirectResponse(url="/auth/login", status_code=302)

@router.get("/jobs/hr-demo", response_class=HTMLResponse)
async def hr_demo_page(request: Request):
    """Display HR demo page showing company features"""
    return templates.TemplateResponse("hr_demo.html", {"request": request})

@router.post("/jobs/create")
async def create_job(
    request: Request,
    title: str = Form(...),
    company: str = Form(...),
    location: str = Form(...),
    job_type: str = Form(...),
    salary_range: str = Form(...),
    description: str = Form(...),
    requirements: str = Form(...),
    benefits: str = Form(...),
    application_deadline: str = Form(...),
    db: Session = Depends(get_db)
):
    logger.info(f"Job creation request received: {title} at {company}")
    logger.info(f"Form data: title={title}, company={company}, location={location}, job_type={job_type}")
    try:
        # Get current user from session
        session_token = request.cookies.get("session_token")
        logger.info(f"Session token from cookies: {session_token[:20] if session_token else 'None'}...")
        
        if not session_token:
            raise HTTPException(status_code=401, detail="Please log in.")
        
        session_data = get_user_from_session(session_token)
        logger.info(f"Session data: {session_data}")
        
        if not session_data:
            raise HTTPException(status_code=401, detail="Not authenticated. Please log in again.")
        
        # Get user from database
        current_user = db.query(User).filter(User.id == session_data['user_id']).first()
        logger.info(f"Current user: {current_user.username if current_user else 'None'}, user_type: {current_user.user_type if current_user else 'None'}, is_verified: {current_user.is_verified if current_user else 'None'}")
        
        if not current_user:
            raise HTTPException(status_code=404, detail="User not found.")
        
        # Check if user can post jobs
        can_post = current_user.can_post_jobs()
        logger.info(f"Can post jobs: {can_post}")
        
        if not can_post:
            # Provide more helpful error message based on user status
            if current_user.user_type == 'normal':
                detail = "Only verified company users can post jobs. Please contact support to upgrade your account or use a company email address."
            elif current_user.user_type == 'domain' and not current_user.is_verified:
                detail = "Your company email needs to be verified before you can post jobs. Please check your email for verification instructions."
            else:
                detail = "Only verified domain users can post jobs. Please use a company email address."
            
            raise HTTPException(status_code=403, detail=detail)
        
        # Parse application deadline
        try:
            deadline = datetime.fromisoformat(application_deadline.replace('Z', '+00:00'))
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid deadline format")
        
        # Create job
        job = Job(
            title=title,
            company=company,
            location=location,
            job_type=job_type,
            salary_range=salary_range,
            description=description,
            requirements=requirements,
            benefits=benefits,
            application_deadline=deadline,
            posted_by=current_user.id,
            posted_at=datetime.now(),
            is_active=True
        )
        
        db.add(job)
        db.commit()
        db.refresh(job)
        
        logger.info(f"Job '{title}' posted successfully by user {current_user.username}")
        
        return JSONResponse({
            "message": "Job posted successfully!", 
            "job_id": job.id, 
            "status": "success"
        })
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating job: {str(e)}")
        logger.error(f"Exception type: {type(e)}")
        logger.error(f"Exception details: {e}")
        raise HTTPException(status_code=500, detail=f"Error creating job: {str(e)}")

@router.get("/jobs", response_class=HTMLResponse)
async def jobs_listing_page(
    request: Request,
    db: Session = Depends(get_db)
):
    """Display all active jobs"""
    try:
        # Get all active jobs
        jobs = db.query(Job).filter(Job.is_active == True).order_by(Job.posted_at.desc()).all()
        
        # Get current user from session to determine if they can see HR actions
        session_token = request.cookies.get("session_token")
        current_user = None
        if session_token:
            session_data = get_user_from_session(session_token)
            if session_data:
                current_user = db.query(User).filter(User.id == session_data['user_id']).first()
        
        return templates.TemplateResponse("jobs.html", {
            "request": request,
            "jobs": jobs,
            "current_user": current_user
        })
        
    except Exception as e:
        logger.error(f"Jobs listing error: {e}")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while loading jobs"
        )

@router.get("/jobs/search")
async def search_jobs(
    request: Request,
    query: Optional[str] = Query(None, description="Search term"),
    location: Optional[str] = Query(None, description="Filter by location"),
    job_type: Optional[str] = Query(None, description="Filter by job type"),
    db: Session = Depends(get_db)
):
    """Search for jobs by title, company, or description"""
    try:
        search_query = db.query(Job).filter(Job.is_active == True)
        
        if query:
            search_terms = query.split()
            for term in search_terms:
                search_query = search_query.filter(
                    (Job.title.ilike(f'%{term}%')) |
                    (Job.company.ilike(f'%{term}%')) |
                    (Job.description.ilike(f'%{term}%'))
                )
        
        if location:
            search_query = search_query.filter(Job.location.ilike(f'%{location}%'))
            
        if job_type:
            search_query = search_query.filter(Job.job_type == job_type)
        
        jobs = search_query.order_by(Job.posted_at.desc()).limit(20).all()
        
        # Get poster information for each job
        jobs_data = []
        for job in jobs:
            posted_by = db.query(User).get(job.posted_by)
            jobs_data.append({
                "id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "job_type": job.job_type,
                "salary_range": job.salary_range,
                "description": job.description,
                "posted_at": job.posted_at,
                "posted_by": posted_by.full_name if posted_by else "Unknown",
                "application_deadline": job.application_deadline
            })
        
        return {"jobs": jobs_data, "total": len(jobs_data)}
        
    except Exception as e:
        logging.error(f"Error searching jobs: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error searching jobs: {str(e)}")

# ==================== JOB APPLICATIONS ====================

@router.post("/jobs/apply", response_class=JSONResponse)
async def apply_for_job(
    request: Request,
    db: Session = Depends(get_db)
):
    """Users can apply for jobs"""
    try:
        # Get form data
        form_data = await request.form()
        
        # Extract application details
        job_id = form_data.get("job_id")
        cover_letter = form_data.get("cover_letter", "")
        resume_path = form_data.get("resume_path", "")
        
        # Validate required fields
        if not job_id:
            raise HTTPException(status_code=400, detail="Job ID is required")
        
        # Get current user from session
        session_token = request.cookies.get("session_token")
        if not session_token:
            raise HTTPException(status_code=401, detail="Please log in.")
        
        session_data = get_user_from_session(session_token)
        if not session_data:
            raise HTTPException(status_code=401, detail="Not authenticated.")
        
        current_user = db.query(User).filter(User.id == session_data['user_id']).first()
        if not current_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if job exists and is active
        job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job not found or not active")
        
        # Check if user has already applied for this job
        existing_application = db.query(JobApplication).filter(
            JobApplication.job_id == job_id,
            JobApplication.applicant_id == current_user.id
        ).first()
        
        if existing_application:
            raise HTTPException(status_code=400, detail="You have already applied for this job")
        
        # Create new job application
        new_application = JobApplication(
            job_id=job_id,
            applicant_id=current_user.id,
            cover_letter=cover_letter,
            resume_path=resume_path,
            status='pending',
            applied_at=datetime.now()
        )
        
        db.add(new_application)
        
        # Update job applications count
        job.applications_count = (job.applications_count or 0) + 1
        
        db.commit()
        db.refresh(new_application)
        
        logger.info(f"New job application submitted by {current_user.email} for job {job_id}")
        
        return {
            "success": True,
            "message": "Application submitted successfully",
            "application_id": new_application.id
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error submitting job application: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error submitting application: {str(e)}")

@router.get("/jobs/{job_id}", response_class=HTMLResponse)
async def job_detail_page(
    request: Request,
    job_id: int,
    db: Session = Depends(get_db)
):
    """Display job details page"""
    try:
        job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        # Get poster information
        poster = db.query(User).get(job.posted_by)
        
        return templates.TemplateResponse("job_detail.html", {
            "request": request,
            "job": job,
            "poster": poster
        })
        
    except Exception as e:
        logger.error(f"Job detail error: {e}")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while loading job details"
        )



@router.delete("/jobs/{job_id}")
async def delete_job(
    request: Request,
    job_id: int,
    db: Session = Depends(get_db)
):
    """Delete a job (only the poster can delete)"""
    try:
        # Get current user from session
        session_token = request.cookies.get("session_token")
        if not session_token:
            raise HTTPException(status_code=401, detail="Please log in.")
        
        session_data = get_user_from_session(session_token)
        if not session_data:
            raise HTTPException(status_code=401, detail="Not authenticated. Please log in again.")
        
        # Get user from database
        current_user = db.query(User).filter(User.id == session_data['user_id']).first()
        if not current_user:
            raise HTTPException(status_code=401, detail="User not found.")
        
        # Check if job exists
        job = db.query(Job).filter(Job.id == job_id).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        # Check if user is the poster
        if job.posted_by != current_user.id:
            raise HTTPException(status_code=403, detail="Only the job poster can delete this job")
        
        # Soft delete by setting is_active to False
        job.is_active = False
        db.commit()
        
        logger.info(f"Job '{job.title}' deleted by user {current_user.username}")
        
        return {"message": "Job deleted successfully!", "status": "success"}
        
    except Exception as e:
        db.rollback()
        logging.error(f"Error deleting job: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error deleting job: {str(e)}")

# ==================== ADMIN/DEV FEATURES ====================

@router.post("/admin/enable-dev-mode")
async def enable_dev_mode():
    """Enable development mode to allow all users to post jobs"""
    try:
        # Create the .dev_mode file
        with open('.dev_mode', 'w') as f:
            f.write('ALLOW_ALL_USERS_TO_POST_JOBS=True\n')
            f.write('DEV_MODE=True\n')
            f.write('# This file enables development mode where all users can post jobs\n')
        
        logger.info("Development mode enabled - all users can now post jobs")
        
        return {
            "message": "Development mode enabled successfully! All users can now post jobs.",
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error enabling dev mode: {e}")
        raise HTTPException(status_code=500, detail=f"Error enabling dev mode: {str(e)}")

@router.get("/admin/job-stats")
async def get_job_stats(db: Session = Depends(get_db)):
    """Get job posting statistics for debugging"""
    try:
        total_jobs = db.query(Job).count()
        active_jobs = db.query(Job).filter(Job.is_active == True).count()
        total_users = db.query(User).count()
        domain_users = db.query(User).filter(User.user_type == 'domain').count()
        verified_users = db.query(User).filter(User.is_verified == True).count()
        can_post_jobs = db.query(User).filter(User.user_type == 'domain', User.is_verified == True).count()
        
        import os
        dev_mode_enabled = os.path.exists('.dev_mode')
        
        # Session info
        from auth_utils import user_sessions
        active_sessions = len(user_sessions)
        
        return {
            "jobs": {
                "total": total_jobs,
                "active": active_jobs
            },
            "users": {
                "total": total_users,
                "domain": domain_users,
                "verified": verified_users,
                "can_post_jobs": can_post_jobs
            },
            "sessions": {
                "active": active_sessions
            },
            "dev_mode_enabled": dev_mode_enabled,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting job stats: {e}")
        raise HTTPException(status_code=500, detail=f"Error getting job stats: {str(e)}")

@router.post("/admin/create-debug-session")
async def create_debug_session(response: Response, db: Session = Depends(get_db)):
    """Create a debug session for testing (development only)"""
    try:
        import os
        if not os.path.exists('.dev_mode'):
            raise HTTPException(status_code=403, detail="Debug features only available in development mode")
        
        # Get first user
        user = db.query(User).first()
        if not user:
            raise HTTPException(status_code=404, detail="No users found")
        
        # Create session
        from auth_utils import create_session_token
        session_token = create_session_token(user.id)
        
        # Set cookie
        response.set_cookie(
            key="session_token",
            value=session_token,
            max_age=86400,  # 1 day
            httponly=True,
            secure=False,
            samesite="lax"
        )
        
        logger.info(f"Debug session created for user {user.email}")
        
        return {
            "message": f"Debug session created for user {user.email}",
            "user_id": user.id,
            "session_token": session_token[:20] + "...",
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error creating debug session: {e}")
        raise HTTPException(status_code=500, detail=f"Error creating debug session: {str(e)}")

# ==================== JOB SEARCH API ====================

@router.get("/api/jobs/search")
async def search_jobs(
    q: Optional[str] = Query(None, description="Search query"),
    location: Optional[str] = Query(None, description="Location filter"),
    job_type: Optional[str] = Query(None, description="Job type filter"),
    db: Session = Depends(get_db)
):
    """Search jobs with filters"""
    try:
        query = db.query(Job).filter(Job.is_active == True)
        
        # Apply search filters
        if q:
            search_term = f"%{q}%"
            query = query.filter(
                (Job.title.ilike(search_term)) |
                (Job.company.ilike(search_term)) |
                (Job.description.ilike(search_term))
            )
        
        if location:
            location_term = f"%{location}%"
            query = query.filter(Job.location.ilike(location_term))
        
        if job_type:
            query = query.filter(Job.job_type == job_type)
        
        # Order by most recent
        jobs = query.order_by(Job.posted_at.desc()).all()
        
        # Convert to dict for JSON response
        job_list = []
        for job in jobs:
            job_dict = {
                "id": job.id,
                "title": job.title,
                "company": job.company,
                "location": job.location,
                "job_type": job.job_type,
                "salary_range": job.salary_range,
                "description": job.description,
                "posted_at": job.posted_at.isoformat() if job.posted_at else None,
                "is_active": job.is_active
            }
            job_list.append(job_dict)
        
        return {"jobs": job_list, "total": len(job_list)}
        
    except Exception as e:
        logger.error(f"Error searching jobs: {e}")
        raise HTTPException(status_code=500, detail=f"Error searching jobs: {str(e)}")

# ==================== JOB BOOKMARKING API ====================

@router.post("/api/jobs/bookmark")
async def bookmark_job(
    request: Request,
    job_data: dict,
    db: Session = Depends(get_db)
):
    """Add a job to user's bookmarks"""
    try:
        # Get current user from session
        session_token = request.cookies.get("session_token")
        if not session_token:
            raise HTTPException(status_code=401, detail="Please log in.")
        
        session_data = get_user_from_session(session_token)
        if not session_data:
            raise HTTPException(status_code=401, detail="Not authenticated.")
        
        user_id = session_data['user_id']
        job_id = job_data.get('job_id')
        
        if not job_id:
            raise HTTPException(status_code=400, detail="Job ID is required")
        
        # Check if job exists and is active
        job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job not found or inactive")
        
        # For now, just return success (bookmark system can be implemented later)
        # TODO: Implement actual bookmark storage in database
        
        return {"message": "Job bookmarked successfully", "status": "success"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error bookmarking job: {e}")
        raise HTTPException(status_code=500, detail=f"Error bookmarking job: {str(e)}")

@router.delete("/api/jobs/bookmark/{job_id}")
async def remove_bookmark(
    job_id: int,
    request: Request,
    db: Session = Depends(get_db)
):
    """Remove a job from user's bookmarks"""
    try:
        # Get current user from session
        session_token = request.cookies.get("session_token")
        if not session_token:
            raise HTTPException(status_code=401, detail="Not authenticated.")
        
        session_data = get_user_from_session(session_token)
        if not session_data:
            raise HTTPException(status_code=401, detail="Not authenticated.")
        
        user_id = session_data['user_id']
        
        # Check if job exists
        job = db.query(Job).filter(Job.id == job_id).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        # For now, just return success (bookmark system can be implemented later)
        # TODO: Implement actual bookmark storage in database
        
        return {"message": "Bookmark removed successfully", "status": "success"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error removing bookmark: {e}")
        raise HTTPException(status_code=500, detail=f"Error removing bookmark: {str(e)}")

        raise
    except Exception as e:
        logger.error(f"Error submitting job application: {e}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error submitting application: {str(e)}")

@router.get("/apply-form/{job_id}", response_class=HTMLResponse)
async def get_job_application_form(
    job_id: int,
    request: Request,
    db: Session = Depends(get_db)
):
    """Get the job application form for a specific job"""
    try:
        # Check if user is authenticated
        session_token = request.cookies.get("session_token")
        if not session_token:
            return RedirectResponse(url="/auth/login", status_code=302)
        
        session_data = get_user_from_session(session_token)
        if not session_data:
            return RedirectResponse(url="/auth/login", status_code=302)
        
        current_user = db.query(User).filter(User.id == session_data['user_id']).first()
        if not current_user:
            return RedirectResponse(url="/auth/login", status_code=302)
        
        # Get job details
        job = db.query(Job).filter(Job.id == job_id, Job.is_active == True).first()
        if not job:
            raise HTTPException(status_code=404, detail="Job not found or not active")
        
        # Check if user has already applied
        existing_application = db.query(JobApplication).filter(
            JobApplication.job_id == job_id,
            JobApplication.applicant_id == current_user.id
        ).first()
        
        if existing_application:
            return templates.TemplateResponse("job_already_applied.html", {
                "request": request,
                "user": current_user,
                "job": job,
                "application": existing_application
            })
        
        return templates.TemplateResponse("job_application_form.html", {
            "request": request,
            "user": current_user,
            "job": job
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting job application form: {e}")
        raise HTTPException(status_code=500, detail=f"Error loading application form: {str(e)}")


