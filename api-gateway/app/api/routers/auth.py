from fastapi import APIRouter
from starlette import status

from ...api_client import request_service
from ...config import settings
from ...schemas import LoginRequest, RegisterRequest

router = APIRouter(prefix='/auth', tags=['auth'])

@router.post('/register', status_code=status.HTTP_201_CREATED)
async def register_user(payload: RegisterRequest):
    return await request_service(
        method='POST',
        url=f"{settings.auth_service_url}/register",
        json_body=payload.model_dump(mode='json'),
    )

@router.post('/login')
async def login_user(payload: LoginRequest):
    return await request_service(
        method='POST',
        url=f"{settings.auth_service_url}/login",
        json_body=payload.model_dump(mode='json'),
    )
