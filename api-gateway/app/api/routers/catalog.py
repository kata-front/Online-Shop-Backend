from uuid import UUID

from fastapi import APIRouter
from starlette import status

from ...api_client import request_service
from ...config import settings
from ...schemas import ProductCreate

router = APIRouter(prefix='/catalog', tags=['catalog'])

@router.get('/products')
async def get_products():
    return await request_service(
        method='GET',
        url=f"{settings.catalog_service_url}/products",
    )

@router.get('/products/{id}')
async def get_product(id: UUID):
    return await request_service(
        method='GET',
        url=f"{settings.catalog_service_url}/product/{id}",
    )

@router.post('/products', status_code=status.HTTP_201_CREATED)
async def create_product(payload: ProductCreate):
    return await request_service(
        method='POST',
        url=f"{settings.catalog_service_url}/product",
        json_body=payload.model_dump(),
    )
