import os
from dotenv import load_dotenv
from supabase import Client, create_client

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_KEY = (
    os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    or os.getenv("SUPABASE_KEY", "").strip()
)

_client: Client | None = None


def is_supabase_configured() -> bool:
    return bool(
        SUPABASE_URL
        and SUPABASE_KEY
        and "your-project-ref" not in SUPABASE_URL
        and "your-supabase" not in SUPABASE_KEY
    )


def get_supabase() -> Client:
    """Return a singleton Supabase client configured from backend/.env."""
    global _client
    if _client is not None:
        return _client
    if not is_supabase_configured():
        raise RuntimeError(
            "Supabase is not configured. Please set SUPABASE_URL and "
            "SUPABASE_SERVICE_ROLE_KEY in backend/.env."
        )
    _client = create_client(SUPABASE_URL, SUPABASE_KEY)
    return _client
