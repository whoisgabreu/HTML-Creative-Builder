Como iniciar o projeto

cd frontend/
npm run dev

cd backend/
./venv/bin/uvicorn main:app --reload --port 8000

uvicorn main:app --reload --host 0.0.0.0 --port 8000

# HTML-Creative-Builder
# HTML-Creative-Builder
# HTML-Creative-Builder


ID Client:

curl -s -X POST https://overture-yippee-directive.ngrok-free.dev/register \
  -H 'Content-Type: application/json' \
  -d '{"redirect_uris":["https://claude.ai/callback"]}'