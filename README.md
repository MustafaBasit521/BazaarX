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

For testing with demo sellers, customers, products, and orders:

```bash
cd backend
npm run seed:demo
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

## Gemini AI

The backend supports mock AI by default. To use real Gemini output:

1. Get an API key from Google AI Studio:

```text
https://aistudio.google.com/app/apikey
```

2. Update `backend/.env`:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_key_here
```

3. Restart the backend:

```bash
cd backend
npm run dev
```

## Image Uploads

Product image uploads use Cloudinary when credentials are configured.

Add these to `backend/.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Then restart the backend. Without these values, sellers can still paste an image URL in the Add Product form.

Default seed admin:

```text
admin@bazaarx.local
Admin12345
```
