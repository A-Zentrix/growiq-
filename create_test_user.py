#!/usr/bin/env python3
"""
Script to create a test user for testing posting functionality
"""

from database import get_db, init_database
from models import User
from werkzeug.security import generate_password_hash
from sqlalchemy.exc import IntegrityError

def create_test_user():
    """Create a test user with known credentials"""
    try:
        # Initialize database if needed
        init_database()
        
        # Get database session
        db = next(get_db())
        
        # Check if test user already exists
        existing_user = db.query(User).filter(User.username == "testuser").first()
        if existing_user:
            print(f"Test user already exists: {existing_user.username} (ID: {existing_user.id})")
            print("Updating password...")
            existing_user.password_hash = generate_password_hash("testpass123")
            db.commit()
            print("Password updated successfully!")
            return existing_user
        
        # Create new test user
        test_user = User(
            username="testuser",
            email="testuser@example.com",
            full_name="Test User",
            title="Software Developer",
            company="Test Company",
            location="Test City",
            bio="This is a test user for testing posting functionality",
            password_hash=generate_password_hash("testpass123"),
            user_type="normal",
            is_verified=True,
            is_active=True
        )
        
        db.add(test_user)
        db.commit()
        
        print(f"Test user created successfully!")
        print(f"Username: {test_user.username}")
        print(f"Email: {test_user.email}")
        print(f"Password: testpass123")
        print(f"User ID: {test_user.id}")
        
        return test_user
        
    except IntegrityError as e:
        print(f"Error creating test user: {e}")
        db.rollback()
        return None
    except Exception as e:
        print(f"Unexpected error: {e}")
        return None
    finally:
        db.close()

if __name__ == "__main__":
    print("Creating test user for posting functionality...")
    user = create_test_user()
    if user:
        print("\n✅ Test user ready for testing!")
        print("You can now login with:")
        print("  Username: testuser")
        print("  Password: testpass123")
    else:
        print("\n❌ Failed to create test user")
