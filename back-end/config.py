import os
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent


def split_csv(value):
    if not value:
        return []
    return [item.strip() for item in value.split(",") if item.strip()]


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "bazar-da-mari-dev-secret")
    DATABASE_PATH = os.getenv("DATABASE_PATH", str(BASE_DIR / "database.db"))
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", str(BASE_DIR / "static" / "uploads"))
    ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "adminpassword")
    WHATSAPP_PHONE = os.getenv("WHATSAPP_PHONE", "5511000000000")
    CORS_ORIGINS = split_csv(os.getenv("CORS_ORIGINS", ""))
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}
    TESTING = False
