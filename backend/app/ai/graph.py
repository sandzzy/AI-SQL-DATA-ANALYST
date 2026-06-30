from __future__ import annotations
import json, re, time
from typing import Any, Dict, List, Optional, TypedDict
from langgraph.graph import END, StateGraph
from langchain_core.messages import HumanMessage, SystemMessage
from app.ai.llm import get_llm
from app.ai.schema_reader import get_schema_context
from app.ai.sql_validator import SQLValidator
from app.core.logger import logger

class AgentState(TypedDict):
    question: str; schema_context: str; sql: str
    validation_result: dict; columns: List[str]; rows: List[List[Any]]
    row_count: int; execution_time_ms: float
    chart_config: Optional[dict]; insights: str
    error: Optional[str]; include_chart: bool; include_insights: bool

async def plan_query_node(state): return state

async def read_schema_node(state):
    schema = await get_schema_context(state["question"])
    return {**state, "schema_context": schema}

async def generate_sql_node(state):
    llm = get_llm()
    system = f"""You are an expert MySQL SQL generator.
Given the schema and question, output ONE valid MySQL SELECT query.
RULES: Only SELECT/WITH/SHOW/DESCRIBE/EXPLAIN. No write operations.
Use exact table/column names from schema. Add LIMIT 500 if needed.
Output ONLY raw SQL — no markdown, no backticks, no explanation.

DATABASE SCHEMA:
{state["schema_context"]}"""
    resp = await llm.ainvoke([SystemMessage(content=system), HumanMessage(content=state["question"])])
    sql = resp.content.strip().rstrip(";")
    logger.info(f"SQL generated: {sql[:120]}")
    return {**state, "sql": sql}

async def validate_sql_node(state):
    result = SQLValidator.validate(state["sql"])
    if not result["is_valid"]: logger.warning(f"Validation failed: {result["reason"]}")
    return {**state, "validation_result": result}

async def execute_query_node(state):
    if not state["validation_result"].get("is_valid"):
        return {**state, "error": state["validation_result"].get("reason", "Invalid SQL"),
                "rows": [], "columns": [], "row_count": 0, "execution_time_ms": 0}
    from app.core.database import engine
    from sqlalchemy import text
    try:
        start = time.monotonic()
        async with engine.connect() as conn:
            result = await conn.execute(text(state["sql"]))
            columns = list(result.keys())
            rows = [list(row) for row in result.fetchall()]
        elapsed = (time.monotonic() - start) * 1000
        return {**state, "columns": columns, "rows": rows, "row_count": len(rows),
                "execution_time_ms": round(elapsed, 2), "error": None}
    except Exception as exc:
        logger.error(f"Query error: {exc}")
        return {**state, "error": str(exc), "rows": [], "columns": [], "row_count": 0, "execution_time_ms": 0}

async def analyze_results_node(state):
    rows = state["rows"][:500]
    safe = []
    for row in rows:
        safe_row = []
        for cell in row:
            if hasattr(cell, "isoformat"): safe_row.append(cell.isoformat())
            elif isinstance(cell, (int, float, str, bool, type(None))): safe_row.append(cell)
            else: safe_row.append(str(cell))
        safe.append(safe_row)
    return {**state, "rows": safe}

async def generate_chart_node(state):
    if not state.get("include_chart") or state.get("error") or not state["rows"]:
        return {**state, "chart_config": None}
    llm = get_llm()
    preview = {"columns": state["columns"], "rows": state["rows"][:10], "row_count": state["row_count"]}
    prompt = f"""Based on this query result, produce a JSON chart config for Recharts.
Question: {state["question"]}
Data: {json.dumps(preview)}
Respond ONLY with valid JSON:
{{"type":"bar|line|pie|scatter|area","xKey":"<x column>","yKey":"<y column>","title":"<title>","description":"<one sentence>"}}
If not suitable for a chart: {{"type":"table"}}"""
    resp = await llm.ainvoke([HumanMessage(content=prompt)])
    try:
        clean = re.sub(r"```(?:json)?|```", "", resp.content).strip()
        chart = json.loads(clean)
    except:
        chart = {"type": "table"}
    return {**state, "chart_config": chart}

async def generate_insights_node(state):
    if not state.get("include_insights") or state.get("error") or not state["rows"]:
        return {**state, "insights": ""}
    llm = get_llm()
    preview = {"columns": state["columns"], "rows": state["rows"][:20], "row_count": state["row_count"]}
    prompt = f"""You are a senior business analyst. Analyze this query result and give concise insights.
Question: {state["question"]}
SQL: {state["sql"]}
Results ({state["row_count"]} rows): {json.dumps(preview)}
Provide 3-5 bullet points: key findings, trends, anomalies, recommendations."""
    resp = await llm.ainvoke([HumanMessage(content=prompt)])
    return {**state, "insights": resp.content.strip()}

def build_graph():
    g = StateGraph(AgentState)
    for name, fn in [
        ("plan_query", plan_query_node), ("read_schema", read_schema_node),
        ("generate_sql", generate_sql_node), ("validate_sql", validate_sql_node),
        ("execute_query", execute_query_node), ("analyze_results", analyze_results_node),
        ("generate_chart", generate_chart_node), ("generate_insights", generate_insights_node),
    ]: g.add_node(name, fn)
    g.set_entry_point("plan_query")
    g.add_edge("plan_query", "read_schema"); g.add_edge("read_schema", "generate_sql")
    g.add_edge("generate_sql", "validate_sql"); g.add_edge("validate_sql", "execute_query")
    g.add_edge("execute_query", "analyze_results"); g.add_edge("analyze_results", "generate_chart")
    g.add_edge("generate_chart", "generate_insights"); g.add_edge("generate_insights", END)
    return g.compile()

_graph = None
def get_graph():
    global _graph
    if _graph is None: _graph = build_graph()
    return _graph

async def run_nl_query(question: str, include_chart=True, include_insights=True) -> AgentState:
    return await get_graph().ainvoke({
        "question": question, "schema_context": "", "sql": "",
        "validation_result": {}, "columns": [], "rows": [],
        "row_count": 0, "execution_time_ms": 0.0,
        "chart_config": None, "insights": "", "error": None,
        "include_chart": include_chart, "include_insights": include_insights,
    })
