from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from starlette import status

from ...api_client import request_service
from ...auth import CurrentUser, get_current_user
from ...config import settings
from ...schemas import OrderCreate

router = APIRouter(prefix='/orders', tags=['orders'])

@router.get('')
async def get_orders(
    user: CurrentUser = Depends(get_current_user)
):
    orders = await request_service(
        method='GET',
        url=f"{settings.order_service_url}/orders",
    )

    if orders is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Orders not found')

    return [order for order in orders if order.get('user_id') == str(user.id)]

@router.get('/{order_id}')
async def get_order(
    order_id: UUID,
    user: CurrentUser = Depends(get_current_user)
):
    order = await request_service(
        method='GET',
        url=f"{settings.order_service_url}/orders/{order_id}",
    )

    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Order not found')

    if order.get('user_id') != str(user.id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Order not found')

    return order

@router.post('', status_code=status.HTTP_201_CREATED)
async def create_order(
    payload: OrderCreate,
    user: CurrentUser = Depends(get_current_user)
):
    body = {
        'user_id': str(user.id),
        'total_amount': 0,
        'items': [
            {
                'product_id': str(item.product_id),
                'quantity': item.quantity,
                'unit_price': 0,
            }
            for item in payload.items
        ],
    }

    return await request_service(
        method='POST',
        url=f"{settings.order_service_url}/orders",
        json_body=body,
    )
