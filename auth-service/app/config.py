from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')

    db_url: str = 'postgresql+asyncpg://auth:auth@auth-db:5432/auth'
    jwt_secret: SecretStr
    jwt_algorithm: str = 'HS256'

settings = Settings() # type: ignore