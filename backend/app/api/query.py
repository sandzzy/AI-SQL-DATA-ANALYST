from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import get_current_user
from app.ai.graph import run_nl_query
from app.crud.query_history import save_query_history, get_user_history
from app.schemas.schemas import NLQueryRequest, QueryResult, QueryHistoryResponse
from app.core.logger import logger

router = APIRouter()

@router.post("/run", response_model=QueryResult)
async def run_query(payload: NLQueryRequest, db: AsyncSession = Depends(get_db),
                    current_user=Depends(get_current_user)):
    logger.info(f"User {current_user.id}: {payload.question[:80]}")
    result = await run_nl_query(payload.question, payload.include_chart, payload.include_insights)
    await save_query_history(db, current_user.id, payload.question, result["sql"],
                              result["execution_time_ms"], result["row_count"],
                              "error" if result.get("error") else "success", result.get("error"))
    if result.get("error"):
        raise HTTPException(422, result["error"])
    return QueryResult(question=payload.question, sql=result["sql"],
                       columns=result["columns"], rows=result["rows"],
                       row_count=result["row_count"], execution_time_ms=result["execution_time_ms"],
                       chart_config=result.get("chart_config"), insights=result.get("insights"))

@router.get("/history", response_model=list[QueryHistoryResponse])
async def get_history(skip: int = 0, limit: int = 20,
                       db: AsyncSession = Depends(get_db), current_user=Depends(get_current_user)):
    return await get_user_history(db, current_user.id, skip, limit)

@router.post("/validate")
async def validate_sql(sql: str, current_user=Depends(get_current_user)):
    from app.ai.sql_validator import SQLValidator
    return SQLValidator.validate(sql)
