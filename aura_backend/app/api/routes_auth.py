from datetime import datetime, timedelta
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field
from typing import Optional

from app.core.security import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user,
    oauth2_scheme,
)
from app.config import settings
from app.db.database import get_db
from bson import ObjectId

# Configure logger for this module
logger = logging.getLogger(__name__)

router = APIRouter()

# Pydantic models
class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserInDB(UserBase):
    id: str
    hashed_password: str
    is_active: bool = True
    is_superuser: bool = False
    created_at: str
    updated_at: str

class UserResponse(UserBase):
    id: str
    is_active: bool = True
    created_at: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Helper functions
async def get_user(db, username: str):
    user = await db.users.find_one({"$or": [{"email": username}, {"username": username}]})
    return user

async def create_user(db, user: UserCreate):
    from datetime import datetime
    hashed_password = get_password_hash(user.password)
    user_dict = user.dict()
    user_dict.pop('password')
    user_dict['hashed_password'] = hashed_password
    user_dict['created_at'] = user_dict['updated_at'] = datetime.utcnow().isoformat()
    
    result = await db.users.insert_one(user_dict)
    created_user = await db.users.find_one({"_id": result.inserted_id})
    created_user["id"] = str(created_user["_id"])
    return created_user

# Routes
@router.post("/register")
async def register(user: UserCreate, db = Depends(get_db)):
    """Register a new user."""
    try:
        logger.info(f"Registration attempt for username: {user.username}, email: {user.email}")
        
        # Check if user already exists
        existing_user = await get_user(db, user.username)
        if existing_user:
            logger.warning(f"Registration failed: Username already exists - {user.username}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already registered"
            )
        
        existing_email = await db.users.find_one({"email": user.email})
        if existing_email:
            logger.warning(f"Registration failed: Email already exists - {user.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user
        created_user = await create_user(db, user)
        
        logger.info(f"User registered successfully: {user.username} (ID: {created_user['id']})")
        
        # Return success response with user data
        return {
            "success": True,
            "user": {
                "id": created_user["id"],
                "username": created_user["username"],
                "email": created_user["email"],
                "full_name": created_user.get("full_name"),
                "is_active": created_user.get("is_active", True),
                "created_at": created_user["created_at"]
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error for username {user.username}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/token")
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db = Depends(get_db)
):
    """OAuth2 compatible token login, get an access token for future requests."""
    try:
        logger.info(f"Login attempt for username: {form_data.username}")
        
        user = await get_user(db, form_data.username)
        if not user:
            logger.warning(f"Login failed: User not found - {form_data.username}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not verify_password(form_data.password, user["hashed_password"]):
            logger.warning(f"Login failed: Invalid password for user - {form_data.username}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user["username"]}, expires_delta=access_token_expires
        )
        
        # Update last login time
        await db.users.update_one(
            {"_id": user["_id"]},
            {"$set": {"last_login": datetime.utcnow().isoformat()}}
        )
        
        logger.info(f"User logged in successfully: {form_data.username}")
        return {
            "success": True,
            "access_token": access_token, 
            "token_type": "bearer"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error for username {form_data.username}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    """Get current user information."""
    current_user["id"] = str(current_user["_id"])
    # Ensure is_active field exists with default value
    if "is_active" not in current_user:
        current_user["is_active"] = True
    return current_user
