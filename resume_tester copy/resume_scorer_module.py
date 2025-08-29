import json
import os
import pathlib
from datetime import datetime
from typing import Dict, List, Optional, Union
import logging
from dataclasses import dataclass, asdict
from google import genai
from google.genai import types
import sqlalchemy
from sqlalchemy import create_engine, text, MetaData, Table, Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import urllib.parse

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class ResumeScore:
    """Data class for resume scoring results"""
    content_quality_score: int
    content_quality_explanation: str
    skills_match_score: int
    skills_match_explanation: str
    experience_achievements_score: int
    experience_achievements_explanation: str
    format_structure_score: int
    format_structure_explanation: str
    education_certifications_score: int
    education_certifications_explanation: str
    total_score: int
    filename: str
    filepath: str
    timestamp: str
    user_id: Optional[str] = None
    job_title: Optional[str] = None
    company: Optional[str] = None

class DatabaseManager:
    """Manages database operations for resume scoring results with SQL database support"""
    
    def __init__(self, connection_string: str, db_type: str = "auto"):
        """
        Initialize database manager
        
        Args:
            connection_string: Database connection string
            db_type: Database type ('sqlserver', 'mysql', 'postgresql', 'auto')
        """
        self.connection_string = connection_string
        self.db_type = self._detect_db_type(connection_string) if db_type == "auto" else db_type
        self.engine = None
        self.SessionLocal = None
        self.Base = declarative_base()
        self.init_database()
    
    def _detect_db_type(self, connection_string: str) -> str:
        """Detect database type from connection string"""
        if "sqlserver" in connection_string.lower() or "mssql" in connection_string.lower():
            return "sqlserver"
        elif "mysql" in connection_string.lower():
            return "mysql"
        elif "postgresql" in connection_string.lower() or "postgres" in connection_string.lower():
            return "postgresql"
        else:
            return "sqlserver"  # Default to SQL Server
    
    def _get_sqlalchemy_url(self) -> str:
        """Convert connection string to SQLAlchemy URL format"""
        if self.db_type == "sqlserver":
            # Handle SQL Server connection string
            if "Driver=" in self.connection_string:
                # ODBC connection string
                return f"mssql+pyodbc:///?odbc_connect={urllib.parse.quote_plus(self.connection_string)}"
            else:
                # Simple connection string
                return f"mssql+pyodbc://{self.connection_string}"
        elif self.db_type == "mysql":
            return f"mysql+pymysql://{self.connection_string}"
        elif self.db_type == "postgresql":
            return f"postgresql+psycopg2://{self.connection_string}"
        else:
            raise ValueError(f"Unsupported database type: {self.db_type}")
    
    def init_database(self):
        """Initialize the database with required tables"""
        try:
            # Create SQLAlchemy engine
            sqlalchemy_url = self._get_sqlalchemy_url()
            self.engine = create_engine(sqlalchemy_url, echo=False)
            
            # Create session factory
            self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
            
            # Define table models
            self._define_tables()
            
            # Create tables
            self.Base.metadata.create_all(bind=self.engine)
            
            logger.info(f"Database initialized successfully for {self.db_type}")
            
        except Exception as e:
            logger.error(f"Error initializing database: {e}")
            raise
    
    def _define_tables(self):
        """Define database table models"""
        
        class ResumeScores(self.Base):
            __tablename__ = "resume_scores"
            
            id = Column(Integer, primary_key=True, autoincrement=True)
            user_id = Column(String(255), nullable=True, index=True)
            filename = Column(String(500), nullable=False)
            filepath = Column(String(1000), nullable=False)
            job_title = Column(String(500), nullable=True)
            company = Column(String(500), nullable=True)
            content_quality_score = Column(Integer, nullable=False)
            content_quality_explanation = Column(Text, nullable=False)
            skills_match_score = Column(Integer, nullable=False)
            skills_match_explanation = Column(Text, nullable=False)
            experience_achievements_score = Column(Integer, nullable=False)
            experience_achievements_explanation = Column(Text, nullable=False)
            format_structure_score = Column(Integer, nullable=False)
            format_structure_explanation = Column(Text, nullable=False)
            education_certifications_score = Column(Integer, nullable=False)
            education_certifications_explanation = Column(Text, nullable=False)
            total_score = Column(Integer, nullable=False)
            timestamp = Column(String(50), nullable=False)
            created_at = Column(DateTime, default=datetime.utcnow)
        
        class Users(self.Base):
            __tablename__ = "users"
            
            id = Column(Integer, primary_key=True, autoincrement=True)
            user_id = Column(String(255), unique=True, nullable=False, index=True)
            email = Column(String(255), nullable=True)
            name = Column(String(255), nullable=True)
            created_at = Column(DateTime, default=datetime.utcnow)
        
        class JobPostings(self.Base):
            __tablename__ = "job_postings"
            
            id = Column(Integer, primary_key=True, autoincrement=True)
            job_title = Column(String(500), nullable=False)
            company = Column(String(500), nullable=False)
            description = Column(Text, nullable=True)
            requirements = Column(Text, nullable=True)
            created_at = Column(DateTime, default=datetime.utcnow)
        
        # Store table classes for later use
        self.ResumeScores = ResumeScores
        self.Users = Users
        self.JobPostings = JobPostings
    
    def save_resume_score(self, score_data: ResumeScore) -> int:
        """Save resume score to database and return the ID"""
        try:
            with self.SessionLocal() as session:
                # Create new resume score record
                new_score = self.ResumeScores(
                    user_id=score_data.user_id,
                    filename=score_data.filename,
                    filepath=score_data.filepath,
                    job_title=score_data.job_title,
                    company=score_data.company,
                    content_quality_score=score_data.content_quality_score,
                    content_quality_explanation=score_data.content_quality_explanation,
                    skills_match_score=score_data.skills_match_score,
                    skills_match_explanation=score_data.skills_match_explanation,
                    experience_achievements_score=score_data.experience_achievements_score,
                    experience_achievements_explanation=score_data.experience_achievements_explanation,
                    format_structure_score=score_data.format_structure_score,
                    format_structure_explanation=score_data.format_structure_explanation,
                    education_certifications_score=score_data.education_certifications_score,
                    education_certifications_explanation=score_data.education_certifications_explanation,
                    total_score=score_data.total_score,
                    timestamp=score_data.timestamp
                )
                
                session.add(new_score)
                session.commit()
                session.refresh(new_score)
                
                score_id = new_score.id
                logger.info(f"Resume score saved with ID: {score_id}")
                return score_id
                
        except Exception as e:
            logger.error(f"Error saving resume score: {e}")
            raise
    
    def get_resume_score(self, score_id: int) -> Optional[Dict]:
        """Retrieve a specific resume score by ID"""
        try:
            with self.SessionLocal() as session:
                score = session.query(self.ResumeScores).filter(self.ResumeScores.id == score_id).first()
                
                if score:
                    return {
                        'id': score.id,
                        'user_id': score.user_id,
                        'filename': score.filename,
                        'filepath': score.filepath,
                        'job_title': score.job_title,
                        'company': score.company,
                        'content_quality_score': score.content_quality_score,
                        'content_quality_explanation': score.content_quality_explanation,
                        'skills_match_score': score.skills_match_score,
                        'skills_match_explanation': score.skills_match_explanation,
                        'experience_achievements_score': score.experience_achievements_score,
                        'experience_achievements_explanation': score.experience_achievements_explanation,
                        'format_structure_score': score.format_structure_score,
                        'format_structure_explanation': score.format_structure_explanation,
                        'education_certifications_score': score.education_certifications_score,
                        'education_certifications_explanation': score.education_certifications_explanation,
                        'total_score': score.total_score,
                        'timestamp': score.timestamp,
                        'created_at': score.created_at.isoformat() if score.created_at else None
                    }
                return None
                
        except Exception as e:
            logger.error(f"Error retrieving resume score: {e}")
            raise
    
    def get_user_scores(self, user_id: str) -> List[Dict]:
        """Retrieve all resume scores for a specific user"""
        try:
            with self.SessionLocal() as session:
                scores = session.query(self.ResumeScores).filter(
                    self.ResumeScores.user_id == user_id
                ).order_by(self.ResumeScores.created_at.desc()).all()
                
                return [{
                    'id': score.id,
                    'user_id': score.user_id,
                    'filename': score.filename,
                    'filepath': score.filepath,
                    'job_title': score.job_title,
                    'company': score.company,
                    'content_quality_score': score.content_quality_score,
                    'content_quality_explanation': score.content_quality_explanation,
                    'skills_match_score': score.skills_match_score,
                    'skills_match_explanation': score.skills_match_explanation,
                    'experience_achievements_score': score.experience_achievements_score,
                    'experience_achievements_explanation': score.experience_achievements_explanation,
                    'format_structure_score': score.format_structure_score,
                    'format_structure_explanation': score.format_structure_explanation,
                    'education_certifications_score': score.education_certifications_score,
                    'education_certifications_explanation': score.education_certifications_explanation,
                    'total_score': score.total_score,
                    'timestamp': score.timestamp,
                    'created_at': score.created_at.isoformat() if score.created_at else None
                } for score in scores]
                
        except Exception as e:
            logger.error(f"Error retrieving user scores: {e}")
            raise
    
    def get_all_scores(self, limit: int = 100) -> List[Dict]:
        """Retrieve all resume scores with optional limit"""
        try:
            with self.SessionLocal() as session:
                scores = session.query(self.ResumeScores).order_by(
                    self.ResumeScores.created_at.desc()
                ).limit(limit).all()
                
                return [{
                    'id': score.id,
                    'user_id': score.user_id,
                    'filename': score.filename,
                    'filepath': score.filepath,
                    'job_title': score.job_title,
                    'company': score.company,
                    'content_quality_score': score.content_quality_score,
                    'content_quality_explanation': score.content_quality_explanation,
                    'skills_match_score': score.skills_match_score,
                    'skills_match_explanation': score.skills_match_explanation,
                    'experience_achievements_score': score.experience_achievements_score,
                    'experience_achievements_explanation': score.experience_achievements_explanation,
                    'format_structure_score': score.format_structure_score,
                    'format_structure_explanation': score.format_structure_explanation,
                    'education_certifications_score': score.education_certifications_score,
                    'education_certifications_explanation': score.education_certifications_explanation,
                    'total_score': score.total_score,
                    'timestamp': score.timestamp,
                    'created_at': score.created_at.isoformat() if score.created_at else None
                } for score in scores]
                
        except Exception as e:
            logger.error(f"Error retrieving all scores: {e}")
            raise
    
    def delete_resume_score(self, score_id: int) -> bool:
        """Delete a specific resume score by ID"""
        try:
            with self.SessionLocal() as session:
                score = session.query(self.ResumeScores).filter(self.ResumeScores.id == score_id).first()
                
                if score:
                    session.delete(score)
                    session.commit()
                    return True
                return False
                
        except Exception as e:
            logger.error(f"Error deleting resume score: {e}")
            raise
    
    def get_statistics(self) -> Dict:
        """Get overall statistics from the database"""
        try:
            with self.SessionLocal() as session:
                # Total scores
                total_scores = session.query(self.ResumeScores).count()
                
                # Average total score
                avg_result = session.query(sqlalchemy.func.avg(self.ResumeScores.total_score)).scalar()
                avg_score = float(avg_result) if avg_result else 0
                
                # Best score
                best_result = session.query(sqlalchemy.func.max(self.ResumeScores.total_score)).scalar()
                best_score = int(best_result) if best_result else 0
                
                # Worst score
                worst_result = session.query(sqlalchemy.func.min(self.ResumeScores.total_score)).scalar()
                worst_score = int(worst_result) if worst_result else 0
                
                return {
                    'total_scores': total_scores,
                    'average_score': round(avg_score, 2),
                    'best_score': best_score,
                    'worst_score': worst_score
                }
                
        except Exception as e:
            logger.error(f"Error getting statistics: {e}")
            raise
    
    def test_connection(self) -> bool:
        """Test database connection"""
        try:
            with self.SessionLocal() as session:
                session.execute(text("SELECT 1"))
                logger.info("Database connection test successful")
                return True
        except Exception as e:
            logger.error(f"Database connection test failed: {e}")
            return False

