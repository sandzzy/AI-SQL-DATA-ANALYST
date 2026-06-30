from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import create_access_token, create_refresh_token, decode_token, get_current_user, hash_password, verify_password
from app.crud.user import create_user, get_user_by_email, get_user_by_id
from app.schemas.schemas import LoginRequest, RegisterRequest, TokenResponse, UserResponse

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=201)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    if await get_user_by_email(db, payload.email):
        raise HTTPException(409, "Email already registered")
    return await create_user(db, payload.name, payload.email, hash_password(payload.password))

@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    user = await get_user_by_email(db, payload.email)
    if not user or not verify_password(payload.password, user.password):
        raise HTTPException(401, "Invalid credentials")
    if not user.is_active:
        raise HTTPException(403, "Account inactive")
    return TokenResponse(access_token=create_access_token(str(user.id), user.role),
                         refresh_token=create_refresh_token(str(user.id)))

@router.post("/refresh", response_model=TokenResponse)
async def refresh(refresh_token: str, db: AsyncSession = Depends(get_db)):
    payload = decode_token(refresh_token)
    if payload.get("type") != "refresh":
        raise HTTPException(401, "Not a refresh token")
    user = await get_user_by_id(db, int(payload["sub"]))
    if not user: raise HTTPException(401, "User not found")
    return TokenResponse(access_token=create_access_token(str(user.id), user.role),
                         refresh_token=create_refresh_token(str(user.id)))

@router.get("/me", response_model=UserResponse)
async def me(current_user=Depends(get_current_user)):
    return current_user
