"""Backend API tests for it's Malie - bookings & newsletter"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://malie-cinema.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ===== Health =====
def test_root(client):
    r = client.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


def test_health(client):
    r = client.get(f"{API}/health")
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


# ===== Bookings =====
def test_create_booking_and_persist(client):
    payload = {
        "full_name": "TEST_Malie Tester",
        "email": f"test_{uuid.uuid4().hex[:8]}@example.com",
        "event_type": "Festival",
        "location": "Los Angeles",
        "budget": "$10k",
        "event_date": "2026-03-01",
        "details": "TEST booking"
    }
    r = client.post(f"{API}/bookings", json=payload)
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["full_name"] == payload["full_name"]
    assert data["email"] == payload["email"]
    assert "id" in data and len(data["id"]) > 0
    assert "_id" not in data
    assert data["status"] == "new"

    # Verify persistence via list
    rl = client.get(f"{API}/bookings")
    assert rl.status_code == 200
    items = rl.json()
    assert any(it["id"] == data["id"] for it in items)
    for it in items:
        assert "_id" not in it


def test_create_booking_invalid_email(client):
    r = client.post(f"{API}/bookings", json={
        "full_name": "TEST_bad",
        "email": "not-an-email",
        "event_type": "Club",
        "location": "NYC"
    })
    assert r.status_code == 422


def test_create_booking_missing_required(client):
    r = client.post(f"{API}/bookings", json={"full_name": "TEST_only"})
    assert r.status_code == 422


# ===== Newsletter =====
def test_newsletter_subscribe_idempotent(client):
    email = f"test_{uuid.uuid4().hex[:8]}@example.com"
    r1 = client.post(f"{API}/newsletter", json={"email": email, "source": "footer"})
    assert r1.status_code in (200, 201), r1.text
    d1 = r1.json()
    assert d1["email"] == email
    assert "_id" not in d1
    sub_id = d1["id"]

    # Second call - should return same subscriber (no duplicate)
    r2 = client.post(f"{API}/newsletter", json={"email": email, "source": "footer"})
    assert r2.status_code in (200, 201)
    d2 = r2.json()
    assert d2["id"] == sub_id

    # List
    rl = client.get(f"{API}/newsletter")
    assert rl.status_code == 200
    items = rl.json()
    matching = [i for i in items if i["email"] == email]
    assert len(matching) == 1
    for it in items:
        assert "_id" not in it


def test_newsletter_invalid_email(client):
    r = client.post(f"{API}/newsletter", json={"email": "bad"})
    assert r.status_code == 422
