import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
import os
from dotenv import load_dotenv
import bcrypt

# Load environment variables
load_dotenv()

def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    # Ensure password is not too long for bcrypt
    if len(password) > 72:
        password = password[:72]
    # Generate a salt and hash the password
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

async def create_test_user():
    # Connect to MongoDB
    mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    db_name = os.getenv("MONGODB_DB", "aura")
    
    client = AsyncIOMotorClient(mongo_uri)
    db = client[db_name]
    
    # Test user data
    test_user = {
        "username": "testuser",
        "email": "test@aura.ai",
        "full_name": "Test User",
        "hashed_password": hash_password("testpassword123"),
        "is_active": True,
        "is_superuser": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "last_login": None
    }
    
    # Check if test user already exists
    existing_user = await db.users.find_one({"$or": [
        {"username": test_user["username"]},
        {"email": test_user["email"]}
    ]})
    
    if existing_user:
        # Update existing test user
        await db.users.update_one(
            {"_id": existing_user["_id"]},
            {"$set": {
                "hashed_password": test_user["hashed_password"],
                "is_active": True,
                "updated_at": test_user["updated_at"]
            }}
        )
        print(f"Updated test user with email: {test_user['email']}")
    else:
        # Create new test user
        result = await db.users.insert_one(test_user)
        print(f"Created test user with ID: {result.inserted_id}")
    
    print(f"Test user email: {test_user['email']}")
    print(f"Test user password: testpassword123")
    
    # Close the connection
    client.close()

if __name__ == "__main__":
    asyncio.run(create_test_user())
