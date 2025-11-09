import os
import base64
import logging
from typing import Optional, Union
from cryptography.fernet import Fernet, InvalidToken
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend

logger = logging.getLogger(__name__)

class CryptoService:
    """Service for encrypting and decrypting sensitive data"""
    
    def __init__(self):
        self.fernet_key = self._get_fernet_key()
        
    def _get_fernet_key(self) -> bytes:
        """Get or generate Fernet key"""
        # Get from environment variable or generate new key
        key = os.getenv('FERNET_KEY')
        if not key:
            key = Fernet.generate_key().decode()
            logger.warning(
                "FERNET_KEY not set. Generated a new key. "
                "For production, set FERNET_KEY in your environment variables."
            )
        return key.encode()
    
    def encrypt(self, data: Union[str, bytes]) -> bytes:
        """Encrypt data"""
        if not data:
            return b''
            
        if isinstance(data, str):
            data = data.encode()
            
        if self.use_kms:
            try:
                kms = boto3.client('kms', region_name=self.kms_region)
                response = kms.encrypt(
                    KeyId=self.kms_key_id,
                    Plaintext=data,
                    EncryptionContext={'Service': 'AURA_INTEGRATIONS'}
                )
                return response['CiphertextBlob']
            except ClientError as e:
                logger.error(f"KMS encryption failed: {e}")
                
        # Fallback to Fernet encryption
        f = Fernet(self.fernet_key)
        return f.encrypt(data)
    
    def decrypt(self, encrypted_data: bytes) -> Optional[str]:
        """Decrypt data"""
        if not encrypted_data:
            return None
            
        if self.use_kms and len(encrypted_data) > 100:  # KMS ciphertexts are larger
            try:
                kms = boto3.client('kms', region_name=self.kms_region)
                response = kms.decrypt(
                    CiphertextBlob=encrypted_data,
                    EncryptionContext={'Service': 'AURA_INTEGRATIONS'}
                )
                return response['Plaintext'].decode()
            except (ClientError, UnicodeDecodeError) as e:
                logger.error(f"KMS decryption failed, trying Fernet: {e}")
        
        # Try Fernet decryption
        try:
            f = Fernet(self.fernet_key)
            return f.decrypt(encrypted_data).decode()
        except (InvalidToken, UnicodeDecodeError) as e:
            logger.error(f"Fernet decryption failed: {e}")
            return None

# Singleton instance
crypto_service = CryptoService()

def generate_pkce_pair() -> tuple[str, str]:
    """Generate PKCE code verifier and code challenge"""
    import secrets
    import hashlib
    import base64
    
    # Generate a random code verifier
    code_verifier = secrets.token_urlsafe(64)
    
    # Generate the code challenge using S256 method
    code_challenge = hashlib.sha256(code_verifier.encode()).digest()
    code_challenge = base64.urlsafe_b64encode(code_challenge).decode().rstrip('=')
    
    return code_verifier, code_challenge

def generate_state_token() -> str:
    """Generate a secure random state token"""
    import secrets
    return secrets.token_urlsafe(32)
