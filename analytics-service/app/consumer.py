import json

from pymongo.asynchronous.collection import AsyncCollection

from aiokafka import AIOKafkaConsumer, ConsumerRecord

from .config import settings

async def save_event(collection: AsyncCollection, message: ConsumerRecord):
    if message.value is None:
        return
    
    event = json.loads(message.value)
    await collection.insert_one(event)

async def consume_events(collection: AsyncCollection):
    consumer = AIOKafkaConsumer(
        settings.kafka_analytics_payment_topic, 
        bootstrap_servers=settings.kafka_bootstrap_server
    )
    
    await consumer.start()
    
    try:
        async for message in consumer:
            await save_event(collection, message)
    finally:
        await consumer.stop()