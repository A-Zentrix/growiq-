# Resume Scorer Module

A comprehensive Python module that combines ATS (Applicant Tracking System) resume scoring with SQL database integration. This module can be easily integrated into other applications without frontend dependencies.

## 🚀 Features

- **ATS Resume Scoring**: Uses Google Gemini AI to analyze resumes based on ATS criteria
- **SQL Database Integration**: Supports SQL Server, MySQL, and PostgreSQL with automatic table creation
- **User Management**: Track scores by user ID, job title, and company
- **Data Export**: Export results to JSON and CSV formats
- **Statistics**: Get overall scoring statistics and trends
- **Modular Design**: Easy to integrate into Flask, FastAPI, Django, or any Python application

## 📋 Requirements

- Python 3.7+
- Google Gemini API key
- SQL Database (SQL Server, MySQL, or PostgreSQL)
- Internet connectivity for AI analysis

## 🛠️ Installation

1. **Clone or download the module files:**
   ```bash
   # The main module file
   resume_scorer_module.py
   
   # Updated requirements
   requirements_updated.txt
   
   # Example usage
   example_usage.py
   
   # Configuration
   config.py
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements_updated.txt
   ```

3. **Set up your Google Gemini API key:**
   ```bash
   export GOOGLE_GENAI_API_KEY="your_api_key_here"
   ```

4. **Set up your database connection:**
   ```bash
   # For SQL Server
   export DATABASE_TYPE=sqlserver
   export DATABASE_CONNECTION_STRING="Driver={ODBC Driver 17 for SQL Server};Server=localhost;Database=resume_scores;Trusted_Connection=yes;"
   
   # For MySQL
   export DATABASE_TYPE=mysql
   export DATABASE_CONNECTION_STRING="username:password@localhost:3306/resume_scores"
   
   # For PostgreSQL
   export DATABASE_TYPE=postgresql
   export DATABASE_CONNECTION_STRING="username:password@localhost:5432/resume_scores"
   ```

## 🔧 Basic Usage

### Simple Resume Scoring

```python
from resume_scorer_module import ATSResumeScorer

# Initialize the scorer with SQL Server
scorer = ATSResumeScorer(
    api_key="your_api_key_here",
    connection_string="your_connection_string",
    db_type="sqlserver"  # or "mysql", "postgresql"
)

# Score a resume
result = scorer.score_resume(
    pdf_path="path/to/resume.pdf",
    user_id="user123",
    job_title="Software Engineer",
    company="Tech Corp"
)

print(f"Total Score: {result['total_score']}/100")
```

### Database Operations

```python
# Get scoring history
history = scorer.get_score_history(user_id="user123")

# Get statistics
stats = scorer.get_statistics()

# Export data
scorer.export_scores_to_json("scores.json", user_id="user123")
scorer.export_scores_to_csv("scores.csv", user_id="user123")
```

## 🗄️ Database Setup

### SQL Server Setup

1. **Install SQL Server** (Express, Developer, or Enterprise)
2. **Install ODBC Driver 17 for SQL Server**
3. **Create database:**
   ```sql
   CREATE DATABASE resume_scores;
   ```
4. **Set environment variables:**
   ```bash
   export DATABASE_TYPE=sqlserver
   export DATABASE_CONNECTION_STRING="Driver={ODBC Driver 17 for SQL Server};Server=localhost;Database=resume_scores;Trusted_Connection=yes;"
   ```

### MySQL Setup

1. **Install MySQL Server**
2. **Create database:**
   ```sql
   CREATE DATABASE resume_scores;
   ```
3. **Create user and grant permissions:**
   ```sql
   CREATE USER 'resume_user'@'localhost' IDENTIFIED BY 'password';
   GRANT ALL PRIVILEGES ON resume_scores.* TO 'resume_user'@'localhost';
   ```
4. **Set environment variables:**
   ```bash
   export DATABASE_TYPE=mysql
   export DATABASE_CONNECTION_STRING="resume_user:password@localhost:3306/resume_scores"
   ```

### PostgreSQL Setup

1. **Install PostgreSQL**
2. **Create database:**
   ```sql
   CREATE DATABASE resume_scores;
   ```
3. **Create user and grant permissions:**
   ```sql
   CREATE USER resume_user WITH PASSWORD 'password';
   GRANT ALL PRIVILEGES ON DATABASE resume_scores TO resume_user;
   ```
4. **Set environment variables:**
   ```bash
   export DATABASE_TYPE=postgresql
   export DATABASE_CONNECTION_STRING="resume_user:password@localhost:5432/resume_scores"
   ```

## 📊 Database Schema

The module automatically creates the following database structure:

### `resume_scores` Table
- `id`: Primary key (auto-increment)
- `user_id`: User identifier (indexed)
- `filename`: Resume filename
- `filepath`: Full file path
- `job_title`: Job being applied for
- `company`: Company name
- `content_quality_score`: Content quality score (0-25)
- `content_quality_explanation`: Detailed explanation
- `skills_match_score`: Skills match score (0-25)
- `skills_match_explanation`: Detailed explanation
- `experience_achievements_score`: Experience score (0-25)
- `experience_achievements_explanation`: Detailed explanation
- `format_structure_score`: Format score (0-15)
- `format_structure_explanation`: Detailed explanation
- `education_certifications_score`: Education score (0-10)
- `education_certifications_explanation`: Detailed explanation
- `total_score`: Total score (0-100)
- `timestamp`: Scoring timestamp
- `created_at`: Database record creation time

