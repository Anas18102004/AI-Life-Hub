from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import logging
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.config import settings
from app.db.database import get_db

# Configure logger
logger = logging.getLogger(__name__)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/token")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash."""
    # Truncate password to 72 bytes (bcrypt limit) if needed for consistency
    password_bytes = plain_password.encode('utf-8')
    if len(password_bytes) > 72:
        plain_password = password_bytes[:72].decode('utf-8', errors='ignore')
        logger.debug("Password truncated to 72 bytes for verification")
    
    try:
        result = pwd_context.verify(plain_password, hashed_password)
        logger.debug(f"Password verification result: {result}")
        return result
    except ValueError as e:
        if "password cannot be longer than 72 bytes" in str(e):
            # Fallback: manually truncate and verify with bcrypt directly
            logger.warning(f"Passlib rejected long password for verification, using direct bcrypt: {str(e)}")
            import bcrypt
            password_bytes = plain_password.encode('utf-8')[:72]
            result = bcrypt.checkpw(password_bytes, hashed_password.encode('utf-8'))
            logger.debug(f"Password verification result (direct bcrypt): {result}")
            return result
        else:
            raise

def get_password_hash(password: str) -> str:
    """Generate a password hash."""
    # Truncate password to 72 bytes (bcrypt limit) if needed
    password_bytes = password.encode('utf-8')
    if len(password_bytes) > 72:
        original_length = len(password_bytes)
        password = password_bytes[:72].decode('utf-8', errors='ignore')
        logger.info(f"Password truncated from {original_length} to 72 bytes for hashing")
    
    try:
        hashed = pwd_context.hash(password)
        logger.debug("Password hash generated successfully")
        return hashed
    except ValueError as e:
        if "password cannot be longer than 72 bytes" in str(e):
            # Fallback: manually truncate and hash with bcrypt directly
            logger.warning(f"Passlib rejected long password, using direct bcrypt: {str(e)}")
            import bcrypt
            password_bytes = password.encode('utf-8')[:72]
            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(password_bytes, salt)
            return hashed.decode('utf-8')
        else:
            raise

def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(
        to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM
    )
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db = Depends(get_db)):
    """Get the current authenticated user from the JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        username: str = payload.get("sub")
        if username is None:
            logger.warning("Token validation failed: no username in payload")
            raise credentials_exception
        
        logger.debug(f"Token validated for user: {username}")
    except JWTError as e:
        logger.warning(f"JWT validation failed: {str(e)}")
        raise credentials_exception
    
    user = await db.users.find_one({"$or": [{"email": username}, {"username": username}]})
    if user is None:
        logger.warning(f"User not found for token: {username}")
        raise credentials_exception
    
    logger.debug(f"Current user retrieved: {username}")
    return user

async def get_current_active_user(current_user: dict = Depends(get_current_user)):
    """Check if the current user is active."""
    if not current_user.get("is_active", True):
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

# Role-based access control
def has_role(required_roles: list[str]):
    """Check if the user has any of the required roles."""
    async def role_checker(current_user: dict = Depends(get_current_active_user)):
        user_roles = current_user.get("roles", [])
        if not any(role in user_roles for role in required_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        return current_user
    return role_checker
