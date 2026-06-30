"""Reads MySQL schema - no Redis, simple version."""
from sqlalchemy import text
from app.core.database import engine
from app.core.config import settings


async def get_schema_context(question=None) -> str:
    async with engine.connect() as conn:
        tables = (await conn.execute(text(
            "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = :db ORDER BY TABLE_NAME"),
            {"db": settings.MYSQL_DB})).fetchall()
        parts = []
        for (tname,) in tables:
            cols = (await conn.execute(text(
                "SELECT COLUMN_NAME, COLUMN_TYPE FROM information_schema.COLUMNS "
                "WHERE TABLE_SCHEMA = :db AND TABLE_NAME = :t ORDER BY ORDINAL_POSITION"),
                {"db": settings.MYSQL_DB, "t": tname})).fetchall()
            col_lines = [f"  {c} {ct}" for c, ct in cols]
            parts.append(f"Table: {tname}\n" + "\n".join(col_lines))
    return "\n\n".join(parts)
