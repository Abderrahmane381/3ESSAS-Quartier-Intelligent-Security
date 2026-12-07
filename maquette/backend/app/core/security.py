import base64
import hashlib
import hmac
import secrets
from datetime import UTC, datetime

from argon2 import PasswordHasher
from argon2.exceptions import VerificationError

from app.core.config import settings

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except VerificationError:
        return False


def new_session_token() -> str:
    return secrets.token_urlsafe(32)


def token_fingerprint(token: str) -> str:
    """Session cookies are stored hashed, never in clear text."""
    return hmac.new(settings.session_secret.encode(), token.encode(), hashlib.sha256).hexdigest()


def qr_token(site_code: str) -> str:
    """Fixed per-site QR payload: site code + issue time + HMAC signature."""
    issued = int(datetime.now(UTC).timestamp())
    payload = f"{site_code}:{issued}"
    signature = hmac.new(settings.qr_secret.encode(), payload.encode(), hashlib.sha256).hexdigest()[:32]
    return base64.urlsafe_b64encode(f"{payload}:{signature}".encode()).decode()


def qr_site_code(token: str) -> str | None:
    """Return the site code of a valid QR payload, or None when the signature does not match."""
    try:
        raw = base64.urlsafe_b64decode(token.encode()).decode()
        site_code, issued, signature = raw.rsplit(":", 2)
    except (ValueError, UnicodeDecodeError):
        return None
    payload = f"{site_code}:{issued}"
    expected = hmac.new(settings.qr_secret.encode(), payload.encode(), hashlib.sha256).hexdigest()[:32]
    return site_code if hmac.compare_digest(signature, expected) else None
