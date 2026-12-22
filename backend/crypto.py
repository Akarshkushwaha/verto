"""Symmetric encryption for third-party secrets stored in the database (Vercel tokens, LLM keys).

Uses Fernet (AES-128-CBC + HMAC-SHA256). Values are stored as "enc:<token>" so legacy
plaintext rows keep working and get re-encrypted the next time they are saved.
"""
import logging
import os

from cryptography.fernet import Fernet, InvalidToken

logger = logging.getLogger("verto.crypto")
PREFIX = "enc:"


def _fernet() -> Fernet | None:
    key = os.environ.get("VERTO_ENCRYPTION_KEY")
    return Fernet(key.encode()) if key else None


def can_encrypt() -> bool:
    return bool(os.environ.get("VERTO_ENCRYPTION_KEY"))


def encrypt_secret(value: str | None) -> str | None:
    if not value:
        return value
    f = _fernet()
    if f is None:
        logger.warning("VERTO_ENCRYPTION_KEY is not set; storing secret in plaintext (dev only).")
        return value
    return PREFIX + f.encrypt(value.encode()).decode()


def decrypt_secret(value: str | None) -> str | None:
    if not value or not value.startswith(PREFIX):
        return value  # empty or legacy plaintext
    f = _fernet()
    if f is None:
        logger.error("Encrypted secret found but VERTO_ENCRYPTION_KEY is not set.")
        return None
    try:
        return f.decrypt(value[len(PREFIX):].encode()).decode()
    except InvalidToken:
        logger.error("Failed to decrypt secret: wrong VERTO_ENCRYPTION_KEY?")
        return None
