# Royal Jewelers — Backend API

Node.js + Express 5 + PostgreSQL backend modeled after the `WEBDEV_39BATCH_FULL` course architecture and tailored to the **Royal Jewelers** e-commerce project specification.

## Tech Stack
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express 5
- **Database**: PostgreSQL (`pg`)
- **Auth & Security**: `bcryptjs`, `jsonwebtoken`, `cookie-parser` (httpOnly JWT cookies + Bearer fallback), `cors`, parameterized SQL queries, role-based access control (`customer` / `admin`)

## Setup
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables:
   Copy `.env.example` to `.env` and fill in your PostgreSQL password and `JWT_SECRET`.
3. Seed sample categories, jewelry products, and admin account:
   ```bash
   npm run seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:8000` by default.

## API Endpoints

### Health & Info
- `GET /api/health` — Server health check
- `GET /api/about` — Project metadata

### Auth & Customer Account (`/api/auth`)
- `POST /api/auth/register` — Register a new customer account
- `POST /api/auth/login` — Login and receive httpOnly JWT cookie
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` *(Protected)* — Get current user profile
- `PUT /api/auth/me` *(Protected)* — Update customer `name`, `phone`, `address`

### Categories (`/api/categories`)
- `GET /api/categories` — List all categories with product counts
- `GET /api/categories/:id` — Get category details
- `POST /api/categories` *(Admin)* — Create category
- `PUT /api/categories/:id` *(Admin)* — Update category
- `DELETE /api/categories/:id` *(Admin)* — Delete category

### Products (`/api/products`)
- `GET /api/products` — Browse/search products (`?search=...&category_id=...&minPrice=...&maxPrice=...&inStock=true&sort=newest|price_asc|price_desc|name_asc`)
- `GET /api/products/:id` — Get single product details (includes sizes, stock, category)
- `POST /api/products` *(Admin)* — Add product
- `PUT /api/products/:id` *(Admin)* — Edit product
- `DELETE /api/products/:id` *(Admin)* — Remove product

### Shopping Cart (`/api/cart`, Protected)
- `GET /api/cart` — View current customer's cart, item totals, and subtotal
- `POST /api/cart` — Add item (`{ product_id, qty, size }`)
- `PUT /api/cart/:id` — Update item quantity (`{ qty }`)
- `DELETE /api/cart/:id` — Remove item from cart
- `DELETE /api/cart` — Clear entire cart

### Orders (`/api/orders`, Protected)
- `POST /api/orders` — Place order from cart (or optional `items` array) with shipping info (`{ shipping_name, shipping_phone, shipping_address, notes }`). Runs in a PostgreSQL transaction, verifies stock, calculates total server-side, and decrements stock.
- `GET /api/orders/my` — Customer order history
- `GET /api/orders/:id` — View order details (customer's own order, or any order for admin)
- `GET /api/orders` *(Admin)* — View all customer orders (`?status=pending`)
- `PATCH /api/orders/:id/status` *(Admin)* — Update order status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`; cancelling restores stock)
