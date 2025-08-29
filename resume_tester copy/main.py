from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
import os
import tempfile
import json
from datetime import datetime
from ats_resume_scorer import ATSResumeScorer

app = FastAPI(title="ATS Resume Scorer")

# Serve static files (HTML, CSS, JS)
app.mount("/static", StaticFiles(directory="static"), name="static")

API_KEY = "AIzaSyB--ZUNOgfFX6CVPgfO9efb4ph_pn66X2I"  # Set your API key here

# Create scores directory if it doesn't exist
SCORES_DIR = "scores"
os.makedirs(SCORES_DIR, exist_ok=True)

def save_scores_to_json(data, filename):
    """Save scores data to a JSON file"""
    try:
        # Create timestamp for unique filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # Create scores data with additional metadata
        scores_data = {
            "analysis_timestamp": datetime.now().isoformat(),
            "resume_filename": filename,
            "total_score": data.get('total_score', 0),
            "category_scores": {
                "content_quality": {
                    "score": data.get('scores', [0])[0],
                    "max_score": 25,
                    "explanation": data.get('explanations', [''])[0]
                },
                "skills_match": {
                    "score": data.get('scores', [0, 0])[1],
                    "max_score": 25,
                    "explanation": data.get('explanations', ['', ''])[1]
                },
                "experience_achievements": {
                    "score": data.get('scores', [0, 0, 0])[2],
                    "max_score": 25,
                    "explanation": data.get('explanations', ['', '', ''])[2]
                },
                "format_structure": {
                    "score": data.get('scores', [0, 0, 0, 0])[3],
                    "max_score": 15,
                    "explanation": data.get('explanations', ['', '', '', ''])[3]
                },
                "education_certifications": {
                    "score": data.get('scores', [0, 0, 0, 0, 0])[4],
                    "max_score": 10,
                    "explanation": data.get('explanations', ['', '', '', '', ''])[4]
                }
            },
            "performance_summary": {
                "overall_grade": get_performance_grade(data.get('total_score', 0)),
                "strengths": identify_strengths(data.get('scores', [])),
                "areas_for_improvement": identify_improvements(data.get('scores', [])),
                "recommendations": generate_recommendations(data.get('scores', []))
            },
            "metadata": {
                "api_version": "1.0",
                "model_used": "gemini-2.0-flash-exp",
                "analysis_duration_ms": data.get('metadata', {}).get('analysis_duration', 0)
            }
        }
        
        # Create filename with timestamp
        json_filename = f"resume_scores_{timestamp}_{filename.replace('.pdf', '')}.json"
        json_filepath = os.path.join(SCORES_DIR, json_filename)
        
        # Save to JSON file
        with open(json_filepath, 'w', encoding='utf-8') as f:
            json.dump(scores_data, f, indent=2, ensure_ascii=False)
        
        print(f"Scores saved to: {json_filepath}")
        return json_filepath
        
    except Exception as e:
        print(f"Error saving scores to JSON: {str(e)}")
        return None

def get_performance_grade(score):
    """Convert numerical score to letter grade"""
    if score >= 90: return "A+"
    elif score >= 85: return "A"
    elif score >= 80: return "A-"
    elif score >= 75: return "B+"
    elif score >= 70: return "B"
    elif score >= 65: return "B-"
    elif score >= 60: return "C+"
    elif score >= 55: return "C"
    elif score >= 50: return "C-"
    else: return "D"

def identify_strengths(scores):
    """Identify areas where the resume performed well"""
    strengths = []
    categories = ["Content Quality", "Skills Match", "Experience & Achievements", "Format & Structure", "Education & Certifications"]
    
    for i, score in enumerate(scores):
        max_score = 25 if i < 3 else (15 if i == 3 else 10)
        percentage = (score / max_score) * 100
        if percentage >= 80:
            strengths.append(f"{categories[i]} ({percentage:.0f}%)")
    
    return strengths if strengths else ["No specific strengths identified"]

def identify_improvements(scores):
    """Identify areas that need improvement"""
    improvements = []
    categories = ["Content Quality", "Skills Match", "Experience & Achievements", "Format & Structure", "Education & Certifications"]
    
    for i, score in enumerate(scores):
        max_score = 25 if i < 3 else (15 if i == 3 else 10)
        percentage = (score / max_score) * 100
        if percentage < 70:
            improvements.append(f"{categories[i]} ({percentage:.0f}%)")
    
    return improvements if improvements else ["All areas are performing well"]

