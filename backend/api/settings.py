from fastapi import APIRouter, Depends
from pydantic import BaseModel

from services import user_service
from api.auth import get_current_user

router = APIRouter(prefix="/api/settings", tags=["settings"])


class SettingsBody(BaseModel):
    settings: dict


@router.get("")
def get_settings(user: dict = Depends(get_current_user)):
    return user_service.get_user_settings(user["id"])


@router.put("")
def save_settings(body: SettingsBody, user: dict = Depends(get_current_user)):
    settings = user_service.save_user_settings(user["id"], body.settings)
    return {"settings": settings}
