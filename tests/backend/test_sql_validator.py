"""Unit tests for SQL validator — run with: pytest tests/"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../backend"))

from app.ai.sql_validator import SQLValidator


def test_select_allowed():
    r = SQLValidator.validate("SELECT * FROM customers")
    assert r["is_valid"] is True


def test_with_cte_allowed():
    r = SQLValidator.validate("WITH t AS (SELECT id FROM orders) SELECT * FROM t")
    assert r["is_valid"] is True


def test_drop_blocked():
    r = SQLValidator.validate("DROP TABLE customers")
    assert r["is_valid"] is False
    assert "DROP" in r["reason"]


def test_delete_blocked():
    r = SQLValidator.validate("DELETE FROM orders WHERE id = 1")
    assert r["is_valid"] is False


def test_insert_blocked():
    r = SQLValidator.validate("INSERT INTO customers (name) VALUES ('hacker')")
    assert r["is_valid"] is False


def test_update_blocked():
    r = SQLValidator.validate("UPDATE customers SET name='x' WHERE id=1")
    assert r["is_valid"] is False


def test_truncate_blocked():
    r = SQLValidator.validate("TRUNCATE TABLE orders")
    assert r["is_valid"] is False


def test_empty_sql_rejected():
    r = SQLValidator.validate("")
    assert r["is_valid"] is False


def test_show_allowed():
    r = SQLValidator.validate("SHOW TABLES")
    assert r["is_valid"] is True


def test_describe_allowed():
    r = SQLValidator.validate("DESCRIBE customers")
    assert r["is_valid"] is True
