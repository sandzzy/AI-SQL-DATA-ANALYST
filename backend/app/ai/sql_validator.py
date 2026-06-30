import re
from typing import TypedDict

ALLOWED = re.compile(r"^\s*(SELECT|WITH|SHOW|DESCRIBE|DESC|EXPLAIN)\b", re.IGNORECASE)
BLOCKED  = re.compile(r"\b(DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE|CREATE|REPLACE|GRANT|REVOKE|EXEC|EXECUTE|CALL|LOAD|OUTFILE)\b", re.IGNORECASE)
INJECT   = re.compile(r"(;.*?(DROP|DELETE|UPDATE|INSERT)|--\s|/\*.*?\*/)", re.IGNORECASE | re.DOTALL)

class ValidationResult(TypedDict):
    is_valid: bool
    reason: str

class SQLValidator:
    @staticmethod
    def validate(sql: str) -> ValidationResult:
        if not sql or not sql.strip():
            return {"is_valid": False, "reason": "Empty SQL statement."}
        if not ALLOWED.match(sql):
            return {"is_valid": False, "reason": "Only SELECT/WITH/SHOW/DESCRIBE/EXPLAIN allowed."}
        m = BLOCKED.search(sql)
        if m:
            return {"is_valid": False, "reason": f"Blocked keyword: {m.group().upper()}"}
        if INJECT.search(sql):
            return {"is_valid": False, "reason": "Potential SQL injection detected."}
        return {"is_valid": True, "reason": "OK"}
