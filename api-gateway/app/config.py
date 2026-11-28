from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')

    cors_origin: list[str] = Field(default=['*'])
    jwt_secret: SecretStr
    jwt_algorithm: str = 'HS256'

    catalog_service_url: str = 'http://catalog-service:8000'
    order_service_url: str = 'http://order-service:8000'
    auth_service_url: str = 'http://auth-service:8000'

settings = Settings() # type: ignore
