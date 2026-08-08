# E-Commerce Admin Dashboard (Frontend + Backend)

This repository contains an Admin Dashboard frontend (React + TypeScript + Vite + Tailwind) that integrates with an existing Node/Express/TypeScript backend (Prisma + PostgreSQL). The frontend includes a mock mode so you can explore and test the UI without a running database/backend.

This README is written for a fresher developer and explains how to set up, run, and test the project on a new machine.

---

## Table of contents

- About
- Repo layout
- Prerequisites
- Environment variables
- Backend setup (run locally)
- Frontend setup (run locally)
- Mock mode (work without Postgres)
- End-to-end testing flows
- API endpoints (summary)
- Troubleshooting and tips
- Development notes

---

## About

- Frontend stack: React + TypeScript + Vite + Tailwind CSS
- Routing: React Router
- HTTP client: Axios
- No global state libraries (no Redux/Zustand)
- Backend stack (already in repo): Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT auth

The frontend lives in `/frontend` and the backend lives in `/backend`.

---

## Repo layout (important files)

- backend/ - Node/Express server with Prisma
  - backend/src/app.ts - Express app & route registration
  - backend/src/server.ts - server start and Prisma connect
  - backend/src/routes/* - auth, products, orders routes
  - backend/src/controllers/* - controller implementations

- frontend/ - React + Vite frontend
  - frontend/src/api/axios.ts - axios instance + mock helpers (apiGet/apiPost/apiPut/apiDelete)
  - frontend/src/components/Navbar.tsx
  - frontend/src/components/ProtectedRoute.tsx
  - frontend/src/pages/* - Login, Products, ProductForm, ProductDetails, Orders, OrderDetails, CreateOrder
  - frontend/src/types/index.ts - TypeScript interfaces

---

## Prerequisites

Install the following on your machine:

- Node.js 18+ (includes npm)
- npm (comes with Node.js)
- PostgreSQL (if you want to run the real backend and use real DB)
- Optional but recommended: VS Code + extensions for TypeScript/ESLint/Tailwind

---

## Environment variables

Create a `.env` file in the `/backend` folder with at least the following variables:

```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/yourdb?schema=public"
JWT_SECRET="a_long_random_secret"
PORT=5000
```

- Replace `USER:PASSWORD@yourdb` with your Postgres credentials.
- If you don't have Postgres or want to test frontend without backend, see *Mock mode* below.

---

## Backend - Setup and run

1. Open a terminal and go to the backend folder:

```powershell
cd backend
```

2. Install dependencies:

```powershell
npm install
```

3. Initialize Prisma client (generate):

```powershell
npx prisma generate
```

4. (Optional) Apply migrations if a migrations folder exists or you need schema:

```powershell
npx prisma migrate deploy    # for deployment
# or for development:
# npx prisma migrate dev --name init
```

5. Start the backend development server:

```powershell
npm run dev
```

- The backend server will attempt to connect to the database on startup (Prisma). If PostgreSQL is not running or the `DATABASE_URL` is wrong, you will see a Prisma error (P1001) "Can't reach database". The server prints this error in the console.

- When the backend connects to DB successfully it logs `Connected to database`.

**Notes:**
- You can create a user for testing via the register endpoint: POST `/api/auth/register` with `{ "email": "admin@test.com", "password": "123456" }`.
- Login endpoint: POST `/api/auth/login` returns `{ token }` on success.

---

## Frontend - Setup and run

1. Open another terminal and go to the frontend folder:

```powershell
cd frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Start the dev server:

```powershell
npm run dev
```

- Vite will print the local URL (default `http://localhost:5173`). If port `5173` is in use, Vite will auto-select another port (e.g., `5174`). Open the URL printed by Vite.

- If you previously set `mock` in localStorage and the app seems to behave differently, clear localStorage for the app or open an incognito window.

---

## Mock mode (useful while Postgres is not available)

Mock mode is implemented so the frontend is fully usable even if the backend or database is offline.

- How to enable mock mode quickly (from the app):
  - Open the frontend in your browser (Vite URL)
  - On the Login page click the **Use Mock Mode (demo)** button. This:
    - Adds `mock=true` to localStorage
    - Adds `token=mock-token` to localStorage
    - Dispatches an `authChange` event so the UI (Navbar) updates immediately
    - Navigates you to the dashboard (Orders)

- How to enable mock mode manually (DevTools Console):

```js
localStorage.setItem('mock','true');
localStorage.setItem('token','mock-token');
window.dispatchEvent(new Event('authChange'));
location.href = '/orders';
```

- How mock mode behaves:
  - Mock products/orders are persisted in localStorage (`mock_products`, `mock_orders`).
  - Demo login credentials are `admin@test.com` / `123456` (accepted by mock). Using demo login sets the mock token and mock flag.
  - Mock APIs fully simulate: product CRUD, product listing with pagination/search/filter (simple), create order with stock validation and inventory decrement, cancel order restores stock.

- To disable mock mode (and use real backend):
  - `localStorage.removeItem('mock'); localStorage.removeItem('token'); window.dispatchEvent(new Event('authChange')); location.href='/login';`

**Important:** Mock mode is a developer convenience only; it should not be used in production.

---

## How the frontend and backend communicate

- Frontend Axios base URL: `http://localhost:5000/api` (configured in `frontend/src/api/axios.ts`).
- The frontend automatically attaches the JWT token from `localStorage['token']` to each request as `Authorization: Bearer <token>`.
- On receiving a `401` from the backend, the Axios interceptor removes the token and sends the user to `/login`.
- Protected routes in frontend use `ProtectedRoute` component that checks `localStorage['token']`.
- App listens for a custom `authChange` event and the `storage` event to update the header/navbar when login/logout/mock toggles happen.

---

## End-to-end testing checklist (recommended order)

1. Start the backend (with Postgres running) and frontend as above.
2. Open frontend URL printed by Vite.
3. Login (real user):
   - Use credentials present in your DB (or register via POST `/api/auth/register`).
   - After successful login you are redirected to `/products`.
4. Test Product flows:
   - Create a product (`/products/create`). Required body fields: `name`, `price`, `stock`. Optional: `description`, `category`.
   - List products (`/products`), test search, category filter, and pagination (Previous/Next).
   - Edit a product (`/products/edit/:id`).
   - Delete a product (Delete button) — confirm browser prompt.
   - View product details (`/products/:id`).
5. Test Order flows:
   - Create order (`/orders/create`): enter quantities for products (client validates stock and total).
   - Confirm order is created, stock decreased.
   - View orders (`/orders`) and open order details.
   - Cancel order from order details — stock should be restored by backend.

If the backend/DB is offline, follow the same steps using mock mode.

---

## API endpoints (quick reference)

- Auth
  - POST `/api/auth/login` — body: `{ email, password }` -> response `{ token }`
  - POST `/api/auth/register` — body `{ email, password }` (optional in UI, available on backend)

- Products
  - GET `/api/products?search=&category=&page=1&limit=10` -> `{ page, limit, total, items: Product[] }`
  - GET `/api/products/:id` -> Product
  - POST `/api/products` -> create product (protected)
  - PUT `/api/products/:id` -> update product (protected)
  - DELETE `/api/products/:id` -> delete product (protected)

- Orders
  - POST `/api/orders` -> create an order (protected). Body: `{ items: [{ productId, quantity }] }`
  - GET `/api/orders` -> list orders for logged-in user (protected)
  - GET `/api/orders/:id` -> details (protected)
  - POST `/api/orders/:id/cancel` -> cancel order (protected)

**Authorization**: Authorization header format: `Authorization: Bearer <token>`

---

## Troubleshooting & common fixes

- "Prisma can't reach database (P1001)":
  - Ensure Postgres is running and the `DATABASE_URL` in `backend/.env` points to the correct host/port.
  - Start Postgres on `localhost:5432` or adjust the connection string.
  - Run `npx prisma generate` and then restart the backend.

- Frontend blank / old demo content:
  - Make sure you opened the dev URL that Vite printed. If Vite says `Local: http://localhost:5174/` use that URL.
  - If the Navbar does not appear after login, the app now listens for `authChange`. If you set `localStorage` manually, run `window.dispatchEvent(new Event('authChange'))` in the console.

- If port 5173 is in use, Vite will use another port automatically. Check the terminal for the correct URL.

- If you see type import/export runtime errors: ensure `npm install` completed successfully in `frontend` and the dev server restarted after code changes.

---

## Development notes & tips

- Mock mode mirrors backend behavior for the assignment features so you can continue front-end development without a DB.
- The frontend stores mock data in `localStorage` under keys like `mock_products` and `mock_orders`. Reset by removing those keys.
- The `authChange` event is used to notify the App about login/logout/mock toggle so the Navbar updates immediately.
- Keep all feature work under branches, use descriptive commit messages, and include the coauthor trailer as required by the project policy when committing automated changes.

---

## Final checklist before uploading the repo

- Ensure `backend/.env` is not committed (do not include secrets). Add to `.gitignore` if not already ignored.
- Ensure `frontend/node_modules` and `backend/node_modules` are ignored (they usually are by default).
- Add this README to the repo root (this file).
- Optionally add a short `backend/README.md` and `frontend/README.md` if you want more module-specific notes.

---

If you want, I can now:

- Create this `README.md` file in the repo (done).
- Create a developer toggle in the Navbar to indicate/mock-mode status (I can add that UI in a follow-up).
- Help you craft a small `setup.sh` / PowerShell script that performs installs and runs both servers for a faster on-boarding experience.

Tell me which of the follow-ups you'd like next.