### Additional Tables
- `users`: For future user management
- `job_postings`: For tracking job applications

## 🔍 API Methods

### Core Methods

- `score_resume(pdf_path, user_id=None, job_title=None, company=None)`: Score a resume
- `get_score_history(user_id=None, limit=50)`: Get scoring history
- `get_score_by_id(score_id)`: Get specific score by ID
- `delete_score(score_id)`: Delete a score
- `get_statistics()`: Get overall statistics

### Export Methods

- `export_scores_to_json(output_path, user_id=None)`: Export to JSON
- `export_scores_to_csv(output_path, user_id=None)`: Export to CSV

## 🌐 Web Framework Integration

### Flask Integration

```python
from flask import Flask, request, jsonify
from resume_scorer_module import ATSResumeScorer

app = Flask(__name__)
scorer = ATSResumeScorer(
    api_key="your_api_key",
    connection_string="your_connection_string",
    db_type="sqlserver"
)

@app.route('/score-resume', methods=['POST'])
def score_resume():
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    user_id = request.form.get('user_id')
    job_title = request.form.get('job_title')
    company = request.form.get('company')
    
    # Save file temporarily
    temp_path = f"/tmp/{file.filename}"
    file.save(temp_path)
    
    try:
        result = scorer.score_resume(temp_path, user_id, job_title, company)
        return jsonify(result)
    finally:
        os.remove(temp_path)

if __name__ == '__main__':
    app.run(debug=True)
```

### FastAPI Integration

```python
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import JSONResponse
from resume_scorer_module import ATSResumeScorer
import tempfile
import os

app = FastAPI()
scorer = ATSResumeScorer(
    api_key="your_api_key",
    connection_string="your_connection_string",
    db_type="sqlserver"
)

@app.post("/score-resume")
async def score_resume(
    file: UploadFile = File(...),
    user_id: str = Form(None),
    job_title: str = Form(None),
    company: str = Form(None)
):
    if file.content_type != 'application/pdf':
        raise HTTPException(status_code=400, detail="Only PDF files supported")
    
    with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name
    
    try:
        result = scorer.score_resume(tmp_path, user_id, job_title, company)
        return JSONResponse(content=result)
    finally:
        os.remove(tmp_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### Django Integration

```python
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from resume_scorer_module import ATSResumeScorer

scorer = ATSResumeScorer(
    api_key="your_api_key",
    connection_string="your_connection_string",
    db_type="sqlserver"
)

@csrf_exempt
def score_resume(request):
    if request.method == 'POST':
        file = request.FILES.get('resume')
        user_id = request.POST.get('user_id')
        
        if file:
            temp_path = f"/tmp/{file.name}"
            with open(temp_path, 'wb+') as destination:
                for chunk in file.chunks():
                    destination.write(chunk)
            
            try:
                result = scorer.score_resume(temp_path, user_id)
                return JsonResponse(result)
            finally:
                os.remove(temp_path)
    
    return JsonResponse({'error': 'Invalid request'}, status=400)
```

## 📁 File Structure

```
resume tester/
├── resume_scorer_module.py      # Main module file
├── requirements_updated.txt     # Dependencies
├── example_usage.py            # Usage examples
├── config.py                   # Configuration management
├── README.md                   # This file
├── resume new.pdf              # Sample resume for testing
└── *.db                       # Database files (created automatically)
```

## 🧪 Testing

Run the example script to test the module:

```bash
python example_usage.py
```

This will:
1. Initialize the scorer with your database
2. Score a sample resume (if available)
3. Demonstrate database operations
4. Show export functionality
5. Display usage examples and database setup instructions

## 🔒 Security Considerations

- **API Key Management**: Store your Google Gemini API key securely using environment variables
- **Database Security**: Use strong passwords and appropriate database permissions
- **File Handling**: Implement proper file validation and sanitization in production
- **Input Validation**: Validate all user inputs before processing
- **Connection Security**: Use encrypted connections for production databases

## 📈 Scoring Criteria

The ATS scoring system evaluates resumes based on:

1. **Content Quality (25 points)**: Professional writing, relevance, completeness
2. **Skills Match (25 points)**: Technical skills, soft skills, keywords
3. **Experience & Achievements (25 points)**: Quantified accomplishments, work history
4. **Format & Structure (15 points)**: Layout, flow, appearance
5. **Education & Certifications (10 points)**: Qualifications, certifications, learning

## 🚨 Error Handling

The module includes comprehensive error handling:

- File not found errors
- API communication errors
- Database connection errors
- SQL query errors
- Parsing errors
- Export errors

All errors are logged and returned in a structured format for easy debugging.

## 🔄 Future Enhancements

- Additional database support (Oracle, SQLite)
- User authentication and authorization
- Resume comparison features
- Job posting integration
- Email notifications
- Advanced analytics and reporting
- Database connection pooling
- Read replicas for scaling

## 📞 Support

For issues or questions:
1. Check the error logs
2. Verify API key validity
3. Ensure proper database connectivity
4. Check database permissions
5. Verify connection string format

## 📄 License

This module is provided as-is for educational and development purposes. Please ensure compliance with Google Gemini API terms of service and applicable data protection regulations.
