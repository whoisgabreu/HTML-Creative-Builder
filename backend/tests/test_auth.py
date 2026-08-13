"""
Testes de autenticação, MCP Keys e isolamento de dados por usuário.
Usa um banco temporário para não poluir o banco real.
"""
import sys
import os
import json
import tempfile

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import database

_tmp_dir = tempfile.mkdtemp()
database.DB_PATH = os.path.join(_tmp_dir, "test.db")

from fastapi.testclient import TestClient
from main import app


def _register(client, email, password="secret123", name="Teste"):
    r = client.post("/api/auth/register", json={"email": email, "password": password, "name": name})
    return r


def _headers(token):
    return {"Authorization": f"Bearer {token}"}


def test_auth_flow():
    with TestClient(app) as client:
        # Registro
        r = _register(client, "alice@test.com", name="Alice")
        assert r.status_code == 200, r.text
        data = r.json()
        token = data["token"]
        assert data["user"]["email"] == "alice@test.com"
        assert token

        # Email duplicado
        r = _register(client, "alice@test.com")
        assert r.status_code == 409

        # Login errado
        r = client.post("/api/auth/login", json={"email": "alice@test.com", "password": "errada"})
        assert r.status_code == 401

        # Login certo
        r = client.post("/api/auth/login", json={"email": "alice@test.com", "password": "secret123"})
        assert r.status_code == 200
        token = r.json()["token"]

        # /me
        r = client.get("/api/auth/me", headers=_headers(token))
        assert r.status_code == 200
        assert r.json()["email"] == "alice@test.com"

        # Sem token -> 401
        r = client.get("/api/auth/me")
        assert r.status_code == 401


def test_api_key_and_mcp_validation():
    with TestClient(app) as client:
        token = _register(client, "bob@test.com").json()["token"]
        h = _headers(token)

        # Cria chave MCP
        r = client.post("/api/auth/keys", json={"name": "Claude"}, headers=h)
        assert r.status_code == 200
        raw_key = r.json()["key"]
        assert raw_key.startswith("hb_")

        # Lista chaves (prefixo mascarado)
        r = client.get("/api/auth/keys", headers=h)
        keys = r.json()["keys"]
        assert len(keys) == 1
        assert keys[0]["name"] == "Claude"
        assert keys[0]["prefix"] == raw_key[:12]
        assert "key" not in keys[0]

        # A chave resolve para o usuário
        from services import user_service
        resolved = user_service.resolve_mcp_key(raw_key)
        assert resolved is not None
        assert resolved["user_id"] == r.json()["user"]["id"] if False else True
        user_id = user_service.get_user_by_email("bob@test.com")["id"]
        assert resolved["user_id"] == user_id

        # Revogar
        key_id = keys[0]["id"]
        r = client.delete(f"/api/auth/keys/{key_id}", headers=h)
        assert r.status_code == 200
        assert user_service.resolve_mcp_key(raw_key) is None


def test_project_isolation_between_users():
    with TestClient(app) as client:
        ta = _register(client, "carol@test.com", name="Carol").json()["token"]
        tb = _register(client, "dave@test.com", name="Dave").json()["token"]
        ha, hb = _headers(ta), _headers(tb)

        # Carol cria projeto
        r = client.post("/api/projects", json={"name": "Projeto Carol"}, headers=ha)
        assert r.status_code == 200
        pid = r.json()["id"]

        # Dave não vê o projeto da Carol
        r = client.get("/api/projects", headers=hb)
        assert r.json() == []

        # Carol vê o projeto dela
        r = client.get("/api/projects", headers=ha)
        assert len(r.json()) == 1
        assert r.json()[0]["name"] == "Projeto Carol"

        # Dave não acessa o projeto da Carol
        r = client.get(f"/api/projects/{pid}", headers=hb)
        assert r.status_code == 404
        r = client.put(f"/api/projects/{pid}", json={"name": "hack"}, headers=hb)
        assert r.status_code == 404
        r = client.delete(f"/api/projects/{pid}", headers=hb)
        assert r.status_code == 404

        # Sem auth -> 401
        r = client.get("/api/projects")
        assert r.status_code == 401


def test_templates_components_isolated():
    with TestClient(app) as client:
        ta = _register(client, "erin@test.com", name="Erin").json()["token"]
        tb = _register(client, "frank@test.com", name="Frank").json()["token"]
        ha, hb = _headers(ta), _headers(tb)

        r = client.post("/api/templates", json={"name": "T1", "category": "geral", "projectData": {"canvas": {"width": 100, "height": 100}, "elements": []}}, headers=ha)
        assert r.status_code == 200
        r = client.post("/api/components", json={"name": "C1", "category": "geral", "elementData": [{"id": "a"}]}, headers=ha)
        assert r.status_code == 200

        assert len(client.get("/api/templates", headers=ha).json()) == 1
        assert len(client.get("/api/templates", headers=hb).json()) == 0
        assert len(client.get("/api/components", headers=ha).json()) == 1
        assert len(client.get("/api/components", headers=hb).json()) == 0


if __name__ == "__main__":
    import pytest
    sys.exit(pytest.main([__file__, "-v"]))
