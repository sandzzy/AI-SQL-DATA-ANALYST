"""Unit tests for Pydantic schemas."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../backend"))
import pytest
from pydantic import ValidationError
from app.schemas.schemas import RegisterRequest, LoginRequest, NLQueryRequest


def test_valid_register():
    r = RegisterRequest(name="Alice", email="alice@example.com", password="Secure123")
    assert r.name == "Alice"


def test_weak_password_no_uppercase():
    with pytest.raises(ValidationError):
        RegisterRequest(name="Bob", email="bob@example.com", password="nouppercase1")


def test_weak_password_no_digit():
    with pytest.raises(ValidationError):
        RegisterRequest(name="Bob", email="bob@example.com", password="NoDigitHere")


def test_invalid_email():
    with pytest.raises(ValidationError):
        RegisterRequest(name="Bob", email="not-an-email", password="Secure123")


def test_nl_query_min_length():
    with pytest.raises(ValidationError):
        NLQueryRequest(question="")


def test_nl_query_valid():
    r = NLQueryRequest(question="Show me top 10 customers by revenue", include_chart=True)
    assert r.include_chart is True
