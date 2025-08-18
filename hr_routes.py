"""
HR Dashboard Routes
==================

This module contains routes for HR functionality including:
- Job application management
- Candidate profile viewing
- Application status updates
- HR-only access control
"""

import os
import logging
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Request, Form, Query, Response
from fastapi.responses import HTMLResponse, RedirectResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from database import get_db
from models import User, Job, JobApplication
from auth_utils import get_current_user

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Router instance
router = APIRouter(prefix="/hr", tags=["HR Management"])

# Templates
templates = Jinja2Templates(directory="templates")

# HR Authentication Dependency
def get_hr_user(current_user: User = Depends(get_current_user)) -> User:
    """Verify that current user has HR privileges - DOMAIN EMAIL REQUIRED"""
    logger.info(f"HR access check for user: {current_user.email}")
    logger.info(f"User type: {current_user.user_type}")
    logger.info(f"Is verified: {current_user.is_verified}")
    logger.info(f"Is domain email: {current_user.is_domain_email()}")
    logger.info(f"Can manage applications: {current_user.can_manage_applications()}")
    
    # Check if user has domain email
    if not current_user.is_domain_email():
        logger.warning(f"HR access denied for {current_user.email} - not a domain email")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. HR dashboard is only available for users with company email addresses."
        )
    
    # Check if user has HR privileges
    if not current_user.can_manage_applications():
        logger.warning(f"HR access denied for {current_user.email} - insufficient privileges")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. HR privileges required. Please ensure your company email is verified."
        )
    
    logger.info(f"HR access granted for {current_user.email}")
    return current_user

# ==================== HR DASHBOARD ====================

