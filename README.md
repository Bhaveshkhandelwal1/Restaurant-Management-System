## QR-Based Restaurant Management System

Monorepo delivering a QR-powered customer ordering experience and a staff-facing operations console (orders, menu, tables, reports) backed by an Express/MSSQL API.

### Repository layout

| Path | Description |
| --- | --- |
| `backend/` | Node.js/Express API with MSSQL integration, JWT auth, and Socket.io events |
| `frontend-customer/` | Mobile-first React app customers open after scanning a table QR |
| `frontend-admin/` | React dashboard for staff (orders, menu, tables, reporting) |
| `sql/schema.sql` | Base schema to bootstrap MSSQL |
| `config/env.sample` | Copy to `.env` (backend) and update secrets/hosts |

### Getting started

1. **Install dependencies**
   ```bash
   cd backend && npm install
   cd ../frontend-customer && npm install
   cd ../frontend-admin && npm install
   ```
2. **Configure environment**
   - Copy `config/env.sample` to `config/.env` and adjust MSSQL + JWT values.
   - Frontends read `VITE_API_BASE_URL` from the same file when using `npm run dev` (see env vars below).
3. **Database**
   - Run `sql/schema.sql` on your MSSQL instance.
   - Seed at least one `Tables` row and a manager account in `Staff`.
4. **Development servers**
   ```bash
   # Backend (port 4000)
   cd backend && npm run dev

   # Customer app (port 5173)
   cd frontend-customer && npm run dev

   # Admin app (port 5174)
   cd frontend-admin && npm run dev
   ```

### API overview

- `POST /api/auth/login` – staff login (JWT)
- `POST /api/orders` – customer order submission by table code
- `GET /api/orders/:id` – track order status (public)
- `PATCH /api/orders/:id/status` – staff updates (role-limited)
- `GET /api/menu` – digital menu for both apps
- `POST /api/menu/items` – manager CRUD
- `GET /api/tables/code/:code` – resolve QR code for guest UI
- `GET /api/reports/summary` – manager metrics

Socket.io events keep both UIs in sync (`order_status_update`, `admin_order_update`).

### Testing checklist

- Customer flow: `http://localhost:5173/?code=<TableCode>`
- Admin flow: `http://localhost:5174/login`
- Verify real-time status changes propagate between tabs.

### Required environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `4000`) |
| `MSSQL_USER`, `MSSQL_PASSWORD`, `MSSQL_SERVER`, `MSSQL_DATABASE` | SQL auth |
| `MSSQL_TRUST_CERT` | Set `true` for dev SSL |
| `MSSQL_POOL_MAX`, `MSSQL_POOL_MIN`, `MSSQL_POOL_IDLE` | Connection pooling |
| `JWT_SECRET` | Signing key for staff auth |
| `SOCKET_ALLOWED_ORIGINS` | Comma-separated origins for Socket.io (e.g., `http://localhost:5173,http://localhost:5174`) |
| `CUSTOMER_APP_URL` | Customer web origin (used for QR generation/display) |
| `ADMIN_APP_URL` | Admin dashboard origin |
| `VITE_API_BASE_URL` | Shared API base for both React apps (e.g., `http://localhost:4000/api`) |