class ATSResumeScorer:
    """Enhanced ATS Resume Scorer with SQL database integration"""
    
    def __init__(self, api_key: str, connection_string: str, db_type: str = "auto"):
        """
        Initialize the ATS Resume Scorer
        
        Args:
            api_key: Google Gemini API key
            connection_string: Database connection string
            db_type: Database type ('sqlserver', 'mysql', 'postgresql', 'auto')
        """
        self.client = genai.Client(api_key=api_key)
        self.db_manager = DatabaseManager(connection_string, db_type)
        
        # Test database connection
        if not self.db_manager.test_connection():
            raise ConnectionError("Failed to connect to database")
        
    def score_resume(self, pdf_path: str, user_id: Optional[str] = None, 
                    job_title: Optional[str] = None, company: Optional[str] = None) -> Union[Dict, str]:
        """
        Score a resume using ATS criteria and save to database
        
        Args:
            pdf_path: Path to the PDF resume
            user_id: Optional user identifier
            job_title: Optional job title being applied for
            company: Optional company name
            
        Returns:
            Dictionary with scoring results or error message
        """
        filepath = pathlib.Path(pdf_path)
        
        # Check if file exists
        if not filepath.exists():
            return f"Error: File not found at {pdf_path}"
        
        # Structured ATS scoring prompt
        ats_prompt = """
        Analyze this resume as an ATS (Applicant Tracking System) and provide a scoring report.
        
        Evaluate the resume based on these criteria:
        
        1. **Content Quality (25 points)**
           - Professional writing style
           - Information relevance
           - Section completeness
        
        2. **Skills Match (25 points)**
           - Technical skills alignment
           - Soft skills demonstration
           - Industry keywords presence
        
        3. **Experience & Achievements (25 points)**
           - Quantified accomplishments
           - Relevant work history
           - Career growth pattern
        
        4. **Format & Structure (15 points)**
           - Clean, scannable layout
           - Logical information flow
           - Professional appearance
        
        5. **Education & Certifications (10 points)**
           - Educational qualifications
           - Professional certifications
           - Continuous learning evidence
        
        Return ONLY a Python dictionary in this exact format:
        {
            "content_quality": {"score": X, "explanation": "detailed explanation"},
            "skills_match": {"score": X, "explanation": "detailed explanation"},
            "experience_achievements": {"score": X, "explanation": "detailed explanation"},
            "format_structure": {"score": X, "explanation": "detailed explanation"},
            "education_certifications": {"score": X, "explanation": "detailed explanation"},
            "total_score": X
        }
        
        Where X is the numerical score for each category. Do not include any other text, only the dictionary.
        """
        
        try:
            response = self.client.models.generate_content(
                model="gemini-2.5-flash",
                contents=[
                    types.Part.from_bytes(
                        data=filepath.read_bytes(),
                        mime_type='application/pdf',
                    ),
                    ats_prompt
                ]
            )
            
            result = self._parse_dictionary_response(response.text, pdf_path)
            
            # If parsing successful, save to database
            if isinstance(result, dict) and 'error' not in result:
                self._save_to_database(result, user_id, job_title, company)
            
            return result
            
        except Exception as e:
            error_msg = f"Error analyzing resume: {str(e)}"
            logger.error(error_msg)
            return error_msg
    
    def _parse_dictionary_response(self, response_text: str, pdf_path: str) -> Dict:
        """Parse the AI response and return a Python dictionary"""
        try:
            # Clean the response text to extract just the dictionary
            cleaned_text = response_text.strip()
            
            # Remove any markdown formatting if present
            if cleaned_text.startswith('```python'):
                cleaned_text = cleaned_text.replace('```python', '').replace('```', '').strip()
            elif cleaned_text.startswith('```'):
                cleaned_text = cleaned_text.replace('```', '').strip()
            
            # Parse the dictionary
            import ast
            result_dict = ast.literal_eval(cleaned_text)
            
            # Add metadata
            result_dict['metadata'] = {
                'filename': pathlib.Path(pdf_path).stem,
                'filepath': pdf_path,
                'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            }
            
            return result_dict
            
        except Exception as e:
            # If parsing fails, return error with original response
            return {
                'error': f"Failed to parse response: {str(e)}",
                'raw_response': response_text,
                'metadata': {
                    'filename': pathlib.Path(pdf_path).stem,
                    'filepath': pdf_path,
                    'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                }
            }
    
    def _save_to_database(self, result: Dict, user_id: Optional[str], 
                         job_title: Optional[str], company: Optional[str]):
        """Save scoring results to database"""
        try:
            # Create ResumeScore object
            score_data = ResumeScore(
                content_quality_score=result['content_quality']['score'],
                content_quality_explanation=result['content_quality']['explanation'],
                skills_match_score=result['skills_match']['score'],
                skills_match_explanation=result['skills_match']['explanation'],
                experience_achievements_score=result['experience_achievements']['score'],
                experience_achievements_explanation=result['experience_achievements']['explanation'],
                format_structure_score=result['format_structure']['score'],
                format_structure_explanation=result['format_structure']['explanation'],
                education_certifications_score=result['education_certifications']['score'],
                education_certifications_explanation=result['education_certifications']['explanation'],
                total_score=result['total_score'],
                filename=result['metadata']['filename'],
                filepath=result['metadata']['filepath'],
                timestamp=result['metadata']['timestamp'],
                user_id=user_id,
                job_title=job_title,
                company=company
            )
            
            # Save to database
            score_id = self.db_manager.save_resume_score(score_data)
            result['database_id'] = score_id
            logger.info(f"Results saved to database with ID: {score_id}")
            
        except Exception as e:
            logger.error(f"Error saving to database: {e}")
            result['database_error'] = str(e)
    
    def get_score_history(self, user_id: Optional[str] = None, limit: int = 50) -> List[Dict]:
        """Get scoring history from database"""
        try:
            if user_id:
                return self.db_manager.get_user_scores(user_id)
            else:
                return self.db_manager.get_all_scores(limit)
        except Exception as e:
            logger.error(f"Error retrieving score history: {e}")
            return []
    
    def get_score_by_id(self, score_id: int) -> Optional[Dict]:
        """Get a specific score by database ID"""
        try:
            return self.db_manager.get_resume_score(score_id)
        except Exception as e:
            logger.error(f"Error retrieving score by ID: {e}")
            return None
    
    def delete_score(self, score_id: int) -> bool:
        """Delete a score from database"""
        try:
            return self.db_manager.delete_resume_score(score_id)
        except Exception as e:
            logger.error(f"Error deleting score: {e}")
            return False
    
    def get_statistics(self) -> Dict:
        """Get overall scoring statistics"""
        try:
            return self.db_manager.get_statistics()
        except Exception as e:
            logger.error(f"Error getting statistics: {e}")
            return {}
    
    def export_scores_to_json(self, output_path: str, user_id: Optional[str] = None) -> str:
        """Export scores to JSON file"""
        try:
            scores = self.get_score_history(user_id)
            
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump(scores, f, indent=2, default=str)
            
            return f"Scores exported to: {output_path}"
            
        except Exception as e:
            error_msg = f"Error exporting scores: {str(e)}"
            logger.error(error_msg)
            return error_msg
    
    def export_scores_to_csv(self, output_path: str, user_id: Optional[str] = None) -> str:
        """Export scores to CSV file"""
        try:
            import csv
            scores = self.get_score_history(user_id)
            
            if not scores:
                return "No scores to export"
            
            with open(output_path, 'w', newline='', encoding='utf-8') as f:
                writer = csv.DictWriter(f, fieldnames=scores[0].keys())
                writer.writeheader()
                writer.writerows(scores)
            
            return f"Scores exported to: {output_path}"
            
        except Exception as e:
            error_msg = f"Error exporting scores: {str(e)}"
            logger.error(error_msg)
            return error_msg

# Example usage and utility functions
def create_sample_usage():
    """Create a sample usage example"""
    return """
# Example usage of the Resume Scorer Module with SQL Database

# 1. Initialize the scorer with SQL Server
scorer = ATSResumeScorer(
    api_key="your_api_key_here",
    connection_string="Driver={ODBC Driver 17 for SQL Server};Server=localhost;Database=resume_scores;Trusted_Connection=yes;",
    db_type="sqlserver"
)

# 2. Initialize with MySQL
scorer = ATSResumeScorer(
    api_key="your_api_key_here",
    connection_string="username:password@localhost:3306/resume_scores",
    db_type="mysql"
)

# 3. Initialize with PostgreSQL
scorer = ATSResumeScorer(
    api_key="your_api_key_here",
    connection_string="username:password@localhost:5432/resume_scores",
    db_type="postgresql"
)

# 4. Score a resume
result = scorer.score_resume(
    pdf_path="path/to/resume.pdf",
    user_id="user123",
    job_title="Software Engineer",
    company="Tech Corp"
)

# 5. Get scoring history
history = scorer.get_score_history(user_id="user123")

# 6. Get statistics
stats = scorer.get_statistics()

# 7. Export data
scorer.export_scores_to_json("scores.json", user_id="user123")
scorer.export_scores_to_csv("scores.csv", user_id="user123")

# 8. Database operations
score = scorer.get_score_by_id(1)
scorer.delete_score(1)
"""

if __name__ == "__main__":
    # Example usage
    print("Resume Scorer Module with SQL Database Support")
    print("=" * 60)
    print(create_sample_usage())
