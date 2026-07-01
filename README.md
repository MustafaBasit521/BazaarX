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

Product image uploads use Cloudinary when credentials are configured. Without Cloudinary, local development saves uploads in `backend/uploads/products` and returns a local URL, so you can still test product images.

Add these to `backend/.env`:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Then restart the backend. Without these values, sellers can still paste an image URL in the Add Product form.

## Deployment CORS

Set the frontend/admin domains in backend environment variables before deploying:

```env
CLIENT_URL=https://your-customer-site.com
ADMIN_CLIENT_URL=https://your-admin-site.com
CORS_ORIGINS=https://extra-domain.com,https://www.extra-domain.com
```

Keep `NODE_ENV=production` on the deployed backend. For permanent uploads in production, use Cloudinary/S3 instead of local disk storage.

## Production Stability

The backend includes request limits, upload size limits, AI timeout fallback, graceful shutdown handling, and safer stock updates during checkout. Tune these values per hosting plan:

```env
JSON_LIMIT=1mb
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
UPLOAD_MAX_BYTES=5242880
AI_TIMEOUT_MS=12000
```

For real traffic, use MongoDB Atlas or another managed MongoDB service, Cloudinary/S3 for uploads, and host the API behind a platform that supports autoscaling or horizontal scaling. Add external monitoring such as Render logs, Railway logs, Sentry, Logtail, or Datadog before launch.

## Email Notifications

BazaarX can send emails for account signup, customer order placed, seller order received, and customer order confirmed. For Gmail SMTP, enable 2-Step Verification on the sender Google account and create an App Password. Do not use your normal Gmail password.

```env
MAIL_ENABLED=true
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_google_app_password
MAIL_FROM=BazaarX <your_email@gmail.com>
```

If SMTP values are missing, the backend prints email previews in the terminal instead of crashing.

Default seed admin:

```text
admin@bazaarx.local
Admin12345
```
