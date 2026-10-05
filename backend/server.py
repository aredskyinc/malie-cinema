from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Cookie, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import httpx
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timedelta, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="it's Malie API")
api_router = APIRouter(prefix="/api")

EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
SESSION_DAYS = 7

Role = Literal["super_admin", "admin", "editor"]


# ===== Models =====
class BookingCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    event_type: str
    location: str
    budget: Optional[str] = None
    event_date: Optional[str] = None
    details: Optional[str] = None


class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    full_name: str
    email: str
    event_type: str
    location: str
    budget: Optional[str] = None
    event_date: Optional[str] = None
    details: Optional[str] = None
    status: str = "new"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class NewsletterCreate(BaseModel):
    email: EmailStr
    source: Optional[str] = "footer"


class NewsletterSubscriber(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    source: str = "footer"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    role: Role = "editor"
    is_active: bool = False
    created_at: str


class AuthCallbackBody(BaseModel):
    session_id: str


class RoleUpdate(BaseModel):
    role: Role


class ActivateUpdate(BaseModel):
    is_active: bool


# ===== Helpers =====
async def _get_token(request: Request, authorization: Optional[str] = None) -> Optional[str]:
    tok = request.cookies.get("session_token")
    if tok:
        return tok
    if authorization and authorization.lower().startswith("bearer "):
        return authorization.split(" ", 1)[1].strip()
    return None


async def get_current_user(
    request: Request,
    authorization: Optional[str] = Header(default=None),
) -> User:
    token = await _get_token(request, authorization)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")

    expires_at = session.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at and expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")

    user_doc = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    if not user_doc.get("is_active"):
        raise HTTPException(status_code=403, detail="Account not yet activated")
    return User(**user_doc)


def require_roles(*roles: Role):
    async def dep(user: User = Depends(get_current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return dep


# ===== Public routes =====
@api_router.get("/")
async def root():
    return {"message": "it's Malie API — Sound That Moves Culture"}


@api_router.get("/health")
async def health():
    return {"status": "ok", "ts": datetime.now(timezone.utc).isoformat()}


@api_router.post("/bookings", response_model=Booking, status_code=201)
async def create_booking(payload: BookingCreate):
    booking = Booking(**payload.model_dump())
    await db.bookings.insert_one(booking.model_dump())
    return booking


@api_router.post("/newsletter", response_model=NewsletterSubscriber, status_code=201)
async def subscribe_newsletter(payload: NewsletterCreate):
    existing = await db.newsletter.find_one({"email": payload.email}, {"_id": 0})
    if existing:
        return NewsletterSubscriber(**existing)
    sub = NewsletterSubscriber(**payload.model_dump())
    await db.newsletter.insert_one(sub.model_dump())
    return sub


# ===== Auth routes =====
@api_router.post("/auth/callback")
async def auth_callback(payload: AuthCallbackBody, response: Response):
    # Exchange session_id with Emergent Auth to get session_data
    async with httpx.AsyncClient(timeout=10) as hc:
        r = await hc.get(
            EMERGENT_SESSION_URL,
            headers={"X-Session-ID": payload.session_id},
        )
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired session_id")
    data = r.json()
    email = data["email"]
    name = data.get("name") or email
    picture = data.get("picture")
    session_token = data["session_token"]

    # Create/update user. First signup → super_admin + active. Else → editor + pending.
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": name, "picture": picture}},
        )
        user_doc = {**existing, "name": name, "picture": picture}
    else:
        total = await db.users.count_documents({})
        is_first = total == 0
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user_doc = {
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "role": "super_admin" if is_first else "editor",
            "is_active": True if is_first else False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(user_doc)

    # Store session (upsert on token)
    expires_at = datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)
    await db.user_sessions.update_one(
        {"session_token": session_token},
        {
            "$set": {
                "user_id": user_id,
                "session_token": session_token,
                "expires_at": expires_at,
                "created_at": datetime.now(timezone.utc),
            }
        },
        upsert=True,
    )

    # Set httpOnly cookie per playbook
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=SESSION_DAYS * 24 * 60 * 60,
    )

    return {
        "user": {
            "user_id": user_doc["user_id"],
            "email": user_doc["email"],
            "name": user_doc["name"],
            "picture": user_doc.get("picture"),
            "role": user_doc["role"],
            "is_active": user_doc["is_active"],
        },
        "pending_approval": not user_doc["is_active"],
    }


@api_router.get("/auth/me", response_model=User)
async def auth_me(user: User = Depends(get_current_user)):
    return user


@api_router.post("/auth/logout")
async def auth_logout(request: Request, response: Response, authorization: Optional[str] = Header(default=None)):
    token = await _get_token(request, authorization)
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie("session_token", path="/", samesite="none", secure=True)
    return {"ok": True}


# ===== Admin routes =====
@api_router.get("/admin/bookings", response_model=List[Booking])
async def admin_list_bookings(_: User = Depends(require_roles("super_admin", "admin", "editor")), limit: int = 500):
    items = await db.bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return items


@api_router.get("/admin/newsletter", response_model=List[NewsletterSubscriber])
async def admin_list_newsletter(_: User = Depends(require_roles("super_admin", "admin", "editor")), limit: int = 500):
    items = await db.newsletter.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return items


@api_router.get("/admin/users", response_model=List[User])
async def admin_list_users(_: User = Depends(require_roles("super_admin", "admin"))):
    items = await db.users.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return items


@api_router.patch("/admin/users/{user_id}/role", response_model=User)
async def admin_update_role(user_id: str, payload: RoleUpdate, current: User = Depends(require_roles("super_admin"))):
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target["user_id"] == current.user_id:
        raise HTTPException(status_code=400, detail="You cannot change your own role")
    if target.get("role") == "super_admin" and payload.role != "super_admin":
        # Prevent demoting the last super_admin
        remaining = await db.users.count_documents({"role": "super_admin", "is_active": True, "user_id": {"$ne": user_id}})
        if remaining == 0:
            raise HTTPException(status_code=400, detail="Cannot demote the last active super_admin")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": payload.role}})
    updated = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return User(**updated)


@api_router.patch("/admin/users/{user_id}/activate", response_model=User)
async def admin_toggle_active(user_id: str, payload: ActivateUpdate, current: User = Depends(require_roles("super_admin"))):
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target["user_id"] == current.user_id and not payload.is_active:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own account")
    await db.users.update_one({"user_id": user_id}, {"$set": {"is_active": payload.is_active}})
    updated = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return User(**updated)


@api_router.delete("/admin/users/{user_id}")
async def admin_delete_user(user_id: str, current: User = Depends(require_roles("super_admin"))):
    if user_id == current.user_id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")
    target = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.get("role") == "super_admin":
        remaining = await db.users.count_documents({"role": "super_admin", "is_active": True, "user_id": {"$ne": user_id}})
        if remaining == 0:
            raise HTTPException(status_code=400, detail="Cannot delete the last active super_admin")
    await db.users.delete_one({"user_id": user_id})
    await db.user_sessions.delete_many({"user_id": user_id})
    return {"ok": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
