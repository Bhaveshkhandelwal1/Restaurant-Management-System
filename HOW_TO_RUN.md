# How to Run the Restaurant Management System

## Quick Setup (3 Steps)

### 1. Ensure Environment Variables Are Configured

The backend expects a `.env` file at **`config/.env`**

If you haven't created it yet:
```bash
cp config/env.sample config/.env
```

Then edit `config/.env` with your actual values:
- MSSQL connection details (USER, PASSWORD, SERVER, DATABASE)
- JWT_SECRET (any strong random string)
- Other settings as needed

### 2. Ensure Database is Ready

Run `sql/schema.sql` on your MSSQL database to create all tables.

### 3. Start the Services

**Option A: Use the startup script (easiest)**
```bash
./start.sh
```

This will start all three services in the background and create logs in the `logs/` directory.

To stop all services:
```bash
./stop.sh
```

**Option B: Run manually (3 separate terminals)**

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Customer App:**
```bash
cd frontend-customer
npm run dev
```

**Terminal 3 - Admin App:**
```bash
cd frontend-admin
npm run dev
```

## Access the Applications

Once running:

- **Customer Interface:** http://localhost:5173/?code=<TABLE_CODE>
- **Admin Interface:** http://localhost:5174/login
- **Backend API:** http://localhost:4000/api

## Important Notes

### Environment Variables Location

1. **Backend:** Reads from `config/.env` (relative to project root)
2. **Frontend Apps:** 
   - Read from `.env` files in their respective directories (`frontend-customer/.env`, `frontend-admin/.env`)
   - OR use defaults if files don't exist
   - Only variables prefixed with `VITE_` are exposed to the frontend

### First Time Setup

1. **Create a table** (via SQL or Admin interface):
   ```sql
   INSERT INTO Tables (Label, Location, Code) 
   VALUES ('Table 1', 'Main Dining', 'TBL001');
   ```

2. **Create an admin user** (you need to hash the password):
   - Use a bcrypt hash generator or create via a script
   - Or use the admin interface once you have one user

## Troubleshooting

### Port Already in Use
If you get port conflicts:
- Backend: Change `PORT` in `config/.env`
- Frontend: Edit `vite.config.js` server port

### Database Connection Issues
- Verify MSSQL is running
- Check credentials in `config/.env`
- Ensure database exists
- For local dev, set `MSSQL_TRUST_CERT=true`

### Frontend Can't Connect to Backend
- Ensure backend is running on port 4000
- Check `VITE_API_BASE_URL` in frontend `.env` files (if created)
- Default is `http://localhost:4000/api`

## Verification

After starting, verify:
1. ✅ Backend shows: `Backend listening on port 4000`
2. ✅ Customer app loads at http://localhost:5173
3. ✅ Admin app loads at http://localhost:5174
4. ✅ Can access menu with `?code=<YOUR_TABLE_CODE>`

## Next Steps

1. Log into admin dashboard (http://localhost:5174/login)
2. Create tables via Admin → Tables
3. Add menu items via Admin → Menu Manager
4. Test ordering flow: Scan QR → Add items → Submit → Track

