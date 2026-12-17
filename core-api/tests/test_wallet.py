"""Intent: PR #14, a signed-in user reads their own transactions and balance."""

import pytest
from httpx import ASGITransport, AsyncClient

import app.main

SUPABASE = "https://test.supabase.co"
SIGNED_IN = {"Authorization": "Bearer user-token"}


@pytest.fixture(autouse=True)
def supabase(monkeypatch):
    monkeypatch.setattr(app.main, "SUPABASE_URL", SUPABASE)
    monkeypatch.setattr(app.main, "SUPABASE_REST_URL", f"{SUPABASE}/rest/v1")
    monkeypatch.setattr(app.main, "SUPABASE_ANON_KEY", "anon-key")


def answer_sign_in(httpx_mock):
    httpx_mock.add_response(
        url=f"{SUPABASE}/auth/v1/user",
        json={"id": "user-123", "email": "ana@example.com"},
    )


async def get(path, headers):
    transport = ASGITransport(app=app.main.app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        return await client.get(path, headers=headers)


@pytest.mark.asyncio
@pytest.mark.parametrize("path", ["/api/transactions", "/api/balance"])
async def test_requires_sign_in(path):
    response = await get(path, {})
    assert response.status_code == 401
    assert response.json() == {"detail": "Missing Authorization header"}


@pytest.mark.asyncio
async def test_transactions_are_read_with_the_callers_token(httpx_mock):
    answer_sign_in(httpx_mock)
    httpx_mock.add_response(
        url=f"{SUPABASE}/rest/v1/transactions?user_id=eq.user-123&order=created_at.desc&limit=50",
        match_headers={"Authorization": "Bearer user-token", "apikey": "anon-key"},
        json=[
            {
                "id": "tx-1",
                "amount": -50,
                "description": "Transfer out",
                "created_at": "2026-05-11T14:30:00Z",
            }
        ],
    )
    response = await get("/api/transactions", SIGNED_IN)
    assert response.status_code == 200
    assert response.json() == {
        "transactions": [
            {
                "id": "tx-1",
                "amount": -50.0,
                "currency": "BRL",
                "description": "Transfer out",
                "category": "other",
                "created_at": "2026-05-11T14:30:00Z",
            }
        ]
    }


@pytest.mark.asyncio
async def test_balance_is_read_with_the_callers_token(httpx_mock):
    answer_sign_in(httpx_mock)
    httpx_mock.add_response(
        url=f"{SUPABASE}/rest/v1/wallets?user_id=eq.user-123&select=id%2Cavailable%2Ccurrency",
        match_headers={"Authorization": "Bearer user-token", "apikey": "anon-key"},
        json=[{"id": "wallet-1", "available": 1250.5, "currency": "BRL"}],
    )
    response = await get("/api/balance", SIGNED_IN)
    assert response.status_code == 200
    assert response.json() == {
        "balance": {"wallet_id": "wallet-1", "available": 1250.5, "currency": "BRL"}
    }
