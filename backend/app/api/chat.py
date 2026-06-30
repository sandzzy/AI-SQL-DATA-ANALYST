import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import get_current_user
from app.ai.graph import run_nl_query
from app.crud.chat import (create_session, get_sessions, get_session, delete_session,
                            add_message, get_messages, update_session_title)
from app.schemas.schemas import ChatSessionCreate, ChatSessionResponse, SendMessageRequest, MessageResponse

router = APIRouter()

@router.get("/sessions", response_model=list[ChatSessionResponse])
async def list_sessions(db=Depends(get_db), user=Depends(get_current_user)):
    return await get_sessions(db, user.id)

@router.post("/sessions", response_model=ChatSessionResponse, status_code=201)
async def new_session(payload: ChatSessionCreate, db=Depends(get_db), user=Depends(get_current_user)):
    return await create_session(db, user.id, payload.title)

@router.delete("/sessions/{sid}", status_code=204)
async def remove_session(sid: int, db=Depends(get_db), user=Depends(get_current_user)):
    s = await get_session(db, sid, user.id)
    if not s: raise HTTPException(404, "Session not found")
    await delete_session(db, sid)

@router.get("/sessions/{sid}/messages", response_model=list[MessageResponse])
async def list_messages(sid: int, db=Depends(get_db), user=Depends(get_current_user)):
    s = await get_session(db, sid, user.id)
    if not s: raise HTTPException(404, "Session not found")
    return await get_messages(db, sid)

@router.post("/send", response_model=MessageResponse)
async def send_message(payload: SendMessageRequest, db=Depends(get_db), user=Depends(get_current_user)):
    s = await get_session(db, payload.session_id, user.id)
    if not s: raise HTTPException(404, "Session not found")
    await add_message(db, payload.session_id, "user", payload.message)
    result = await run_nl_query(payload.message, include_chart=True, include_insights=True)
    if result.get("error"):
        content = f"Could not process that query: {result["error"]}"
        sql = result.get("sql", ""); chart = None
    else:
        content = f"Found **{result["row_count"]} rows** in {result["execution_time_ms"]:.1f}ms."
        if result.get("insights"): content += f"\n\n**Insights:**\n{result["insights"]}"
        sql = result["sql"]; chart = result.get("chart_config")
    msg = await add_message(db, payload.session_id, "assistant", content,
                            sql_query=sql, chart_config=json.dumps(chart) if chart else None)
    if s.title == "New Conversation":
        title = payload.message[:60] + ("..." if len(payload.message) > 60 else "")
        await update_session_title(db, payload.session_id, title)
    return msg
