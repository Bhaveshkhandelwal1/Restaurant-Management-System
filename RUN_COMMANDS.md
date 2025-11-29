# 🚀 Run Commands - Quick Reference

## Prerequisites Check

✅ **Environment variables configured?**  
   - File should be at: `config/.env`
   - If missing: `cp config/env.sample config/.env` and edit it

✅ **Database schema created?**  
   - Run `sql/schema.sql` on your MSSQL database

---

## Method 1: Automated (Recommended)

```bash
# Start all services
./start.sh

# Stop all services
./stop.sh
```

**Access:**
- Customer: http://localhost:5173/?code=<TABLE_CODE>
- Admin: http://localhost:5174/login
- Backend: http://localhost:4000/api

---

## Method 2: Manual (3 Terminal Windows)

### Terminal 1: Backend
```bash
cd backend
npm run dev
```
⏳ Wait for: `Backend listening on port 4000`

### Terminal 2: Customer App
```bash
cd frontend-customer
npm run dev
```
⏳ Wait for: `Local: http://localhost:5173/`

### Terminal 3: Admin App
```bash
cd frontend-admin
npm run dev
```
⏳ Wait for: `Local: http://localhost:5174/`

---

## Quick Verification

1. **Backend running?**  
   Visit: http://localhost:4000/api/menu  
   Should return menu data (or empty array)

2. **Customer app working?**  
   Visit: http://localhost:5173  
   Should show the app

3. **Admin app working?**  
   Visit: http://localhost:5174  
   Should show login page

---

## First Time Setup

**1. Create a table in database:**
```sql
INSERT INTO Tables (Label, Location, Code) 
VALUES ('Table 1', 'Main Dining', 'TBL001');
```

**2. Create admin user (hash password first):**
```sql
-- Get a bcrypt hash for your password, then:
INSERT INTO Staff (Name, Email, PasswordHash, RoleId)
VALUES ('Admin', 'admin@restaurant.com', '$2a$10$hashedpassword...', 1);
```

**3. Test customer flow:**
- Visit: http://localhost:5173?code=TBL001
- Should show menu for that table

**4. Test admin flow:**
- Visit: http://localhost:5174/login
- Login with your admin credentials

---

## Environment Variables Reference

Your `config/.env` should have:
```env
PORT=4000
MSSQL_USER=your_user
MSSQL_PASSWORD=your_password
MSSQL_SERVER=your_server
MSSQL_DATABASE=RestaurantDB
MSSQL_TRUST_CERT=true
JWT_SECRET=your_random_secret
SOCKET_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
VITE_API_BASE_URL=http://localhost:4000/api
```

Frontend apps will automatically use `VITE_API_BASE_URL` from backend's `.env` or default to `http://localhost:4000/api`.

