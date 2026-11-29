# UniMart Backend — Cart & Order Management

Node.js + Express + MongoDB Atlas (Mongoose) API designed to sit beside the existing UniMart HTML/CSS/vanilla-JavaScript frontend. This backend does not replace the existing UI. It replaces the prototype's browser-only cart/order/authentication data once the frontend is connected to these endpoints.

## Requirements
- Node.js 18 or newer and npm
- MongoDB Atlas cluster (replica set; required for atomic checkout/cancellation transactions)
- Atlas database user and network access configured

## 1. Configure MongoDB Atlas
1. In MongoDB Atlas, create/select a cluster and create a database user.
2. Add your development IP under Network Access (avoid `0.0.0.0/0` except temporary testing).
3. Select Connect → Drivers → Node.js and copy the connection URI.
4. Replace `<username>`, `<password>` and `<cluster-url>` in the URI. URL-encode special characters in the password.

## 2. Configure environment
From a terminal:
```bash
cd UniMart/backend
```
Copy `.env.example` to `.env` (Windows PowerShell: `Copy-Item .env.example .env`; macOS/Linux: `cp .env.example .env`). Edit `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://.../unimart?retryWrites=true&w=majority
JWT_SECRET=use_a_random_secret_with_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://127.0.0.1:5500
ADMIN_NAME=UniMart Administrator
ADMIN_EMAIL=admin@unimart.local
ADMIN_PASSWORD=ChooseYourOwnStrongAdminPassword123!
```
Do not commit `.env` or share the Atlas URI/JWT secret. The configured admin account is created automatically on first server startup if it does not exist. If an account already exists with that email, it is not overwritten.

## 3. Install and seed the catalogue
```bash
npm install
npm run seed:products
```
The seed script imports the 32 stationery catalogue entries and variant prices from the uploaded frontend's `js/shared/data.js`. It adds only missing product names and leaves existing database records/stock untouched.

## 4. Start the API
```bash
npm run dev
```
Or `npm start` for normal start. Check `http://localhost:5000/api/health`; expected JSON includes `"status":"ok"`.

## 5. Run the existing frontend
Open a second terminal at `UniMart/` and run a static server, for example with VS Code Live Server. Configure `CLIENT_ORIGIN` to the exact origin shown by Live Server (commonly `http://127.0.0.1:5500` or `http://localhost:5500`). Keep the API running at port 5000.

**Integration note:** the uploaded frontend currently calls `localStorage` helpers in `js/shared/data.js` and `js/shared/cart-orders.js`. It will continue to behave as its original demo until its UI handlers are changed to call the API. Use `API.md` as the endpoint contract and `Authorization: Bearer <token>` for authenticated calls. On login/signup, retain the returned token and attach it to subsequent requests. Map existing product `id` values to the MongoDB product `_id` returned by `GET /api/products`; do not assume the old numeric IDs equal MongoDB IDs. The included backend is independently runnable and API-ready, not a claim that the old browser UI has already been fully rewired.

## Example API flow
1. `POST /api/auth/register` or `/api/auth/login` → save `token`.
2. `GET /api/products` → get MongoDB product IDs and stock.
3. `POST /api/cart/items` → add item/variant; `GET /api/cart` → display quantities and totals.
4. `POST /api/orders` → place order. Cart clears and stock is deducted atomically.
5. Student uses `GET /api/orders/mine` and `GET /api/orders/mine/:orderId` to track it.
6. Admin signs in with admin account, calls `GET /api/orders?queue=true`, then advances status with `PATCH /api/orders/:orderId/status`.
7. Student polls `GET /api/notifications`; a Ready order produces a collection notification.

## Run tests
```bash
npm test
```

## Main structure
```text
backend/
  src/
    config/db.js
    middleware/auth.js
    models/{User,Product,Cart,Order,Notification}.js
    routes/{auth,products,cart,orders,notifications}.js
    app.js
    server.js
  scripts/seed-products.js
  scripts/seed-products.json
  tests/utils.test.js
  API.md
  .env.example
```

## Important implementation notes
- Cart and order records are scoped to the authenticated student ID; students cannot read another student's cart/orders.
- Passwords are bcrypt-hashed; JWT authentication and admin role checks run on the server.
- Stock is checked when adding/updating cart lines and rechecked atomically at checkout. Cart contents do not reserve inventory.
- Order items store a price/name/variant snapshot, so later catalogue edits do not rewrite past invoices.
- Student cancellation is allowed only in Pending or Confirmed, before Processing, and restores stock once.
- Admin order list is FIFO (oldest creation timestamp first). Starting Processing is blocked until older active orders have advanced beyond the processing queue.
- Ready notifications are persisted in MongoDB and visible only to the relevant student.
- Online Payment is represented as a payment-method selection only. No payment gateway or payment verification is included in this mini-project backend.
- For production: use HTTPS, strong secrets, backups, input validation/rate limiting, audit logs, and a real payment provider; never expose admin credentials in client-side code.
