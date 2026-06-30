from typing import List, Optional
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.chat import ChatSession, Message

async def create_session(db, user_id, title) -> ChatSession:
    s = ChatSession(user_id=user_id, title=title)
    db.add(s); await db.flush(); await db.refresh(s); return s

async def get_sessions(db: AsyncSession, user_id: int) -> List[ChatSession]:
    r = await db.execute(select(ChatSession).where(ChatSession.user_id == user_id).order_by(ChatSession.created_at.desc()))
    return r.scalars().all()

async def get_session(db, session_id, user_id) -> Optional[ChatSession]:
    r = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == user_id))
    return r.scalar_one_or_none()

async def delete_session(db, session_id):
    r = await db.execute(select(ChatSession).where(ChatSession.id == session_id))
    s = r.scalar_one_or_none()
    if s: await db.delete(s)

async def add_message(db, session_id, role, content, sql_query=None, chart_config=None) -> Message:
    m = Message(chat_session_id=session_id, role=role, content=content, sql_query=sql_query, chart_config=chart_config)
    db.add(m); await db.flush(); await db.refresh(m); return m

async def get_messages(db, session_id) -> List[Message]:
    r = await db.execute(select(Message).where(Message.chat_session_id == session_id).order_by(Message.created_at))
    return r.scalars().all()

async def update_session_title(db, session_id, title):
    await db.execute(update(ChatSession).where(ChatSession.id == session_id).values(title=title))
