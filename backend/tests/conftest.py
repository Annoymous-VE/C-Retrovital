"""Pytest fixtures for Retrovital backend tests."""

from pathlib import Path
import sys

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app
from scripts.seed_demo_data import seed


@pytest.fixture(scope="session", autouse=True)
def seeded_db():
    """Ensure the demo database is seeded before tests run."""
    seed()


@pytest.fixture()
def client() -> TestClient:
    """Return a FastAPI TestClient."""
    return TestClient(app)
