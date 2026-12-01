from typing import Any

import httpx
from fastapi import HTTPException

def _upstream_error(response: httpx.Response) -> HTTPException:
    try:
        detail = response.json()
    except ValueError:
        detail = response.text

    return HTTPException(status_code=response.status_code, detail=detail)

async def request_service(
    method: str,
    url: str,
    json_body: Any | None = None,
    headers: dict | None = None,
) -> Any | None:
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.request(
                method=method,
                url=url,
                json=json_body,
                headers=headers,
            )
        except httpx.RequestError as e:
            raise HTTPException(
                status_code=503,
                detail=f"Error while requesting {url}: {str(e)}"
            )

    if response.status_code >= 400:
        raise _upstream_error(response)

    if response.status_code == 204 or not response.content:
        return None

    return response.json()
