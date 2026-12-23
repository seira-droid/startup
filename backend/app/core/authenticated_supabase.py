from supabase import create_client, Client
from app.core.supabase import SUPABASE_URL, SUPABASE_KEY


def get_authenticated_supabase(access_token: str) -> Client:
    client = create_client(
        SUPABASE_URL,
        SUPABASE_KEY
    )

    client.postgrest.auth(access_token)

    return client