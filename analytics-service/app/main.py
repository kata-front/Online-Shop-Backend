import asyncio
from contextlib import asynccontextmanager, suppress

from .consumer import consume_events
from .database import mongodb_connection, events_collection

from fastapi import FastAPI

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(consume_events(events_collection))
    
    try: 
        yield
    finally:
        task.cancel()
        
        with suppress(asyncio.CancelledError):
            await task
            
        await mongodb_connection.close()

app = FastAPI(lifespan=lifespan)

@app.get("/events")
async def get_events(limit: int = 20):
    query = events_collection.find({}, {'_id': 0}).sort('created_at', -1).limit(limit)
    return await query.to_list(limit)