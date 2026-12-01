from pymongo import AsyncMongoClient

from .config import settings

mongodb_connection = AsyncMongoClient(settings.mongodb_url)
events_collection = mongodb_connection[settings.mongodb_database][settings.mongodb_collection]