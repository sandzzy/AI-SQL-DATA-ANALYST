import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import get_current_user
from app.schemas.schemas import DashboardCreate, DashboardResponse
from app.crud.dashboard import create_dashboard, get_dashboard, get_user_dashboards, update_dashboard, delete_dashboard

router = APIRouter()

@router.get("/", response_model=list[DashboardResponse])
async def list_dashboards(db=Depends(get_db), user=Depends(get_current_user)):
    return await get_user_dashboards(db, user.id)

@router.post("/", response_model=DashboardResponse, status_code=201)
async def create(payload: DashboardCreate, db=Depends(get_db), user=Depends(get_current_user)):
    return await create_dashboard(db, user.id, payload.dashboard_name, json.dumps(payload.dashboard_json))

@router.get("/{did}", response_model=DashboardResponse)
async def get_one(did: int, db=Depends(get_db), user=Depends(get_current_user)):
    d = await get_dashboard(db, did, user.id)
    if not d: raise HTTPException(404, "Dashboard not found")
    return d

@router.put("/{did}", response_model=DashboardResponse)
async def update(did: int, payload: DashboardCreate, db=Depends(get_db), user=Depends(get_current_user)):
    d = await get_dashboard(db, did, user.id)
    if not d: raise HTTPException(404, "Dashboard not found")
    return await update_dashboard(db, did, payload.dashboard_name, json.dumps(payload.dashboard_json))

@router.delete("/{did}", status_code=204)
async def delete(did: int, db=Depends(get_db), user=Depends(get_current_user)):
    await delete_dashboard(db, did, user.id)
