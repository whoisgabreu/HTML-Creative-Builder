# HTML Creative Builder

## Iniciar o projeto

Frontend:

```bash
cd frontend/
npm run dev
```

Backend:

```bash
cd backend/
./venv/bin/uvicorn main:app --reload --port 8000
```

## Login e contas

Na primeira subida, o backend cria automaticamente um usuário administrador (ver `.env`):

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Endpoints de autenticação:

- `POST /api/auth/register` — cria uma conta
- `POST /api/auth/login` — retorna `{ token, user }` (token JWT próprio, sem expiração)
- `POST /api/auth/logout` — invalida o token
- `GET /api/auth/me` — dados do usuário logado
- `POST /api/auth/keys` — gera uma API key para o usuário logado
- `GET /api/auth/keys` — lista as API keys do usuário
- `DELETE /api/auth/keys/{id}` — revoga uma API key

O frontend guarda o token no `localStorage` e envia via header `Authorization: Bearer <token>`. As rotas da UI usam `RequireAuth`; sem token, o usuário é redirecionado para `/login`.

## Autenticação do MCP

O servidor MCP aceita dois mecanismos de autenticação:

1. **Token estático** (configurado em `backend/.env` como `STATIC_MCP_TOKEN`) — permanece válido.
2. **API key por usuário** — um usuário gera a key na UI (página de Configurações) e a usa no cliente. A key mapeia a sessão MCP para o usuário correto, isolando projetos, templates e componentes.

Exemplo no `opencode.jsonc`:

```json
{
  "mcp": {
    "html-creative-builder": {
      "type": "remote",
      "url": "https://seu-subdominio.ngrok-free.dev/mcp",
      "headers": { "Authorization": "Bearer <STATIC_MCP_TOKEN_OU_API_KEY>" }
    }
  }
}
```

## Testes

```bash
cd backend/
./venv/bin/python -m pytest tests/test_auth.py tests/test_mcp_save.py -q
```
