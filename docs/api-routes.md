# BazaarX API Routes

## Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

## Seller Products

- `GET /api/products`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`

## Marketplace

- `GET /api/marketplace/products`
- `GET /api/marketplace/products/:id`

## Orders

- `GET /api/orders`
- `POST /api/orders`
- `PATCH /api/orders/:id/status`

## AI

- `POST /api/ai/generate`
- `GET /api/ai/history`

## Super Admin

- `GET /api/admin/dashboard`
- `GET /api/admin/users`
- `PATCH /api/admin/users/:id/status`
