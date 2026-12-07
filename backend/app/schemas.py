
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


# User Registration
class UserCreate(BaseModel):
    name: str = Field(
        min_length=3,
        max_length=50,
        pattern=r"^[A-Za-z ]+$"
    )
    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=20
    )


# User Response
class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    model_config = {"from_attributes": True}


# Login Token
class Token(BaseModel):
    access_token: str
    token_type: str


# Report Response
class ReportOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    description: str
    image_path: str
    latitude: float
    longitude: float
    status: str
    ai_result: Optional[dict] = None
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# Admin Status Update
class StatusUpdate(BaseModel):
    status: str = Field(
        pattern=r"^(Pending|Verified|Rejected|Resolved)$"
    )