def generate_recommendations(scores):
    """Generate specific recommendations based on scores"""
    recommendations = []
    
    if scores[0] < 20:  # Content Quality
        recommendations.append("Enhance professional writing style and add more detailed descriptions")
    
    if scores[1] < 20:  # Skills Match
        recommendations.append("Include more industry-specific keywords and technical skills")
    
    if scores[2] < 20:  # Experience & Achievements
        recommendations.append("Quantify achievements with specific metrics and numbers")
    
    if scores[3] < 12:  # Format & Structure
        recommendations.append("Improve layout and ensure consistent formatting throughout")
    
    if scores[4] < 8:  # Education & Certifications
        recommendations.append("Add relevant certifications and highlight educational achievements")
    
    if not recommendations:
        recommendations.append("Maintain current resume quality and continue professional development")
    
    return recommendations

@app.get("/")
def root():
    return FileResponse("static/index.html")

@app.get("/scores")
def list_scores():
    """List all saved score files"""
    try:
        if not os.path.exists(SCORES_DIR):
            return JSONResponse(content={"scores": [], "message": "No scores directory found"})
        
        scores = []
        for filename in os.listdir(SCORES_DIR):
            if filename.endswith('.json'):
                filepath = os.path.join(SCORES_DIR, filename)
                file_stats = os.stat(filepath)
                scores.append({
                    "filename": filename,
                    "filepath": filepath,
                    "size_bytes": file_stats.st_size,
                    "created": datetime.fromtimestamp(file_stats.st_ctime).isoformat(),
                    "modified": datetime.fromtimestamp(file_stats.st_mtime).isoformat()
                })
        
        # Sort by creation time (newest first)
        scores.sort(key=lambda x: x['created'], reverse=True)
        
        return JSONResponse(content={
            "scores": scores,
            "total_files": len(scores),
            "directory": SCORES_DIR
        })
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@app.get("/download/{filename}")
def download_score(filename: str):
    """Download a specific score JSON file"""
    try:
        filepath = os.path.join(SCORES_DIR, filename)
        if not os.path.exists(filepath):
            raise HTTPException(status_code=404, detail="File not found")
        
        return FileResponse(
            path=filepath,
            filename=filename,
            media_type='application/json'
        )
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@app.delete("/scores/{filename}")
def delete_score(filename: str):
    """Delete a specific score JSON file"""
    try:
        filepath = os.path.join(SCORES_DIR, filename)
        if not os.path.exists(filepath):
            raise HTTPException(status_code=404, detail="File not found")
        
        os.remove(filepath)
        return JSONResponse(content={"message": f"File {filename} deleted successfully"})
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

@app.post("/score-resume")
async def score_resume(file: UploadFile = File(...)):
    if file.content_type != 'application/pdf':
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    try:
        # Save uploaded file to a temp location
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
        
        # Record start time for analysis duration
        start_time = datetime.now()
        
        scorer = ATSResumeScorer(api_key=API_KEY)
        result = scorer.score_resume(tmp_path)
        
        # Calculate analysis duration
        end_time = datetime.now()
        analysis_duration = (end_time - start_time).total_seconds() * 1000  # Convert to milliseconds
        
        os.remove(tmp_path)
        
        if isinstance(result, dict):
            # Prepare data for graphing
            categories = [
                'content_quality',
                'skills_match',
                'experience_achievements',
                'format_structure',
                'education_certifications'
            ]
            graph_data = {
                'labels': [cat.replace('_', ' ').title() for cat in categories],
                'scores': [result[cat]['score'] for cat in categories if cat in result],
                'explanations': [result[cat]['explanation'] for cat in categories if cat in result],
                'total_score': result.get('total_score', 0),
                'metadata': {
                    **result.get('metadata', {}),
                    'analysis_duration': analysis_duration
                }
            }
            
            # Save scores to JSON file
            json_filepath = save_scores_to_json(graph_data, file.filename)
            if json_filepath:
                graph_data['json_file_path'] = json_filepath
            
            return JSONResponse(content=graph_data)
        else:
            return JSONResponse(content={"error": result}, status_code=500)
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500) 