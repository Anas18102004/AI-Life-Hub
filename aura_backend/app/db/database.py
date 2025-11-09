from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import logging

from app.config import settings

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db: AsyncIOMotorDatabase = None

    @classmethod
    async def connect_to_mongo(cls):
        try:
            cls.client = AsyncIOMotorClient(settings.MONGODB_URI)
            cls.db = cls.client[settings.MONGODB_NAME]
            # Test the connection
            await cls.db.command('ping')
            logger.info("Connected to MongoDB")
            
            # Initialize collections and indexes
            await cls.initialize_collections()
            
        except Exception as e:
            logger.error(f"Failed to connect to MongoDB: {e}")
            raise

    @classmethod
    async def close_mongo_connection(cls):
        if cls.client is not None:
            cls.client.close()
            logger.info("MongoDB connection closed")

    @classmethod
    async def get_database(cls) -> AsyncIOMotorDatabase:
        if cls.db is None:
            await cls.connect_to_mongo()
        return cls.db

    @classmethod
    async def initialize_collections(cls):
        """Initialize collections and create indexes"""
        db = await cls.get_database()
        
        # Users collection
        await db.users.create_index("email", unique=True)
        await db.users.create_index("username", unique=True)
        
        # Sessions collection
        await db.sessions.create_index("user_id")
        await db.sessions.create_index("expires_at", expireAfterSeconds=0)  # TTL index
        
        # Tasks collection
        await db.tasks.create_index("user_id")
        await db.tasks.create_index([("title", "text"), ("description", "text")])
        
        # Integrations collection
        await db.integrations.create_index("user_id")
        await db.integrations.create_index([("user_id", 1), ("provider", 1)], unique=True)
        
        logger.info("MongoDB collections and indexes initialized")

# Global database instance
db = Database()

# Helper functions for dependency injection
async def init_db():
    """Initialize database connection"""
    await db.connect_to_mongo()

async def close_db():
    """Close database connection"""
    await db.close_mongo_connection()

def get_db():
    """Get database instance for dependency injection"""
    return db.db

# Alias for compatibility
def get_database():
    """Get database instance (alias for get_db)"""
    return db.db
