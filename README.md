# BazaarX

AI-powered multi-vendor marketplace and seller assistant.

## Backend

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Health check:

```bash
GET http://localhost:5000/api/health
```

Beginner backend guide:

[docs/backend-guide.md](docs/backend-guide.md)

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Admin portal:

```bash
cd admin
npm install
npm run dev
```

Admin URL:

```text
http://localhost:5174
```

Default seed admin:

```text
admin@bazaarx.local
Admin12345
```
