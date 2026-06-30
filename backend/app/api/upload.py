import io, re
from pathlib import Path
import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.config import settings
from app.core.database import engine, get_db
from app.core.security import get_current_user
from app.crud.upload import save_upload_record, get_user_uploads
from app.schemas.schemas import UploadResponse
from app.core.logger import logger

router = APIRouter()
ALLOWED = {".csv", ".xlsx", ".xls"}

def _san(name: str) -> str:
    n = re.sub(r"[^a-zA-Z0-9_]", "_", name).lower()
    return ("t_" + n if n[0].isdigit() else n)[:60]

def _mysql_type(dtype) -> str:
    d = str(dtype)
    if d == "object": return "TEXT"
    if "int" in d: return "BIGINT"
    if "float" in d: return "DOUBLE"
    if "datetime" in d: return "DATETIME"
    if d == "bool": return "TINYINT(1)"
    return "TEXT"

@router.post("/file", response_model=UploadResponse, status_code=201)
async def upload_file(file: UploadFile = File(...), db: AsyncSession = Depends(get_db),
                       current_user=Depends(get_current_user)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED: raise HTTPException(400, f"Unsupported type {ext}. Use CSV/XLSX.")
    raw = await file.read()
    if len(raw) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(413, f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB")
    try:
        df = pd.read_csv(io.BytesIO(raw)) if ext == ".csv" else pd.read_excel(io.BytesIO(raw), engine="openpyxl")
    except Exception as exc:
        raise HTTPException(422, f"Parse error: {exc}")
    df.columns = [_san(str(c)) for c in df.columns]
    df = df.where(pd.notnull(df), None)
    table = f"upload_{current_user.id}_{_san(Path(file.filename or "upload").stem)}"
    col_defs = ", ".join(f"`{c}` {_mysql_type(str(df[c].dtype))}" for c in df.columns)
    async with engine.begin() as conn:
        await conn.execute(text(f"CREATE TABLE IF NOT EXISTS `{table}` (id BIGINT AUTO_INCREMENT PRIMARY KEY, {col_defs})"))
    async with engine.begin() as conn:
        for i in range(0, len(df), 500):
            recs = df.iloc[i:i+500].to_dict(orient="records")
            if not recs: continue
            cols = ", ".join(f"`{k}`" for k in recs[0]); ph = ", ".join(f":{k}" for k in recs[0])
            await conn.execute(text(f"INSERT INTO `{table}` ({cols}) VALUES ({ph})"), recs)
    rec = await save_upload_record(db, current_user.id, file.filename or "upload",
                                   ext.lstrip("."), table, len(df), len(df.columns))
    logger.info(f"Uploaded {file.filename} -> {table} ({len(df)} rows)")
    return UploadResponse(id=rec.id, filename=file.filename or "upload", table_name=table,
                          row_count=len(df), column_count=len(df.columns),
                          columns=list(df.columns), preview=df.head(5).to_dict(orient="records"))

@router.get("/list")
async def list_uploads(db=Depends(get_db), user=Depends(get_current_user)):
    return await get_user_uploads(db, user.id)
