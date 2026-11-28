from uuid import UUID

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr
from starlette import status

from .config import settings

bearer_scheme = HTTPBearer(auto_error=False)

class CurrentUser(BaseModel):
    id: UUID
    email: EmailStr

def decode_access_token(token: str) -> CurrentUser:
    try:
        payload = jwt.decode(
            token,
            key=settings.jwt_secret.get_secret_value(),
            algorithms=[settings.jwt_algorithm],
        )
        return CurrentUser(
            id=UUID(payload['user_id']),
            email=payload['email'],
        )
    except (jwt.PyJWTError, KeyError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid token'
        )

def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme)
) -> CurrentUser:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Missing token'
        )

    return decode_access_token(credentials.credentials)
