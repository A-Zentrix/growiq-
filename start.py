









import uvicorn
from app import app

    
if __name__ == "__main__":
    print("🚀 Starting CareerConnect FastAPI application...")
    print("📱 Dashboard will be available at: http://localhost:8000")
    print("📚 API documentation at: http://localhost:8000/docs")
    print("🔧 Press Ctrl+C to stop the server")
    print("-" * 50)
    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Re-enable auto-reload
        log_level="info"
    )
    