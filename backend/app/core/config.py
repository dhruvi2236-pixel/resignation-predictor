import json

from pydantic import Field, computed_field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Human Resource Analytics POC"
    environment: str = "development"
    backend_cors_origins_raw: str = Field(default="", validation_alias="BACKEND_CORS_ORIGINS")
    backend_cors_origin_regex: str = r"https://.*\.vercel\.app"

    @computed_field
    @property
    def backend_cors_origins(self) -> list[str]:
        """Parse backend_cors_origins_raw into a list."""
        raw = self.backend_cors_origins_raw.strip() if self.backend_cors_origins_raw else ""
        
        if not raw:
            return ["http://localhost:3000"]
        elif raw.startswith("["):
            # JSON array format
            try:
                parsed = json.loads(raw)
                return [str(origin).strip() for origin in parsed if str(origin).strip()]
            except json.JSONDecodeError:
                return ["http://localhost:3000"]
        else:
            # Comma-separated format
            return [origin.strip() for origin in raw.split(",") if origin.strip()]


settings = Settings()
