from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    @field_validator("password")
    @classmethod
    def password_strength(cls, v):
        if not any(c.isupper() for c in v): raise ValueError("Need uppercase letter")
        if not any(c.isdigit() for c in v): raise ValueError("Need a digit")
        return v

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: int; name: str; email: str; role: str; is_active: bool; created_at: datetime
    model_config = {"from_attributes": True}

class ChatSessionCreate(BaseModel):
    title: str = "New Conversation"

class ChatSessionResponse(BaseModel):
    id: int; title: str; created_at: datetime
    model_config = {"from_attributes": True}

class SendMessageRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    session_id: int

class MessageResponse(BaseModel):
    id: int; role: str; content: str
    sql_query: Optional[str] = None
    chart_config: Optional[str] = None
    created_at: datetime
    model_config = {"from_attributes": True}

class NLQueryRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    include_chart: bool = True
    include_insights: bool = True

class QueryResult(BaseModel):
    question: str; sql: str; columns: List[str]
    rows: List[List[Any]]; row_count: int; execution_time_ms: float
    chart_config: Optional[dict] = None
    insights: Optional[str] = None

class QueryHistoryResponse(BaseModel):
    id: int; question: str; generated_sql: str
    execution_time_ms: Optional[float]; row_count: Optional[int]
    status: str; created_at: datetime
    model_config = {"from_attributes": True}

class UploadResponse(BaseModel):
    id: int; filename: str; table_name: str
    row_count: int; column_count: int
    columns: List[str]; preview: List[dict]

class DashboardCreate(BaseModel):
    dashboard_name: str = Field(min_length=1, max_length=255)
    dashboard_json: dict

class DashboardResponse(BaseModel):
    id: int; dashboard_name: str; dashboard_json: dict
    is_public: bool; created_at: datetime; updated_at: datetime
    model_config = {"from_attributes": True}
