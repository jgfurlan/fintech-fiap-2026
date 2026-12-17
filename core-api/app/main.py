from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware

import httpx
import os
from dotenv import load_dotenv

from app.models.api import (
    Balance,
    BalanceResponse,
    HealthResponse,
    RootResponse,
    SupabaseHealth,
    Transaction,
    TransactionsResponse,
    UserResponse,
)

load_dotenv()

app = FastAPI(title="Fintech FIAP 2026 — Core API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPABASE_URL = os.environ.get("SUPABASE_URL", "http://placeholder")
SUPABASE_ANON_KEY = os.environ.get("SUPABASE_ANON_KEY", "placeholder")
SUPABASE_REST_URL = f"{SUPABASE_URL}/rest/v1"


async def get_user(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(401, "Missing Authorization header")
    token = authorization.removeprefix("Bearer ")
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{SUPABASE_URL}/auth/v1/user",
                headers={
                    "apikey": SUPABASE_ANON_KEY,
                    "Authorization": f"Bearer {token}",
                },
                timeout=10.0,
            )
        if resp.status_code != 200:
            raise HTTPException(
                401, f"Invalid token (Supabase returned {resp.status_code})"
            )
        return resp.json()
    except httpx.HTTPStatusError as e:
        raise HTTPException(401, f"Invalid token: {e.response.text}")
    except httpx.RequestError as e:
        raise HTTPException(401, f"Invalid token: auth service unreachable ({type(e).__name__})")


@app.get("/api/health", response_model=HealthResponse)
async def health():
    supabase_ok = False
    error = None
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{SUPABASE_URL}/auth/v1/health",
                headers={"apikey": SUPABASE_ANON_KEY},
                timeout=5.0,
            )
            supabase_ok = resp.status_code == 200
    except Exception as e:
        error = str(e)

    return HealthResponse(
        status="ok",
        supabase=SupabaseHealth(
            reachable=supabase_ok,
            error=error,
            url_configured=SUPABASE_URL != "http://placeholder",
        ),
    )


@app.get("/api", response_model=RootResponse)
async def root():
    return RootResponse(message="Fintech FIAP 2026 Core API", version="0.1.0")


@app.get("/api/me", response_model=UserResponse)
async def me(user: dict = Depends(get_user)):
    return UserResponse(email=user.get("email"), id=user.get("id"))


async def fetch_user_rows(table: str, authorization: str, params: dict) -> list:
    # Supabase row-level security answers for the caller's token, which the
    # user object returned by get_user does not carry.
    token = authorization.removeprefix("Bearer ")
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{SUPABASE_REST_URL}/{table}",
                headers={
                    "apikey": SUPABASE_ANON_KEY,
                    "Authorization": f"Bearer {token}",
                },
                params=params,
                timeout=10.0,
            )
    except httpx.RequestError as e:
        raise HTTPException(502, f"Supabase unreachable ({type(e).__name__})")
    if resp.status_code != 200:
        raise HTTPException(502, f"Failed to fetch {table} (Supabase returned {resp.status_code})")
    return resp.json()


@app.get("/api/transactions", response_model=TransactionsResponse)
async def transactions(user: dict = Depends(get_user), authorization: str = Header(None)):
    rows = await fetch_user_rows(
        "transactions",
        authorization,
        {"user_id": f"eq.{user.get('id')}", "order": "created_at.desc", "limit": "50"},
    )
    return TransactionsResponse(transactions=[Transaction(**row) for row in rows])


@app.get("/api/balance", response_model=BalanceResponse)
async def balance(user: dict = Depends(get_user), authorization: str = Header(None)):
    rows = await fetch_user_rows(
        "wallets",
        authorization,
        {"user_id": f"eq.{user.get('id')}", "select": "id,available,currency"},
    )
    if not rows:
        raise HTTPException(404, "No wallet found for this user")
    wallet = rows[0]
    return BalanceResponse(
        balance=Balance(
            wallet_id=wallet["id"],
            available=wallet["available"],
            currency=wallet.get("currency", "BRL"),
        )
    )


# Imported last: the router imports get_user from this module.
from app.routers import agent as agent_router  # noqa: E402

app.include_router(agent_router.router)