@router.get("/dashboard", response_class=HTMLResponse)
async def hr_dashboard(
    request: Request,
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """HR Dashboard - Main overview page"""
    try:
        # Get HR user's posted jobs
        posted_jobs = db.query(Job).filter(
            Job.posted_by == hr_user.id,
            Job.is_active == True
        ).order_by(desc(Job.posted_at)).all()
        
        # Get applications for HR user's jobs
        job_ids = [job.id for job in posted_jobs]
        applications = []
        
        if job_ids:
            applications = db.query(JobApplication).join(Job).filter(
                Job.posted_by == hr_user.id
            ).order_by(desc(JobApplication.applied_at)).all()
        
        # Calculate statistics
        total_jobs = len(posted_jobs)
        total_applications = len(applications)
        pending_applications = sum(1 for app in applications if app.status == 'pending')
        reviewed_applications = sum(1 for app in applications if app.status == 'reviewed')
        interviews_scheduled = sum(1 for app in applications if app.status == 'interview')
        
        # Recent applications (last 7 days)
        week_ago = datetime.now() - timedelta(days=7)
        recent_applications = [app for app in applications if app.applied_at >= week_ago]
        
        context = {
            "request": request,
            "hr_user": hr_user,
            "posted_jobs": posted_jobs,
            "applications": applications[:10],  # Latest 10 applications
            "stats": {
                "total_jobs": total_jobs,
                "total_applications": total_applications,
                "pending_applications": pending_applications,
                "reviewed_applications": reviewed_applications,
                "interviews_scheduled": interviews_scheduled,
                "recent_applications": len(recent_applications)
            }
        }
        
        return templates.TemplateResponse("hr_dashboard.html", context)
        
    except Exception as e:
        logger.error(f"Error loading HR dashboard: {e}")
        raise HTTPException(status_code=500, detail="Error loading HR dashboard")

# ==================== JOB APPLICATION MANAGEMENT ====================

@router.get("/applications")
async def get_applications(
    job_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    limit: int = Query(50),
    offset: int = Query(0),
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """Get job applications for HR user's job postings"""
    try:
        # Base query for applications to HR user's jobs
        query = db.query(JobApplication).join(Job).filter(
            Job.posted_by == hr_user.id
        )
        
        # Apply filters
        if job_id:
            query = query.filter(JobApplication.job_id == job_id)
        
        if status:
            query = query.filter(JobApplication.status == status)
        
        # Get total count
        total_count = query.count()
        
        # Apply pagination and ordering
        applications = query.order_by(desc(JobApplication.applied_at)).offset(offset).limit(limit).all()
        
        # Format response
        applications_data = []
        for app in applications:
            applications_data.append({
                "id": app.id,
                "job": {
                    "id": app.job.id,
                    "title": app.job.title,
                    "company": app.job.company
                },
                "applicant": {
                    "id": app.applicant.id,
                    "name": app.applicant.full_name,
                    "email": app.applicant.email,
                    "profile_image": app.applicant.get_profile_image_url(),
                    "title": app.applicant.title,
                    "company": app.applicant.company,
                    "location": app.applicant.location,
                    "experience_years": app.applicant.experience_years,
                    "skills": app.applicant.skills
                },
                "status": app.status,
                "applied_at": app.applied_at.isoformat(),
                "reviewed_at": app.reviewed_at.isoformat() if app.reviewed_at else None,
                "hr_rating": app.hr_rating,
                "notes": app.notes,
                "cover_letter": app.cover_letter,
                "resume_path": app.resume_path,
                "interview_scheduled": app.interview_scheduled.isoformat() if app.interview_scheduled else None
            })
        
        return {
            "applications": applications_data,
            "total_count": total_count,
            "offset": offset,
            "limit": limit,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting applications: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving applications")

@router.get("/applications/{application_id}")
async def get_application_detail(
    application_id: int,
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """Get detailed information about a specific application"""
    try:
        # Get application with ownership check
        application = db.query(JobApplication).join(Job).filter(
            JobApplication.id == application_id,
            Job.posted_by == hr_user.id
        ).first()
        
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        # Get applicant's full profile
        applicant = application.applicant
        
        return {
            "application": {
                "id": application.id,
                "status": application.status,
                "applied_at": application.applied_at.isoformat(),
                "reviewed_at": application.reviewed_at.isoformat() if application.reviewed_at else None,
                "hr_rating": application.hr_rating,
                "notes": application.notes,
                "cover_letter": application.cover_letter,
                "resume_path": application.resume_path,
                "interview_scheduled": application.interview_scheduled.isoformat() if application.interview_scheduled else None,
                "interview_notes": application.interview_notes
            },
            "job": {
                "id": application.job.id,
                "title": application.job.title,
                "company": application.job.company,
                "location": application.job.location,
                "job_type": application.job.job_type
            },
            "applicant": {
                "id": applicant.id,
                "username": applicant.username,
                "email": applicant.email,
                "full_name": applicant.full_name,
                "title": applicant.title,
                "company": applicant.company,
                "location": applicant.location,
                "bio": applicant.bio,
                "profile_image": applicant.get_profile_image_url(),
                "phone": applicant.phone if applicant.show_phone else None,
                "website": applicant.website,
                "linkedin_url": applicant.linkedin_url,
                "github_url": applicant.github_url,
                "industry": applicant.industry,
                "skills": applicant.skills,
                "experience_years": applicant.experience_years,
                "education": applicant.education,
                "certifications": applicant.certifications,
                "created_at": applicant.created_at.isoformat()
            },
            "status": "success"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting application detail: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving application details")

@router.put("/applications/{application_id}/status")
async def update_application_status(
    application_id: int,
    request: Request,
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """Update application status and add HR notes"""
    try:
        # Parse request data
        data = await request.json()
        new_status = data.get("status")
        notes = data.get("notes", "")
        hr_rating = data.get("hr_rating")
        interview_date = data.get("interview_date")
        interview_notes = data.get("interview_notes", "")
        
        # Validate status
        valid_statuses = ['pending', 'reviewed', 'interview', 'rejected', 'hired']
        if new_status not in valid_statuses:
            raise HTTPException(status_code=400, detail="Invalid status")
        
        # Get application with ownership check
        application = db.query(JobApplication).join(Job).filter(
            JobApplication.id == application_id,
            Job.posted_by == hr_user.id
        ).first()
        
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        # Update application
        application.status = new_status
        application.notes = notes
        application.reviewed_at = datetime.now()
        
        if hr_rating and 1 <= hr_rating <= 5:
            application.hr_rating = hr_rating
        
        if interview_date:
            application.interview_scheduled = datetime.fromisoformat(interview_date)
        
        if interview_notes:
            application.interview_notes = interview_notes
        
        db.commit()
        
        logger.info(f"HR user {hr_user.id} updated application {application_id} to status: {new_status}")
        
        return {
            "message": "Application status updated successfully",
            "application_id": application_id,
            "new_status": new_status,
            "status": "success"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating application status: {e}")
        raise HTTPException(status_code=500, detail="Error updating application status")

# ==================== CANDIDATE MANAGEMENT ====================

@router.get("/candidates")
async def get_candidates(
    job_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    skills: Optional[str] = Query(None),
    experience_min: Optional[int] = Query(None),
    location: Optional[str] = Query(None),
    limit: int = Query(50),
    offset: int = Query(0),
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """Search and filter candidates who applied to HR's jobs"""
    try:
        # Base query for applicants to HR user's jobs
        query = db.query(User).join(JobApplication).join(Job).filter(
            Job.posted_by == hr_user.id
        ).distinct()
        
        # Apply filters
        if job_id:
            query = query.filter(JobApplication.job_id == job_id)
        
        if search:
            search_term = f"%{search}%"
            query = query.filter(
                (User.full_name.ilike(search_term)) |
                (User.email.ilike(search_term)) |
                (User.title.ilike(search_term)) |
                (User.skills.ilike(search_term))
            )
        
        if skills:
            skills_term = f"%{skills}%"
            query = query.filter(User.skills.ilike(skills_term))
        
        if experience_min:
            query = query.filter(User.experience_years >= experience_min)
        
        if location:
            location_term = f"%{location}%"
            query = query.filter(User.location.ilike(location_term))
        
        # Get total count
        total_count = query.count()
        
        # Apply pagination
        candidates = query.offset(offset).limit(limit).all()
        
        # Format response
        candidates_data = []
        for candidate in candidates:
            # Get applications from this candidate to HR's jobs
            candidate_applications = db.query(JobApplication).join(Job).filter(
                JobApplication.applicant_id == candidate.id,
                Job.posted_by == hr_user.id
            ).all()
            
            candidates_data.append({
                "id": candidate.id,
                "name": candidate.full_name,
                "email": candidate.email,
                "title": candidate.title,
                "company": candidate.company,
                "location": candidate.location,
                "bio": candidate.bio,
                "profile_image": candidate.get_profile_image_url(),
                "experience_years": candidate.experience_years,
                "skills": candidate.skills,
                "applications_count": len(candidate_applications),
                "latest_application": candidate_applications[0].applied_at.isoformat() if candidate_applications else None
            })
        
        return {
            "candidates": candidates_data,
            "total_count": total_count,
            "offset": offset,
            "limit": limit,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting candidates: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving candidates")

# ==================== HR STATISTICS ====================

@router.get("/stats")
async def get_hr_stats(
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """Get comprehensive HR statistics"""
    try:
        # Get HR user's jobs
        jobs = db.query(Job).filter(Job.posted_by == hr_user.id).all()
        job_ids = [job.id for job in jobs]
        
        # Get applications
        applications = []
        if job_ids:
            applications = db.query(JobApplication).filter(
                JobApplication.job_id.in_(job_ids)
            ).all()
        
        # Calculate time-based statistics
        now = datetime.now()
        week_ago = now - timedelta(days=7)
        month_ago = now - timedelta(days=30)
        
        # Applications by status
        status_counts = {}
        for status in ['pending', 'reviewed', 'interview', 'rejected', 'hired']:
            status_counts[status] = sum(1 for app in applications if app.status == status)
        
        # Recent activity
        recent_applications = [app for app in applications if app.applied_at >= week_ago]
        monthly_applications = [app for app in applications if app.applied_at >= month_ago]
        
        # Job performance
        job_stats = []
        for job in jobs:
            job_applications = [app for app in applications if app.job_id == job.id]
            job_stats.append({
                "id": job.id,
                "title": job.title,
                "posted_at": job.posted_at.isoformat(),
                "applications_count": len(job_applications),
                "pending_count": sum(1 for app in job_applications if app.status == 'pending'),
                "hired_count": sum(1 for app in job_applications if app.status == 'hired'),
                "avg_rating": round(sum(app.hr_rating for app in job_applications if app.hr_rating) / len([app for app in job_applications if app.hr_rating]), 2) if any(app.hr_rating for app in job_applications) else None
            })
        
        return {
            "overview": {
                "total_jobs": len(jobs),
                "active_jobs": sum(1 for job in jobs if job.is_active),
                "total_applications": len(applications),
                "unique_applicants": len(set(app.applicant_id for app in applications))
            },
            "applications_by_status": status_counts,
            "recent_activity": {
                "week_applications": len(recent_applications),
                "month_applications": len(monthly_applications)
            },
            "job_performance": job_stats,
            "status": "success"
        }
        
    except Exception as e:
        logger.error(f"Error getting HR stats: {e}")
        raise HTTPException(status_code=500, detail="Error retrieving HR statistics")

# ==================== BULK ACTIONS ====================

@router.post("/applications/bulk-action")
async def bulk_action_applications(
    request: Request,
    db: Session = Depends(get_db),
    hr_user: User = Depends(get_hr_user)
):
    """Perform bulk actions on multiple applications"""
    try:
        data = await request.json()
        application_ids = data.get("application_ids", [])
        action = data.get("action")
        new_status = data.get("status")
        notes = data.get("notes", "")
        
        if not application_ids or not action:
            raise HTTPException(status_code=400, detail="Missing required fields")
        
        # Verify ownership of all applications
        applications = db.query(JobApplication).join(Job).filter(
            JobApplication.id.in_(application_ids),
            Job.posted_by == hr_user.id
        ).all()
        
        if len(applications) != len(application_ids):
            raise HTTPException(status_code=404, detail="Some applications not found or access denied")
        
        updated_count = 0
        
        if action == "update_status" and new_status:
            for application in applications:
                application.status = new_status
                application.reviewed_at = datetime.now()
                if notes:
                    application.notes = notes
                updated_count += 1
        
        elif action == "add_notes" and notes:
            for application in applications:
                application.notes = notes
                application.reviewed_at = datetime.now()
                updated_count += 1
        
        else:
            raise HTTPException(status_code=400, detail="Invalid action or missing parameters")
        
        db.commit()
        
        logger.info(f"HR user {hr_user.id} performed bulk action '{action}' on {updated_count} applications")
        
        return {
            "message": f"Bulk action completed successfully",
            "action": action,
            "updated_count": updated_count,
            "status": "success"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error performing bulk action: {e}")
        raise HTTPException(status_code=500, detail="Error performing bulk action")
