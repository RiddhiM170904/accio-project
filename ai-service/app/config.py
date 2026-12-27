from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ai_provider: str = "groq"
    groq_api_key: str = ""
    groq_model: str = ""
    ai_timeout: int = 8
    ai_service_token: str = "local-ai-token"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
