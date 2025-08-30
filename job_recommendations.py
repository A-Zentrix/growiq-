"""
Job Recommendation System
Analyzes user job titles and suggests relevant jobs based on similarity, skills, and experience
"""

import re
import json
from typing import List, Dict, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, func
from models import User, Job, JobApplication
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from collections import Counter
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class JobRecommendationEngine:
    """
    Intelligent job recommendation engine that analyzes user profiles
    and suggests relevant jobs based on multiple factors
    """
    
    def __init__(self):
        # Common job title keywords and their categories
        self.job_categories = {
            'software_engineering': [
                'software engineer', 'developer', 'programmer', 'coder', 'full stack',
                'frontend', 'backend', 'devops', 'sre', 'data engineer', 'ml engineer',
                'ai engineer', 'systems engineer', 'qa engineer', 'test engineer'
            ],
            'data_science': [
                'data scientist', 'data analyst', 'business analyst', 'bi analyst',
                'machine learning', 'ml', 'ai', 'artificial intelligence', 'statistician',
                'quantitative analyst', 'research scientist'
            ],
            'design': [
                'designer', 'ui designer', 'ux designer', 'graphic designer',
                'product designer', 'visual designer', 'interaction designer',
                'creative director', 'art director'
            ],
            'product_management': [
                'product manager', 'product owner', 'program manager', 'project manager',
                'scrum master', 'agile coach', 'business analyst', 'strategy'
            ],
            'marketing': [
                'marketing', 'digital marketing', 'social media', 'content marketing',
                'seo', 'sem', 'ppc', 'brand manager', 'growth hacker', 'analyst'
            ],
            'sales': [
                'sales', 'account executive', 'business development', 'sales manager',
                'sales representative', 'account manager', 'sales director'
            ],
            'finance': [
                'financial analyst', 'accountant', 'controller', 'cfo', 'finance manager',
                'investment analyst', 'portfolio manager', 'risk analyst'
            ],
            'hr': [
                'hr', 'human resources', 'recruiter', 'talent acquisition', 'hr manager',
                'people operations', 'hr business partner', 'compensation analyst'
            ],
            'operations': [
                'operations', 'operations manager', 'supply chain', 'logistics',
                'project manager', 'program manager', 'business analyst'
            ]
        }
        
        # Experience level mapping
        self.experience_levels = {
            'entry': ['junior', 'entry', 'associate', 'assistant', 'trainee', 'intern'],
            'mid': ['mid', 'intermediate', 'experienced', 'senior'],
            'senior': ['senior', 'lead', 'principal', 'staff', 'architect'],
            'executive': ['manager', 'director', 'vp', 'head', 'chief', 'executive']
        }
        
        # Skills relevance scoring
        self.skills_weights = {
            'technical': 0.4,
            'soft_skills': 0.3,
            'domain': 0.2,
            'tools': 0.1
        }
    
    def categorize_job_title(self, job_title: str) -> List[str]:
        """
        Categorize a job title into relevant categories
        """
        if not job_title:
            return []
        
        job_title_lower = job_title.lower()
        categories = []
        
        for category, keywords in self.job_categories.items():
            for keyword in keywords:
                if keyword in job_title_lower:
                    categories.append(category)
                    break
        
        return categories
    
    def extract_experience_level(self, job_title: str) -> str:
        """
        Extract experience level from job title
        """
        if not job_title:
            return 'mid'
        
        job_title_lower = job_title.lower()
        
        for level, keywords in self.experience_levels.items():
            for keyword in keywords:
                if keyword in job_title_lower:
                    return level
        
        return 'mid'  # Default to mid-level
    
    def calculate_title_similarity(self, user_title: str, job_title: str) -> float:
        """
        Calculate similarity between user job title and job posting title
        """
        if not user_title or not job_title:
            return 0.0
        
        # Create TF-IDF vectors for comparison
        try:
            vectorizer = TfidfVectorizer(
                stop_words='english',
                ngram_range=(1, 2),
                max_features=100
            )
            
            # Combine titles for vectorization
            titles = [user_title.lower(), job_title.lower()]
            tfidf_matrix = vectorizer.fit_transform(titles)
            
            # Calculate cosine similarity
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            
            return float(similarity)
        except Exception as e:
            logger.error(f"Error calculating title similarity: {e}")
            return 0.0
    
    def calculate_skills_match(self, user_skills: str, job_requirements: str) -> float:
        """
        Calculate skills match between user skills and job requirements
        """
        if not user_skills or not job_requirements:
            return 0.0
        
        try:
            # Parse user skills (assuming comma-separated or JSON)
            if user_skills.startswith('['):
                user_skills_list = json.loads(user_skills)
            else:
                user_skills_list = [skill.strip().lower() for skill in user_skills.split(',')]
            
            # Extract keywords from job requirements
            requirements_lower = job_requirements.lower()
            
            # Count matching skills
            matches = 0
            for skill in user_skills_list:
                if skill in requirements_lower:
                    matches += 1
            
            # Calculate match percentage
            if len(user_skills_list) > 0:
                return matches / len(user_skills_list)
            
            return 0.0
        except Exception as e:
            logger.error(f"Error calculating skills match: {e}")
            return 0.0
    
    def calculate_location_match(self, user_location: str, job_location: str) -> float:
        """
        Calculate location compatibility
        """
        if not user_location or not job_location:
            return 0.5  # Neutral score if location info is missing
        
        user_loc_lower = user_location.lower()
        job_loc_lower = job_location.lower()
        
        # Exact match
        if user_loc_lower == job_loc_lower:
            return 1.0
        
        # Partial match (e.g., "San Francisco" vs "San Francisco, CA")
        if user_loc_lower in job_loc_lower or job_loc_lower in user_loc_lower:
            return 0.8
        
        # Remote work compatibility
        if 'remote' in job_loc_lower or 'remote' in user_loc_lower:
            return 0.7
        
        # Same country/region (basic check)
        if any(word in user_loc_lower for word in ['usa', 'united states', 'us']) and \
           any(word in job_loc_lower for word in ['usa', 'united states', 'us']):
            return 0.6
        
        return 0.3  # Low score for different locations
    
    def calculate_experience_match(self, user_experience: int, job_title: str) -> float:
        """
        Calculate experience level compatibility
        """
        if user_experience is None:
            return 0.5
        
        job_level = self.extract_experience_level(job_title)
        
        # Experience level compatibility matrix
        compatibility = {
            'entry': {'entry': 1.0, 'mid': 0.7, 'senior': 0.3, 'executive': 0.1},
            'mid': {'entry': 0.8, 'mid': 1.0, 'senior': 0.8, 'executive': 0.4},
            'senior': {'entry': 0.6, 'mid': 0.9, 'senior': 1.0, 'executive': 0.7},
            'executive': {'entry': 0.3, 'mid': 0.6, 'senior': 0.8, 'executive': 1.0}
        }
        
        # Map years of experience to level
        if user_experience < 2:
            user_level = 'entry'
        elif user_experience < 5:
            user_level = 'mid'
        elif user_experience < 10:
            user_level = 'senior'
        else:
            user_level = 'executive'
        
        return compatibility.get(user_level, {}).get(job_level, 0.5)
    
    def calculate_overall_score(self, user: User, job: Job) -> float:
        """
        Calculate overall recommendation score for a job
        """
        # Get user information
        user_title = user.title or ''
        user_skills = user.skills or ''
        user_location = user.location or ''
        user_experience = user.experience_years or 0
        
        # Calculate individual scores
        title_similarity = self.calculate_title_similarity(user_title, job.title)
        skills_match = self.calculate_skills_match(user_skills, job.requirements or '')
        location_match = self.calculate_location_match(user_location, job.location or '')
        experience_match = self.calculate_experience_match(user_experience, job.title)
        
        # Weighted combination
        weights = {
            'title': 0.35,
            'skills': 0.25,
            'location': 0.20,
            'experience': 0.20
        }
        
        overall_score = (
            title_similarity * weights['title'] +
            skills_match * weights['skills'] +
            location_match * weights['location'] +
            experience_match * weights['experience']
        )
        
        return round(overall_score, 3)
    
    def get_job_recommendations(self, db: Session, user_id: int, limit: int = 10) -> List[Dict]:
        """
        Get personalized job recommendations for a user
        """
        try:
            # Get user information
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                logger.error(f"User {user_id} not found")
                return []
            
            # Get all active jobs
            active_jobs = db.query(Job).filter(
                and_(
                    Job.is_active == True,
                    Job.posted_by != user_id  # Exclude user's own jobs
                )
            ).all()
            
            if not active_jobs:
                logger.info("No active jobs found for recommendations")
                return []
            
            # Calculate scores for all jobs
            job_scores = []
            for job in active_jobs:
                score = self.calculate_overall_score(user, job)
                job_scores.append({
                    'job': job,
                    'score': score,
                    'title_similarity': self.calculate_title_similarity(user.title or '', job.title),
                    'skills_match': self.calculate_skills_match(user.skills or '', job.requirements or ''),
                    'location_match': self.calculate_location_match(user.location or '', job.location or ''),
                    'experience_match': self.calculate_experience_match(user.experience_years or 0, job.title)
                })
            
            # Sort by score (highest first)
            job_scores.sort(key=lambda x: x['score'], reverse=True)
            
            # Take top recommendations
            top_recommendations = job_scores[:limit]
            
            # Format recommendations
            recommendations = []
            for item in top_recommendations:
                job = item['job']
                recommendation = {
                    'id': job.id,
                    'title': job.title,
                    'company': job.company,
                    'location': job.location,
                    'job_type': job.job_type,
                    'salary_range': job.salary_range,
                    'description': job.description[:200] + '...' if job.description and len(job.description) > 200 else job.description,
                    'requirements': job.requirements[:200] + '...' if job.requirements and len(job.requirements) > 200 else job.requirements,
                    'posted_at': job.posted_at.isoformat() if job.posted_at else None,
                    'views_count': job.views_count,
                    'applications_count': job.applications_count,
                    'recommendation_score': item['score'],
                    'score_breakdown': {
                        'title_similarity': item['title_similarity'],
                        'skills_match': item['skills_match'],
                        'location_match': item['location_match'],
                        'experience_match': item['experience_match']
                    },
                    'why_recommended': self._generate_recommendation_reason(item)
                }
                recommendations.append(recommendation)
            
            logger.info(f"Generated {len(recommendations)} job recommendations for user {user_id}")
            return recommendations
            
        except Exception as e:
            logger.error(f"Error generating job recommendations: {e}")
            return []
    
    def _generate_recommendation_reason(self, score_item: Dict) -> str:
        """
        Generate human-readable reason for recommendation
        """
        reasons = []
        
        if score_item['title_similarity'] > 0.7:
            reasons.append("Your job title closely matches this position")
        elif score_item['title_similarity'] > 0.4:
            reasons.append("Your job title is somewhat related to this position")
        
        if score_item['skills_match'] > 0.6:
            reasons.append("Your skills align well with the job requirements")
        elif score_item['skills_match'] > 0.3:
            reasons.append("Some of your skills match the job requirements")
        
        if score_item['location_match'] > 0.8:
            reasons.append("This job is in your preferred location")
        elif score_item['location_match'] > 0.6:
            reasons.append("This job location is compatible with yours")
        
        if score_item['experience_match'] > 0.8:
            reasons.append("Your experience level is perfect for this role")
        elif score_item['experience_match'] > 0.6:
            reasons.append("Your experience level is suitable for this role")
        
        if not reasons:
            reasons.append("This job matches your profile based on multiple factors")
        
        return ". ".join(reasons) + "."
    
    def get_similar_jobs(self, db: Session, job_title: str, limit: int = 5) -> List[Dict]:
        """
        Get jobs similar to a given job title
        """
        try:
            # Get all active jobs
            active_jobs = db.query(Job).filter(Job.is_active == True).all()
            
            if not active_jobs:
                return []
            
            # Calculate similarity scores
            job_scores = []
            for job in active_jobs:
                similarity = self.calculate_title_similarity(job_title, job.title)
                if similarity > 0.3:  # Only include somewhat similar jobs
                    job_scores.append({
                        'job': job,
                        'similarity': similarity
                    })
            
            # Sort by similarity
            job_scores.sort(key=lambda x: x['similarity'], reverse=True)
            
            # Return top similar jobs
            similar_jobs = []
            for item in job_scores[:limit]:
                job = item['job']
                similar_jobs.append({
                    'id': job.id,
                    'title': job.title,
                    'company': job.company,
                    'location': job.location,
                    'similarity_score': round(item['similarity'], 3)
                })
            
            return similar_jobs
            
        except Exception as e:
            logger.error(f"Error finding similar jobs: {e}")
            return []
    
    def get_trending_jobs(self, db: Session, limit: int = 10) -> List[Dict]:
        """
        Get trending jobs based on views and applications
        """
        try:
            trending_jobs = db.query(Job).filter(
                and_(
                    Job.is_active == True,
                    or_(Job.views_count > 0, Job.applications_count > 0)
                )
            ).order_by(
                desc(Job.views_count + Job.applications_count)
            ).limit(limit).all()
            
            trending_data = []
            for job in trending_jobs:
                trending_data.append({
                    'id': job.id,
                    'title': job.title,
                    'company': job.company,
                    'location': job.location,
                    'views_count': job.views_count,
                    'applications_count': job.applications_count,
                    'trending_score': job.views_count + job.applications_count
                })
            
            return trending_data
            
        except Exception as e:
            logger.error(f"Error getting trending jobs: {e}")
            return []

# Global instance
recommendation_engine = JobRecommendationEngine()
