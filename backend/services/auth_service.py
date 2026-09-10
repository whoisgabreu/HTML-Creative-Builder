import hashlib
import base64
import secrets
import time
import urllib.parse
from typing import Optional


def _sha256_b64(data: str) -> str:
    digest = hashlib.sha256(data.encode("ascii")).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


class AuthService:
    def __init__(self):
        self.clients: dict[str, dict] = {}
        self.codes: dict[str, dict] = {}
        self.tokens: dict[str, dict] = {}
        self.refresh_tokens: dict[str, dict] = {}
        self.server_origin: str = "http://localhost:8000"

    def set_origin(self, origin: str):
        self.server_origin = origin.rstrip("/")

    def add_static_token(self, token: str, client_id: str = "static") -> None:
        self.clients.setdefault(client_id, {
            "client_secret": None,
            "redirect_uris": [],
            "created_at": int(time.time()),
        })
        self.tokens[token] = {
            "client_id": client_id,
            "created_at": int(time.time()),
            "expires_at": 0,
        }

    def register_client(self, redirect_uris: list[str] | None = None) -> dict:
        if not redirect_uris or any(not uri.startswith("https://") for uri in redirect_uris if uri):
            redirect_uris = []
        client_id = secrets.token_urlsafe(24)
        client_secret = secrets.token_urlsafe(32)
        self.clients[client_id] = {
            "client_secret": client_secret,
            "redirect_uris": redirect_uris or [],
            "created_at": int(time.time()),
        }
        return {
            "client_id": client_id,
            "client_secret": client_secret,
            "client_id_issued_at": int(time.time()),
            "client_secret_expires_at": 0,
        }

    def create_authorization_code(
        self,
        client_id: str,
        redirect_uri: str,
        code_challenge: str,
        code_challenge_method: str,
        state: str | None = None,
    ) -> Optional[str]:
        client = self.clients.get(client_id)
        if not client:
            return None
        if redirect_uri not in (client.get("redirect_uris") or []):
            return None
        if code_challenge_method != "S256":
            return None
        code = secrets.token_urlsafe(32)
        self.codes[code] = {
            "client_id": client_id,
            "redirect_uri": redirect_uri,
            "code_challenge": code_challenge,
            "code_challenge_method": code_challenge_method,
            "state": state,
            "created_at": int(time.time()),
            "used": False,
        }
        return code

    def exchange_code(
        self,
        code: str,
        code_verifier: str,
        client_id: str,
        redirect_uri: str,
    ) -> Optional[dict]:
        stored = self.codes.get(code)
        if not stored:
            return None
        if stored["used"]:
            return None
        if stored["client_id"] != client_id:
            return None
        if stored["redirect_uri"] != redirect_uri:
            return None
        if int(time.time()) - stored["created_at"] > 600:
            return None

        expected_challenge = _sha256_b64(code_verifier)
        if expected_challenge != stored["code_challenge"]:
            return None

        self.codes[code]["used"] = True

        access_token = secrets.token_urlsafe(32)
        refresh_token = secrets.token_urlsafe(32)
        expires_in = 3600
        now = int(time.time())

        self.tokens[access_token] = {
            "client_id": client_id,
            "created_at": now,
            "expires_at": now + expires_in,
        }
        self.refresh_tokens[refresh_token] = {
            "client_id": client_id,
            "access_token": access_token,
            "created_at": now,
        }

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": expires_in,
            "refresh_token": refresh_token,
        }

    def refresh_access_token(self, refresh_token: str) -> Optional[dict]:
        stored = self.refresh_tokens.get(refresh_token)
        if not stored:
            return None

        new_access_token = secrets.token_urlsafe(32)
        expires_in = 3600
        now = int(time.time())

        self.tokens.pop(stored["access_token"], None)
        self.tokens[new_access_token] = {
            "client_id": stored["client_id"],
            "created_at": now,
            "expires_at": now + expires_in,
        }
        stored["access_token"] = new_access_token

        return {
            "access_token": new_access_token,
            "token_type": "bearer",
            "expires_in": expires_in,
        }

    def validate_token(self, token: str) -> bool:
        stored = self.tokens.get(token)
        if not stored:
            return False
        if stored["expires_at"] != 0 and int(time.time()) > stored["expires_at"]:
            self.tokens.pop(token, None)
            return False
        return True

    def get_client_id_from_token(self, token: str) -> Optional[str]:
        stored = self.tokens.get(token)
        if stored:
            return stored["client_id"]
        return None

    def grant_client_credentials(self, client_id: str, client_secret: str, scopes: list[str] | None = None) -> Optional[dict]:
        import hmac
        client = self.clients.get(client_id)
        if not client:
            return None
        expected = client.get("client_secret") or ""
        if not expected or not hmac.compare_digest(expected, client_secret):
            return None
        access_token = secrets.token_urlsafe(32)
        expires_in = 3600
        now = int(time.time())
        self.tokens[access_token] = {
            "client_id": client_id,
            "created_at": now,
            "expires_at": now + expires_in,
        }
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": expires_in,
        }

    def get_authorization_server_metadata(self) -> dict:
        origin = self.server_origin
        return {
            "issuer": origin,
            "authorization_endpoint": f"{origin}/auth",
            "token_endpoint": f"{origin}/token",
            "registration_endpoint": f"{origin}/register",
            "response_types_supported": ["code"],
            "grant_types_supported": ["authorization_code", "client_credentials", "refresh_token"],
            "code_challenge_methods_supported": ["S256"],
            "token_endpoint_auth_methods_supported": ["none"],
            "revocation_endpoint": f"{origin}/revoke",
        }

    def get_protected_resource_metadata(self) -> dict:
        return {
            "resource": self.server_origin,
            "authorization_servers": [self.server_origin],
            "scopes_supported": [],
            "bearer_token_uri": f"{self.server_origin}/token",
        }


_service: Optional[AuthService] = None


def get_auth_service() -> AuthService:
    global _service
    if _service is None:
        _service = AuthService()
    return _service
