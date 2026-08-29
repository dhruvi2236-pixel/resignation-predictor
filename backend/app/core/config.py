from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Human Resource Analytics POC"
    environment: str = "development"
    backend_cors_origins: list[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"


settings = Settings()
