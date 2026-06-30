import json
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.query_history import SavedDashboard

def _parse(d):
    try: d.dashboard_json = json.loads(d.dashboard_json)
    except: pass
    return d

async def create_dashboard(db, user_id, name, json_str):
    d = SavedDashboard(user_id=user_id, dashboard_name=name, dashboard_json=json_str)
    db.add(d); await db.flush(); await db.refresh(d); return _parse(d)

async def get_user_dashboards(db, user_id) -> List[SavedDashboard]:
    r = await db.execute(select(SavedDashboard).where(SavedDashboard.user_id == user_id).order_by(SavedDashboard.updated_at.desc()))
    return [_parse(d) for d in r.scalars().all()]

async def get_dashboard(db, did, user_id) -> Optional[SavedDashboard]:
    r = await db.execute(select(SavedDashboard).where(SavedDashboard.id == did, SavedDashboard.user_id == user_id))
    d = r.scalar_one_or_none()
    return _parse(d) if d else None

async def update_dashboard(db, did, name, json_str):
    r = await db.execute(select(SavedDashboard).where(SavedDashboard.id == did))
    d = r.scalar_one_or_none()
    if d: d.dashboard_name = name; d.dashboard_json = json_str; await db.flush()
    return _parse(d) if d else None

async def delete_dashboard(db, did, user_id):
    r = await db.execute(select(SavedDashboard).where(SavedDashboard.id == did, SavedDashboard.user_id == user_id))
    d = r.scalar_one_or_none()
    if d: await db.delete(d)
