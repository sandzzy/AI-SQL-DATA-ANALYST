from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User

async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    r = await db.execute(select(User).where(User.email == email))
    return r.scalar_one_or_none()

async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
    r = await db.execute(select(User).where(User.id == user_id))
    return r.scalar_one_or_none()

async def create_user(db: AsyncSession, name: str, email: str, hashed_pw: str, role: str = "user") -> User:
    u = User(name=name, email=email, password=hashed_pw, role=role)
    db.add(u); await db.flush(); await db.refresh(u)
    return u
