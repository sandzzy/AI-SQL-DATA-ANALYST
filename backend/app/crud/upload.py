from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.query_history import UploadedFile

async def save_upload_record(db, user_id, filename, file_type, table_name, row_count, column_count):
    rec = UploadedFile(user_id=user_id, filename=filename, file_type=file_type,
                       table_name=table_name, row_count=row_count, column_count=column_count)
    db.add(rec); await db.flush(); await db.refresh(rec); return rec

async def get_user_uploads(db, user_id) -> List[UploadedFile]:
    r = await db.execute(select(UploadedFile).where(UploadedFile.user_id == user_id).order_by(UploadedFile.created_at.desc()))
    return r.scalars().all()
