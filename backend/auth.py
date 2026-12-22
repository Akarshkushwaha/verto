import os
from functools import lru_cache

import jwt
from fastapi import HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

security = HTTPBearer()


@lru_cache(maxsize=1)
def _jwks_client(url: str) -> PyJWKClient:
    # One client per process: it caches Clerk's signing keys instead of
    # downloading the JWKS document on every request.
    return PyJWKClient(url, cache_keys=True, lifespan=3600)


def _authorized_parties() -> list[str]:
    # Falls back to the dashboard's own origins, so a token issued for another site is never accepted.
    raw = os.environ.get("CLERK_AUTHORIZED_PARTIES") or os.environ.get("CORS_ORIGINS", "")
    return [p.strip() for p in raw.split(",") if p.strip()]


def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)) -> dict:
    """Verify a Clerk session JWT (RS256) and return its claims. `sub` is the Clerk user id."""
    token = credentials.credentials
    pem_key = os.environ.get("CLERK_PEM_PUBLIC_KEY")
    jwks_url = os.environ.get("CLERK_JWKS_URL")

    if not pem_key and not jwks_url:
        raise HTTPException(status_code=500, detail="Server authentication not configured")

    try:
        if pem_key:
            key = pem_key.replace("\\n", "\n")
        else:
            key = _jwks_client(jwks_url).get_signing_key_from_jwt(token).key

        # Clerk session tokens have no `aud`; they carry `azp` (the origin that requested them).
        claims = jwt.decode(token, key, algorithms=["RS256"], options={"verify_aud": False}, leeway=10)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid authentication token")

    parties = _authorized_parties()
    if parties and claims.get("azp") and claims["azp"] not in parties:
        raise HTTPException(status_code=401, detail="Token issued for an unknown origin")
    if not claims.get("sub"):
        raise HTTPException(status_code=401, detail="Token has no subject")
    return claims
