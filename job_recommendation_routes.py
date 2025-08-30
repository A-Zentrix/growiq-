"""
Job Recommendation API Routes
Provides endpoints for job recommendations, similar jobs, and trending jobs
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from database_enhanced import get_db
from auth_utils import get_current_user
from job_recommendations import recommendation_engine
from models import User
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/recommendations", tags=["Job Recommendations"])

@router.get("/jobs")
async def get_job_recommendations(
    limit: int = Query(10, ge=1, le=50, description="Number of recommendations to return"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get personalized job recommendations for the current user
    """
    try:
        logger.info(f"Generating job recommendations for user {current_user.id}")
        
        recommendations = recommendation_engine.get_job_recommendations(
            db=db,
            user_id=current_user.id,
            limit=limit
        )
        
        return {
            "success": True,
            "message": f"Generated {len(recommendations)} job recommendations",
            "recommendations": recommendations,
            "user_profile": {
                "title": current_user.title,
                "location": current_user.location,
                "experience_years": current_user.experience_years,
                "skills_count": len(current_user.skills.split(',')) if current_user.skills else 0
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting job recommendations: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to generate job recommendations"
        )

@router.get("/jobs/similar")
async def get_similar_jobs(
    job_title: str = Query(..., description="Job title to find similar jobs for"),
    limit: int = Query(5, ge=1, le=20, description="Number of similar jobs to return"),
    db: Session = Depends(get_db)
):
    """
    Get jobs similar to a given job title
    """
    try:
        logger.info(f"Finding similar jobs for title: {job_title}")
        
        similar_jobs = recommendation_engine.get_similar_jobs(
            db=db,
            job_title=job_title,
            limit=limit
        )
        
        return {
            "success": True,
            "message": f"Found {len(similar_jobs)} similar jobs",
            "search_title": job_title,
            "similar_jobs": similar_jobs
        }
        
    except Exception as e:
        logger.error(f"Error finding similar jobs: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to find similar jobs"
        )

@router.get("/jobs/trending")
async def get_trending_jobs(
    limit: int = Query(10, ge=1, le=50, description="Number of trending jobs to return"),
    db: Session = Depends(get_db)
):
    """
    Get trending jobs based on views and applications
    """
    try:
        logger.info("Getting trending jobs")
        
        trending_jobs = recommendation_engine.get_trending_jobs(
            db=db,
            limit=limit
        )
        
        return {
            "success": True,
            "message": f"Found {len(trending_jobs)} trending jobs",
            "trending_jobs": trending_jobs
        }
        
    except Exception as e:
        logger.error(f"Error getting trending jobs: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to get trending jobs"
        )

@router.get("/jobs/categories")
async def get_job_categories():
    """
    Get available job categories for recommendations
    """
    try:
        categories = recommendation_engine.job_categories
        
        return {
            "success": True,
            "message": "Job categories retrieved successfully",
            "categories": categories
        }
        
    except Exception as e:
        logger.error(f"Error getting job categories: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to get job categories"
        )

@router.get("/jobs/experience-levels")
async def get_experience_levels():
    """
    Get available experience levels for recommendations
    """
    try:
        experience_levels = recommendation_engine.experience_levels
        
        return {
            "success": True,
            "message": "Experience levels retrieved successfully",
            "experience_levels": experience_levels
        }
        
    except Exception as e:
        logger.error(f"Error getting experience levels: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to get experience levels"
        )

@router.get("/jobs/analyze-profile")
async def analyze_user_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Analyze user profile for job recommendations
    """
    try:
        logger.info(f"Analyzing profile for user {current_user.id}")
        
        # Get user profile information
        user_title = current_user.title or "Not specified"
        user_location = current_user.location or "Not specified"
        user_experience = current_user.experience_years or 0
        user_skills = current_user.skills or ""
        
        # Categorize job title
        job_categories = recommendation_engine.categorize_job_title(user_title)
        
        # Extract experience level
        experience_level = recommendation_engine.extract_experience_level(user_title)
        
        # Parse skills
        if user_skills.startswith('['):
            try:
                skills_list = json.loads(user_skills)
                skills_count = len(skills_list)
            except:
                skills_list = []
                skills_count = 0
        else:
            skills_list = [skill.strip() for skill in user_skills.split(',') if skill.strip()]
            skills_count = len(skills_list)
        
        # Get sample recommendations for analysis
        sample_recommendations = recommendation_engine.get_job_recommendations(
            db=db,
            user_id=current_user.id,
            limit=3
        )
        
        profile_analysis = {
            "job_title": user_title,
            "job_categories": job_categories,
            "experience_level": experience_level,
            "location": user_location,
            "experience_years": user_experience,
            "skills_count": skills_count,
            "skills_list": skills_list,
            "profile_completeness": self._calculate_profile_completeness(current_user),
            "recommendation_potential": self._assess_recommendation_potential(current_user),
            "sample_recommendations": sample_recommendations
        }
        
        return {
            "success": True,
            "message": "Profile analysis completed",
            "profile_analysis": profile_analysis
        }
        
    except Exception as e:
        logger.error(f"Error analyzing user profile: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to analyze user profile"
        )

def _calculate_profile_completeness(user: User) -> dict:
    """
    Calculate profile completeness score
    """
    fields = {
        'title': user.title,
        'location': user.location,
        'company': user.company,
        'bio': user.bio,
        'skills': user.skills,
        'experience_years': user.experience_years,
        'industry': user.industry
    }
    
    completed_fields = sum(1 for value in fields.values() if value)
    total_fields = len(fields)
    completeness_percentage = (completed_fields / total_fields) * 100
    
    return {
        "completed_fields": completed_fields,
        "total_fields": total_fields,
        "completeness_percentage": round(completeness_percentage, 1),
        "missing_fields": [field for field, value in fields.items() if not value]
    }

def _assess_recommendation_potential(user: User) -> dict:
    """
    Assess the potential for generating good job recommendations
    """
    score = 0
    feedback = []
    
    # Title analysis
    if user.title:
        score += 25
        feedback.append("Job title specified - good for title matching")
    else:
        feedback.append("Job title missing - limits title-based recommendations")
    
    # Skills analysis
    if user.skills:
        score += 25
        feedback.append("Skills specified - enables skills-based matching")
    else:
        feedback.append("Skills missing - limits skills-based recommendations")
    
    # Location analysis
    if user.location:
        score += 20
        feedback.append("Location specified - enables location-based matching")
    else:
        feedback.append("Location missing - limits location-based recommendations")
    
    # Experience analysis
    if user.experience_years is not None:
        score += 20
        feedback.append("Experience specified - enables experience-based matching")
    else:
        feedback.append("Experience missing - limits experience-based recommendations")
    
    # Industry analysis
    if user.industry:
        score += 10
        feedback.append("Industry specified - enables industry-based matching")
    else:
        feedback.append("Industry missing - limits industry-based recommendations")
    
    return {
        "score": score,
        "max_score": 100,
        "feedback": feedback,
        "recommendation": self._get_recommendation_advice(score)
    }

def _get_recommendation_advice(score: int) -> str:
    """
    Get advice based on recommendation potential score
    """
    if score >= 80:
        return "Excellent profile! You should receive highly relevant job recommendations."
    elif score >= 60:
        return "Good profile! You'll receive relevant recommendations, but consider adding more details."
    elif score >= 40:
        return "Fair profile. Adding more details will significantly improve your job recommendations."
    else:
        return "Basic profile. Consider adding job title, skills, and location for better recommendations."

# Add the missing import
import json
