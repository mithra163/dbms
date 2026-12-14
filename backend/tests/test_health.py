"""Tests for the backend health-check and root metadata endpoints."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_root_endpoint_returns_service_metadata() -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["health"] == "/api/v1/health"
    assert payload["docs"] == "/docs"


def test_health_endpoint_returns_connected_sqlite_status() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200

    body = response.json()
    assert body["success"] is True
    assert "timestamp" in body

    data = body["data"]
    assert data["status"] == "ok"
    assert data["database"]["status"] == "connected"
    assert data["database"]["dialect"] == "sqlite"
    assert data["ai"]["provider"] == "google-genai"
    assert isinstance(data["ai"]["configured"], bool)
