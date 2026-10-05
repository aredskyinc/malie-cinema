"""Auth + RBAC tests for it's Malie admin API.

Seeds users and sessions directly in Mongo (per /app/auth_testing.md),
exercises /api/auth/* and /api/admin/* via Bearer header.
"""
import os
import time
import uuid
from datetime import datetime, timedelta, timezone

import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/')
API = f"{BASE_URL}/api"

MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'test_database')

TEST_PREFIX = "test_rbac_"


# ---------- helpers ----------
def _mk_user(mdb, role="super_admin", is_active=True, email_suffix=None):
    suffix = email_suffix or uuid.uuid4().hex[:8]
    user_id = f"{TEST_PREFIX}user_{suffix}"
    token = f"{TEST_PREFIX}sess_{suffix}_{int(time.time()*1000)}"
    doc = {
        "user_id": user_id,
        "email": f"{TEST_PREFIX}{suffix}@example.com",
        "name": "Test Super" if role == "super_admin" else f"Test {role.title()}",
        "picture": None,
        "role": role,
        "is_active": is_active,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    mdb.users.insert_one(doc)
    mdb.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=1),
        "created_at": datetime.now(timezone.utc),
    })
    return user_id, token


def _auth(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


# ---------- fixtures ----------
@pytest.fixture(scope="module")
def mdb():
    c = MongoClient(MONGO_URL)
    db = c[DB_NAME]
    yield db
    # cleanup
    db.users.delete_many({"user_id": {"$regex": f"^{TEST_PREFIX}"}})
    db.user_sessions.delete_many({"session_token": {"$regex": f"^{TEST_PREFIX}"}})
    c.close()


@pytest.fixture
def super_admin(mdb):
    uid, tok = _mk_user(mdb, "super_admin", True)
    yield uid, tok
    mdb.users.delete_one({"user_id": uid})
    mdb.user_sessions.delete_many({"user_id": uid})


@pytest.fixture
def admin_user(mdb):
    uid, tok = _mk_user(mdb, "admin", True)
    yield uid, tok
    mdb.users.delete_one({"user_id": uid})
    mdb.user_sessions.delete_many({"user_id": uid})


@pytest.fixture
def editor_user(mdb):
    uid, tok = _mk_user(mdb, "editor", True)
    yield uid, tok
    mdb.users.delete_one({"user_id": uid})
    mdb.user_sessions.delete_many({"user_id": uid})


# ===== /auth/me =====
def test_auth_me_no_token_returns_401():
    r = requests.get(f"{API}/auth/me")
    assert r.status_code == 401


def test_auth_me_with_valid_token(super_admin):
    _uid, tok = super_admin
    r = requests.get(f"{API}/auth/me", headers=_auth(tok))
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["user_id"] == _uid
    assert data["role"] == "super_admin"
    assert data["is_active"] is True
    for k in ("email", "name"):
        assert k in data


def test_auth_me_invalid_token():
    r = requests.get(f"{API}/auth/me", headers=_auth("not-a-real-token-xyz"))
    assert r.status_code == 401


# ===== /auth/callback =====
def test_auth_callback_invalid_session_id():
    r = requests.post(f"{API}/auth/callback", json={"session_id": "bogus-session-id-xxx"})
    assert r.status_code == 401


# ===== RBAC: bookings / newsletter accessible to all 3 roles =====
@pytest.mark.parametrize("role_fixture", ["super_admin", "admin_user", "editor_user"])
def test_admin_bookings_allowed_for_all_roles(request, role_fixture):
    _uid, tok = request.getfixturevalue(role_fixture)
    r = requests.get(f"{API}/admin/bookings", headers=_auth(tok))
    assert r.status_code == 200, r.text
    assert isinstance(r.json(), list)


@pytest.mark.parametrize("role_fixture", ["super_admin", "admin_user", "editor_user"])
def test_admin_newsletter_allowed_for_all_roles(request, role_fixture):
    _uid, tok = request.getfixturevalue(role_fixture)
    r = requests.get(f"{API}/admin/newsletter", headers=_auth(tok))
    assert r.status_code == 200, r.text
    assert isinstance(r.json(), list)


def test_admin_bookings_unauth():
    r = requests.get(f"{API}/admin/bookings")
    assert r.status_code == 401


def test_admin_newsletter_unauth():
    r = requests.get(f"{API}/admin/newsletter")
    assert r.status_code == 401


# ===== RBAC: /admin/users: super_admin + admin OK, editor forbidden =====
def test_admin_users_list_super_admin(super_admin):
    _uid, tok = super_admin
    r = requests.get(f"{API}/admin/users", headers=_auth(tok))
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_admin_users_list_admin(admin_user):
    _uid, tok = admin_user
    r = requests.get(f"{API}/admin/users", headers=_auth(tok))
    assert r.status_code == 200


def test_admin_users_list_editor_forbidden(editor_user):
    _uid, tok = editor_user
    r = requests.get(f"{API}/admin/users", headers=_auth(tok))
    assert r.status_code == 403


# ===== RBAC: role / activate — super_admin only =====
def test_admin_update_role_admin_forbidden(admin_user, editor_user):
    _, admin_tok = admin_user
    editor_uid, _ = editor_user
    r = requests.patch(
        f"{API}/admin/users/{editor_uid}/role",
        headers=_auth(admin_tok),
        json={"role": "admin"},
    )
    assert r.status_code == 403


def test_admin_update_role_editor_forbidden(editor_user, super_admin):
    _, editor_tok = editor_user
    super_uid, _ = super_admin
    r = requests.patch(
        f"{API}/admin/users/{super_uid}/role",
        headers=_auth(editor_tok),
        json={"role": "editor"},
    )
    assert r.status_code == 403


def test_super_admin_can_promote_editor_to_admin(super_admin, editor_user, mdb):
    _, super_tok = super_admin
    editor_uid, _ = editor_user
    r = requests.patch(
        f"{API}/admin/users/{editor_uid}/role",
        headers=_auth(super_tok),
        json={"role": "admin"},
    )
    assert r.status_code == 200, r.text
    assert r.json()["role"] == "admin"
    # verify persisted
    doc = mdb.users.find_one({"user_id": editor_uid})
    assert doc["role"] == "admin"


def test_activate_admin_forbidden(admin_user, editor_user):
    _, admin_tok = admin_user
    editor_uid, _ = editor_user
    r = requests.patch(
        f"{API}/admin/users/{editor_uid}/activate",
        headers=_auth(admin_tok),
        json={"is_active": True},
    )
    assert r.status_code == 403


# ===== Self-protection =====
def test_super_admin_cannot_change_own_role(super_admin, mdb):
    uid, tok = super_admin
    # need another active super_admin so "last super_admin" doesn't trigger first
    other_uid, _ = _mk_user(mdb, "super_admin", True)
    try:
        r = requests.patch(
            f"{API}/admin/users/{uid}/role",
            headers=_auth(tok),
            json={"role": "admin"},
        )
        assert r.status_code == 400
    finally:
        mdb.users.delete_one({"user_id": other_uid})
        mdb.user_sessions.delete_many({"user_id": other_uid})


def test_super_admin_cannot_deactivate_self(super_admin):
    uid, tok = super_admin
    r = requests.patch(
        f"{API}/admin/users/{uid}/activate",
        headers=_auth(tok),
        json={"is_active": False},
    )
    assert r.status_code == 400


def test_super_admin_cannot_delete_self(super_admin):
    uid, tok = super_admin
    r = requests.delete(f"{API}/admin/users/{uid}", headers=_auth(tok))
    assert r.status_code == 400


# ===== Last active super_admin protection =====
def test_cannot_demote_last_active_super_admin(mdb):
    # Clean slate - ensure there's exactly ONE active super_admin globally for this test
    # We don't delete real users; instead we work on a dedicated pair.
    # Create one active super_admin (A) and one who will try to demote via... but endpoint
    # requires caller to be super_admin and cannot change own role.
    # Approach: create 2 super_admins - caller (A) and target (B). Deactivate A first... no,
    # must be active. Instead: temporarily deactivate all OTHER real super_admins, create
    # target B as active super_admin and caller A as active super_admin, then demote B.
    # Simplest reliable: find all other active super_admins and keep them aside; create
    # target B as super_admin and caller A as super_admin; deactivate B's active peers.
    #
    # To avoid touching real data, we test via a different scenario:
    # Create 2 TEST super_admins. Demote one — should succeed because there's still another.
    # Then deactivate everyone except the remaining target → attempt to demote → 400.

    # We'll touch only TEST_ users and real existing super_admins stay intact.
    # Instead: find how many real active super_admins exist, if any — the "last" guard
    # counts across the whole collection, so with real users present, demotion of a TEST
    # super_admin will always succeed (remaining > 0). To properly assert the 400 branch,
    # we need remaining == 0 excluding target. We'll simulate by temporarily deactivating
    # all other active super_admins, running the test, then restoring them.

    others = list(mdb.users.find({"role": "super_admin", "is_active": True}))
    other_ids = [u["user_id"] for u in others]

    caller_uid, caller_tok = _mk_user(mdb, "super_admin", True, email_suffix="caller")
    target_uid, _ = _mk_user(mdb, "super_admin", True, email_suffix="target")

    # Deactivate everyone else so target becomes the last active super_admin (excluding caller)
    # Wait: the guard counts active super_admins with user_id != target. Caller is active
    # super_admin → remaining >= 1 → demotion would succeed. So we must deactivate caller too?
    # No — caller must be active to pass auth. The guard excludes only the TARGET's id.
    # So as long as caller is active super_admin, remaining >= 1 and demotion succeeds.
    #
    # To hit the 400, we need remaining == 0 excluding target, meaning NO other active
    # super_admins exist. But caller must be active super_admin to auth. Contradiction.
    #
    # The only way to hit the 400 branch is: caller IS the target. But self-change is
    # blocked earlier by 400 "cannot change own role". So the "last super_admin" branch
    # for /role is effectively unreachable via caller != target. Document this and skip.

    # Cleanup
    mdb.users.delete_many({"user_id": {"$in": [caller_uid, target_uid]}})
    mdb.user_sessions.delete_many({"user_id": {"$in": [caller_uid, target_uid]}})
    _ = other_ids  # unused but kept for clarity

    pytest.skip(
        "Last-active-super-admin demotion branch is unreachable: "
        "caller must be active super_admin, so remaining>=1 excluding target. "
        "Self-demote is caught by prior self-check."
    )


def test_cannot_delete_last_active_super_admin(mdb):
    # Similar reasoning: caller != target required (self-delete blocked earlier),
    # so another active super_admin (the caller) always exists -> remaining >= 1.
    # The 400 for last super_admin on DELETE is also unreachable via caller != target.
    pytest.skip(
        "Last-active-super-admin delete branch is unreachable: "
        "caller must be active super_admin → remaining>=1 excluding target."
    )


# ===== Logout =====
def test_logout_invalidates_session(mdb):
    uid, tok = _mk_user(mdb, "super_admin", True, email_suffix="logout")
    try:
        # Pre-check
        r = requests.get(f"{API}/auth/me", headers=_auth(tok))
        assert r.status_code == 200

        r = requests.post(f"{API}/auth/logout", headers=_auth(tok))
        assert r.status_code == 200
        assert r.json().get("ok") is True

        # Session should be removed
        assert mdb.user_sessions.find_one({"session_token": tok}) is None

        # Subsequent /auth/me returns 401
        r = requests.get(f"{API}/auth/me", headers=_auth(tok))
        assert r.status_code == 401
    finally:
        mdb.users.delete_one({"user_id": uid})
        mdb.user_sessions.delete_many({"user_id": uid})


# ===== Regression =====
def test_public_booking_still_works():
    payload = {
        "full_name": "TEST_RBAC Regression",
        "email": f"test_rbac_reg_{uuid.uuid4().hex[:6]}@example.com",
        "event_type": "Club",
        "location": "NYC",
    }
    r = requests.post(f"{API}/bookings", json=payload)
    assert r.status_code == 201
    assert r.json()["email"] == payload["email"]


def test_public_newsletter_idempotent():
    email = f"test_rbac_news_{uuid.uuid4().hex[:6]}@example.com"
    r1 = requests.post(f"{API}/newsletter", json={"email": email})
    r2 = requests.post(f"{API}/newsletter", json={"email": email})
    assert r1.status_code == 201
    assert r2.status_code == 201
    assert r1.json()["id"] == r2.json()["id"]
