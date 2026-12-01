import json

from aiokafka import AIOKafkaProducer

from .config import settings

def create_kafka_producer() -> AIOKafkaProducer:
    return AIOKafkaProducer(
        bootstrap_servers=settings.kafka_bootstrap_server,
        value_serializer=lambda value: json.dumps(value).encode(),
    )

async def publish_kafka_event(producer: AIOKafkaProducer, topic: str, event: dict):
    return await producer.send_and_wait(topic, value=event)