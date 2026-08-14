"""
Testes do endpoint de configurações por usuário (/api/settings).
Usa um banco temporário para não poluir o banco real.
"""
import sys
import os
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import database

_tmp_dir = tempfile.mkdtemp()
database.DB_PATH = os.path.join(_tmp_dir, "test_settings.db")

from fastapi.testclient import TestClient
from main import app


def _register(client, email, password="secret123"):
    r = client.post("/api/auth/register", json={"email": email, "password": password, "name": "Teste"})
    assert r.status_code == 200, r.text
    return r.json()["token"]


def _headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_settings_flow():
    with TestClient(app) as client:
        token_a = _register(client, "a@test.com")
        token_b = _register(client, "b@test.com")

        # Sem settings salvo -> {}
        r = client.get("/api/settings", headers=_headers(token_a))
        assert r.status_code == 200
        assert r.json() == {}

        # Salva settings
        payload = {
            "settings": {
                "shortcuts": {"tool.move": "m", "undo": "ctrl+z"},
                "canvas": {"snapToGrid": True, "gridSize": 10},
            }
        }
        r = client.put("/api/settings", headers=_headers(token_a), json=payload)
        assert r.status_code == 200
        assert r.json()["settings"]["canvas"]["gridSize"] == 10

        # Busca de volta
        r = client.get("/api/settings", headers=_headers(token_a))
        assert r.status_code == 200
        data = r.json()
        assert data["shortcuts"]["undo"] == "ctrl+z"
        assert data["canvas"]["snapToGrid"] is True

        # Atualiza parcialmente (sobrescreve)
        r = client.put("/api/settings", headers=_headers(token_a), json={"settings": {"canvas": {"gridSize": 20}}})
        assert r.status_code == 200
        r = client.get("/api/settings", headers=_headers(token_a))
        assert r.json()["canvas"]["gridSize"] == 20

        # Isolamento: usuário B continua sem settings
        r = client.get("/api/settings", headers=_headers(token_b))
        assert r.status_code == 200
        assert r.json() == {}

        # Sem token -> 401
        r = client.get("/api/settings")
        assert r.status_code == 401
