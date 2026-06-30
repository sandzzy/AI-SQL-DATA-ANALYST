from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.query_history import QueryHistory

async def save_query_history(db, user_id, question, sql, execution_time_ms, row_count, status, error_message=None):
    qh = QueryHistory(user_id=user_id, question=question, generated_sql=sql,
                      execution_time_ms=execution_time_ms, row_count=row_count,
                      status=status, error_message=error_message)
    db.add(qh); await db.flush(); return qh

async def get_user_history(db: AsyncSession, user_id: int, skip=0, limit=20) -> List[QueryHistory]:
    r = await db.execute(select(QueryHistory).where(QueryHistory.user_id == user_id)
                         .order_by(QueryHistory.created_at.desc()).offset(skip).limit(limit))
    return r.scalars().all()
