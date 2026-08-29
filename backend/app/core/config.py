import json

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Human Resource Analytics POC"
    environment: str = "development"
    backend_cors_origins: list[str] = ["http://localhost:3000"]
    backend_cors_origin_regex: str = r"https://.*\.vercel\.app"

    @field_validator("backend_cors_origins", mode="wrap")
    @classmethod
    def parse_cors_origins(cls, value: object, handler) -> list[str]:
        # Handle the case where Pydantic's JSON parsing fails
        try:
            return handler(value)
        except (ValueError, json.JSONDecodeError):
            # If JSON parsing fails, try manual parsing
            if isinstance(value, str):
                raw = value.strip()
                if not raw:
                    return ["http://localhost:3000"]
                if raw.startswith("["):
                    parsed = json.loads(raw)
                    return [str(origin).strip() for origin in parsed if str(origin).strip()]
                return [origin.strip() for origin in raw.split(",") if origin.strip()]
            return ["http://localhost:3000"]


settings = Settings()
