# BazaarX Backend Guide

This guide explains the backend in beginner-friendly language.

## What The Backend Does

The backend is the brain of BazaarX. It receives requests from the frontend or Thunder Client, checks if the request is allowed, talks to MongoDB, and sends a response back.

Example:

```text
Seller clicks "Add Product"
Frontend sends product data
Backend checks seller token
Backend validates product data
Backend saves product in MongoDB
Backend sends success response
```

## Main Folder Structure

```text
backend/
├── package.json
├── .env
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    ├── models/
    ├── routes/
    ├── controllers/
    ├── middlewares/
    ├── validators/
    ├── services/
    └── utils/
```

## Important Files

### `server.js`

Starts the backend server.

It does two main things:

```text
Connect to MongoDB
Start Express server on port 5000
```

### `app.js`

Creates the Express app and connects all API routes.

Examples from this file:

```text
/api/auth
/api/products
/api/marketplace
/api/orders
/api/admin
/api/ai
```

### `config/db.js`

Connects the backend to MongoDB using Mongoose.

### `config/env.js`

Reads values from `.env`, like:

```text
PORT
MONGODB_URI
JWT_SECRET
```

## What Each Folder Means

### `models/`

Models define how data is stored in MongoDB.

Example: `User.js`

```text
name
email
password
role
status
```

Think of models as database blueprints.

### `routes/`

Routes define API URLs.

Example:

```text
POST /api/auth/login
```

The route does not usually contain big logic. It sends the request to a controller.

### `controllers/`

Controllers contain the main logic for each API.

Example login controller:

```text
Find user by email
Check password
Create JWT token
Send token back
```

### `middlewares/`

Middlewares run before the controller.

Examples:

```text
Check if user is logged in
Check if user is seller/admin/customer
Validate request data
Handle errors
```

### `validators/`

Validators check if incoming data is correct.

Example:

```text
email must be valid
password must not be empty
price must be a number
stock must not be negative
```

### `services/`

Services contain reusable business logic.

Example:

```text
ai.service.js
```

Later, this is where we can connect OpenAI or Gemini.

### `utils/`

Utils are small helper files.

Examples:

```text
Create JWT token
Create URL slug
Handle async errors
```

## How A Request Works

Example: seller adds product.

```text
Thunder Client / Frontend
→ POST /api/products
→ product.routes.js
→ requireAuth middleware
→ requireRoles('seller') middleware
→ validate product body
→ product.controller.js
→ Product model
→ MongoDB
→ JSON response
```

This flow is very important. Most backend features work like this.

## Authentication

Login returns a JWT token.

That token proves who the user is.

Protected APIs need this header:

```text
Authorization: Bearer YOUR_TOKEN_HERE
```

Example:

```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

## Roles

BazaarX has three main roles:

```text
super_admin
seller
customer
```

Different roles can access different APIs.

Example:

```text
Seller can add products
Customer can place orders
Super admin can view admin dashboard
```

## Current API Testing Order

Use Thunder Client and test in this order.

### 1. Health Check

```text
GET http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "BazaarX API"
}
```

### 2. Admin Login

```text
POST http://localhost:5000/api/auth/login
```

Body:

```json
{
  "email": "admin@bazaarx.local",
  "password": "Admin12345"
}
```

Copy the returned `token`.

### 3. Admin Dashboard

```text
GET http://localhost:5000/api/admin/dashboard
```

Header:

```text
Authorization: Bearer ADMIN_TOKEN_HERE
```

### 4. Register Seller

```text
POST http://localhost:5000/api/auth/register
```

Body:

```json
{
  "name": "Ali Seller",
  "email": "seller@test.com",
  "password": "Seller12345",
  "role": "seller",
  "shopName": "Ali Store",
  "phone": "03001234567"
}
```

Copy the seller `token`.

### 5. Add Product As Seller

```text
POST http://localhost:5000/api/products
```

Header:

```text
Authorization: Bearer SELLER_TOKEN_HERE
```

Body:

```json
{
  "name": "Cotton Shirt",
  "description": "Comfortable cotton shirt for daily wear.",
  "price": 1500,
  "stock": 20,
  "category": "Fashion",
  "images": [],
  "status": "active"
}
```

### 6. View Seller Products

```text
GET http://localhost:5000/api/products
```

Header:

```text
Authorization: Bearer SELLER_TOKEN_HERE
```

### 7. View Marketplace Products

No token needed.

```text
GET http://localhost:5000/api/marketplace/products
```

### 8. Register Customer

```text
POST http://localhost:5000/api/auth/register
```

Body:

```json
{
  "name": "Customer One",
  "email": "customer@test.com",
  "password": "Customer12345",
  "role": "customer",
  "phone": "03111234567"
}
```

Copy the customer `token`.

### 9. Place Order As Customer

Use the product `_id` from marketplace products.

```text
POST http://localhost:5000/api/orders
```

Header:

```text
Authorization: Bearer CUSTOMER_TOKEN_HERE
```

Body:

```json
{
  "items": [
    {
      "product": "PASTE_PRODUCT_ID_HERE",
      "quantity": 1
    }
  ],
  "shippingAddress": {
    "fullName": "Customer One",
    "phone": "03111234567",
    "street": "House 1, Main Road",
    "city": "Lahore",
    "province": "Punjab",
    "postalCode": "54000"
  }
}
```

### 10. Seller Views Orders

```text
GET http://localhost:5000/api/orders
```

Header:

```text
Authorization: Bearer SELLER_TOKEN_HERE
```

### 11. Seller Updates Order Status

Use the order `_id`.

```text
PATCH http://localhost:5000/api/orders/ORDER_ID_HERE/status
```

Header:

```text
Authorization: Bearer SELLER_TOKEN_HERE
```

Body:

```json
{
  "status": "confirmed"
}
```

### 12. Test AI As Seller

```text
POST http://localhost:5000/api/ai/generate
```

Header:

```text
Authorization: Bearer SELLER_TOKEN_HERE
```

Body:

```json
{
  "type": "description",
  "productName": "Cotton Shirt",
  "tone": "friendly",
  "prompt": "A soft cotton shirt for summer wear"
}
```

## Solo Developer Roadmap

Build BazaarX in this order:

1. Backend auth and roles
2. Seller product management
3. Marketplace product browsing
4. Customer order placement
5. Seller order management
6. Admin dashboard and account controls
7. AI assistant
8. Frontend auth screens
9. Seller dashboard frontend
10. Customer marketplace frontend
11. Admin dashboard frontend
12. Subscriptions, reports, recommendations, and advanced features

## Rule For Every New Feature

Follow this pattern:

```text
Model
→ Validator
→ Controller
→ Route
→ Test in Thunder Client
→ Frontend screen
```

Do not build the frontend for a feature until the API works in Thunder Client.

## Common Beginner Errors

### 401 Unauthorized

You forgot the token, or the token is wrong.

Fix:

```text
Authorization: Bearer YOUR_TOKEN
```

### 403 Forbidden

You are logged in, but with the wrong role.

Example: customer trying to add product.

### 422 Validation Failed

Your JSON body is missing a required field or has the wrong type.

Example:

```json
{
  "price": "1500"
}
```

should be:

```json
{
  "price": 1500
}
```

### 500 Internal Server Error

Backend code crashed. Check the terminal where `npm run dev` is running.

## What To Do Next

First, test all APIs in this guide using Thunder Client.

After that, start the frontend with these screens:

```text
Login
Register
Seller dashboard
Add product
Marketplace products
Product details
Cart/checkout
Admin dashboard
```
