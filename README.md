# Sistema de Chamados (Help Desk)

Node.js puro (http) + SQLite + React (Vite).

## Backend (porta 3333)
```bash
cd backend
npm install
npm run dev
```

## Frontend (porta 5173) — em outro terminal
```bash
cd frontend
npm install
npm run dev
```

Abra http://localhost:5173

## Rotas
| Método | Rota | Status |
|---|---|---|
| GET | /chamados | 200 |
| GET | /chamados/:id | 200 / 404 |
| POST | /chamados | 201 / 400 |
| PUT | /chamados/:id | 200 / 404 |
| PATCH | /chamados/:id/status | 200 / 404 |
