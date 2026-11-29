import os
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days
REVOKED_TOKENS: set[str] = set()


def _serializer() -> URLSafeTimedSerializer:
    secret = os.getenv("FLASK_SECRET_KEY", "").strip() or "civic-sathi-dev-fallback-secret"
    return URLSafeTimedSerializer(secret, salt="civic-sathi-auth")


def issue_token(user_id: str, role: str) -> str:
    return _serializer().dumps({"uid": user_id, "role": role})


def verify_token(token: str) -> dict | None:
    if not token or token in REVOKED_TOKENS:
        return None
    try:
        data = _serializer().loads(token, max_age=TOKEN_MAX_AGE_SECONDS)
        if isinstance(data, dict) and data.get("uid"):
            return data
    except (BadSignature, SignatureExpired):
        return None
    return None


def revoke_token(token: str) -> None:
    if token:
        REVOKED_TOKENS.add(token)
