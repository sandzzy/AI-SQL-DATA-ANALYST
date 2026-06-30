from fastapi import APIRouter, Depends
from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.query_history import QueryHistory

router = APIRouter()

@router.get("/stats")
async def my_stats(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    r = await db.execute(select(
        func.count(QueryHistory.id).label("total"),
        func.avg(QueryHistory.execution_time_ms).label("avg_ms"),
        func.sum(func.if_(QueryHistory.status == "success", 1, 0)).label("ok"),
        func.sum(func.if_(QueryHistory.status == "error", 1, 0)).label("err"),
    ).where(QueryHistory.user_id == user.id))
    row = r.one()
    return {"total_queries": row.total or 0, "avg_exec_ms": round(row.avg_ms or 0, 2),
            "successful": row.ok or 0, "errors": row.err or 0}

@router.get("/daily-usage")
async def daily_usage(days: int = 30, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    r = await db.execute(text(
        "SELECT DATE(created_at) as day, COUNT(*) as count FROM query_history "
        "WHERE user_id = :uid AND created_at >= DATE_SUB(NOW(), INTERVAL :days DAY) GROUP BY day ORDER BY day"),
        {"uid": user.id, "days": days})
    return [{"day": str(row.day), "count": row.count} for row in r.fetchall()]
