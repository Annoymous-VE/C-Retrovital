"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Centralized settings for the Retrovital backend."""

    app_env: str = "development"
    database_url: str = f"sqlite:///{(BASE_DIR / 'retrovital_demo.db').as_posix()}"
    frontend_url: str = "http://localhost:5173"
    api_base_url: str = "http://localhost:8000"
    secret_key: str = "dev-secret-key-change-in-production"
    access_token_expire_minutes: int = 60 * 24

    # Stripe test mode
    stripe_secret_key: str = "sk_test_replace_me"
    stripe_webhook_secret: str = "whsec_replace_me"
    stripe_ebook_price_id: str = "price_replace_me"
    stripe_membership_price_id: str = "price_replace_me"

    # PayPal adapter (sandbox / webhook verification)
    paypal_client_id: str = "replace_me"
    paypal_client_secret: str = "replace_me"
    paypal_webhook_id: str = "replace_me"
    paypal_sandbox: bool = True

    # Marketing provider
    marketing_provider: str = "mock"
    brevo_api_key: str = "replace_me"

    # Community blog submission moderation toggle (False = immediate demo publish)
    user_posts_require_approval: bool = False

    # Demo admin credentials (seeded as hashed password in the database)
    demo_admin_email: str = "admin@retrovital.demo"
    demo_admin_password: str = "retrovital-admin-demo"

    # Local file storage directories
    storage_dir: Path = BASE_DIR / "storage"

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
