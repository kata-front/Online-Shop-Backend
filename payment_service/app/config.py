from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file='.env', extra='ignore'
    )

    db_url: str = 'postgresql+asyncpg://payments:payments@payments-db:5432/payments'
    order_base_uri: str = "http://order-service:8000"
    rabbitmq_url: str = "amqp://guest:guest@rabbitmq:5672"
    kafka_bootstrap_server: str = "kafka:9092"
    kafka_analytics_payment_topic: str = "payment-events"

    payment_succeeded_routimg_key: str = 'payment.succeeded'
    payment_exchange_name: str = 'payment.events'

settings = Settings()