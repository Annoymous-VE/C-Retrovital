"""Core end-to-end API and service tests for Retrovital."""

from unittest.mock import patch
from uuid import uuid4

from app.integrations.payments.base import CheckoutSessionResult


def get_auth_headers(client, email: str, password: str) -> dict[str, str]:
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_check(client):
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_public_ebooks_and_articles_and_resources(client):
    ebooks = client.get("/api/v1/ebooks").json()
    assert len(ebooks) >= 8
    assert all(e["price_pence"] >= 199 and e["currency"] == "GBP" for e in ebooks)

    categories = client.get("/api/v1/articles/categories").json()
    assert {c["slug"] for c in categories} == {"mental-health", "education", "community"}

    mh_articles = client.get("/api/v1/articles?category=mental-health").json()
    assert len(mh_articles) >= 1
    assert all(a["category"]["slug"] == "mental-health" for a in mh_articles)

    resources = client.get("/api/v1/resources").json()
    assert len(resources) >= 3
    dl = client.get(f"/api/v1/resources/{resources[0]['id']}/download")
    assert dl.status_code == 200


def test_checkout_webhook_download_and_membership_flow(client):
    uid = uuid4().hex[:8]
    # Register a fresh test user
    email = f"testbuyer_{uid}@retrovital.demo"
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "password123", "full_name": "Test Buyer"},
    )
    headers = get_auth_headers(client, email, "password123")

    ebooks = client.get("/api/v1/ebooks").json()
    regular_ebook = next(e for e in ebooks if not e["is_early_access"])
    early_ebook = next(e for e in ebooks if e["is_early_access"])

    # Unpaid user cannot download e-books or member resources
    assert client.get(f"/api/v1/ebooks/{regular_ebook['id']}/download", headers=headers).status_code == 403
    assert client.get("/api/v1/membership/resources", headers=headers).status_code == 403

    # Create mixed checkout session (e-book + membership) with valid & invalid attribution
    session_id = f"cs_test_{uid}"
    fake_session = CheckoutSessionResult(
        session_id=session_id,
        checkout_url=f"https://checkout.stripe.com/c/pay/{session_id}",
    )
    with patch(
        "app.integrations.payments.stripe_provider.StripePaymentProvider.create_checkout_session",
        return_value=fake_session,
    ):
        checkout_resp = client.post(
            "/api/v1/checkout/session",
            headers=headers,
            json={
                "items": [
                    {"item_type": "ebook", "ebook_id": regular_ebook["id"], "quantity": 1},
                    {"item_type": "membership", "quantity": 1},
                ],
                "customer_name": "Test Buyer",
                "customer_email": email,
                "segment": "student",
                "postcode": "SW1A 1AA",
                "marketing_consent": True,
                "attribution": {
                    "utm_source": "newsletter",
                    "affiliate_code": "PARTNER10",
                },
            },
        )
    assert checkout_resp.status_code == 200
    data = checkout_resp.json()
    assert data["total_pence"] == regular_ebook["price_pence"] + 499
    assert data["session_id"] == session_id

    # Simulate verified Stripe webhook: checkout.session.completed
    event_payload = {
        "id": f"evt_completed_{uid}",
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "id": session_id,
                "payment_intent": f"pi_test_{uid}",
                "customer": f"cus_test_{uid}",
                "subscription": f"sub_test_{uid}",
            }
        },
    }
    with patch(
        "app.integrations.payments.stripe_provider.StripePaymentProvider.verify_webhook",
        return_value=event_payload,
    ):
        wh1 = client.post(
            "/api/v1/webhooks/stripe",
            headers={"Stripe-Signature": "t=1,v1=sig"},
            content=b"{}",
        )
        assert wh1.status_code == 200
        assert wh1.json()["status"] == "processed"

        # Duplicate event must be idempotently ignored
        wh2 = client.post(
            "/api/v1/webhooks/stripe",
            headers={"Stripe-Signature": "t=1,v1=sig"},
            content=b"{}",
        )
        assert wh2.status_code == 200
        assert wh2.json()["status"] == "duplicate_ignored"

    # Now user can download purchased e-book, early-access e-book, and member resources
    assert client.get(f"/api/v1/ebooks/{regular_ebook['id']}/download", headers=headers).status_code == 200
    assert client.get(f"/api/v1/ebooks/{early_ebook['id']}/download", headers=headers).status_code == 200
    member_res = client.get("/api/v1/membership/resources", headers=headers)
    assert member_res.status_code == 200
    assert len(member_res.json()) >= 3

    # Simulate subscription cancellation webhook
    cancel_event = {
        "id": f"evt_cancel_{uid}",
        "type": "customer.subscription.deleted",
        "data": {"object": {"id": f"sub_test_{uid}", "status": "canceled"}},
    }
    with patch(
        "app.integrations.payments.stripe_provider.StripePaymentProvider.verify_webhook",
        return_value=cancel_event,
    ):
        wh_cancel = client.post(
            "/api/v1/webhooks/stripe",
            headers={"Stripe-Signature": "t=1,v1=sig"},
            content=b"{}",
        )
        assert wh_cancel.status_code == 200

    # Member-only access is revoked after cancellation
    assert client.get("/api/v1/membership/resources", headers=headers).status_code == 403
    assert client.get(f"/api/v1/ebooks/{early_ebook['id']}/download", headers=headers).status_code == 403


def test_admin_authorization(client):
    member_headers = get_auth_headers(client, "member@retrovital.demo", "member1234")
    assert client.get("/api/v1/admin/orders", headers=member_headers).status_code == 403

    admin_headers = get_auth_headers(client, "admin@retrovital.demo", "retrovital-admin-demo")
    assert client.get("/api/v1/admin/orders", headers=admin_headers).status_code == 200


def test_demo_membership_subscribe(client):
    uid = uuid4().hex[:8]
    email = f"subuser_{uid}@retrovital.demo"
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "password123", "full_name": "Sub User"},
    )
    headers = get_auth_headers(client, email, "password123")

    sub_resp = client.post("/api/v1/membership/subscribe", headers=headers)
    assert sub_resp.status_code == 200
    assert sub_resp.json()["status"] == "active"

    status_resp = client.get("/api/v1/membership/status", headers=headers)
    assert status_resp.status_code == 200
    assert status_resp.json()["status"] == "active"
