import os
import jwt
from jwt import PyJWKClient
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    """
    Verifies the Clerk JWT token. 
    Requires either CLERK_PEM_PUBLIC_KEY or CLERK_JWKS_URL in the environment.
    """
    token = credentials.credentials
    
    pem_key = os.environ.get("CLERK_PEM_PUBLIC_KEY")
    jwks_url = os.environ.get("CLERK_JWKS_URL")
    
    if not pem_key and not jwks_url:
        # For local development convenience if secrets aren't set, but prints a loud warning
        if os.environ.get("ENVIRONMENT") == "development":
            print("WARNING: No CLERK_PEM_PUBLIC_KEY or CLERK_JWKS_URL set. Bypassing auth for local dev.")
            return {"sub": "dev_user"}
        raise HTTPException(status_code=500, detail="Server authentication not configured properly")

    try:
        if pem_key:
            # Replace escaped newlines if passed via env var
            pem_key = pem_key.replace("\\n", "\n")
            decoded = jwt.decode(token, pem_key, algorithms=["RS256"], options={"verify_audience": False})
            return decoded
            
        if jwks_url:
            jwks_client = PyJWKClient(jwks_url)
            signing_key = jwks_client.get_signing_key_from_jwt(token)
            decoded = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256"],
                options={"verify_audience": False}
            )
            return decoded
            
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")
