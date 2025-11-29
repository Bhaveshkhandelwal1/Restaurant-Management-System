# Quick Start Guide

## Prerequisites Checklist

Before running the system, ensure you have:

1. ✅ **MSSQL Database Running** - Your SQL Server instance should be accessible
2. ✅ **Database Created** - Run `sql/schema.sql` to create all tables
3. ✅ **Environment Variables Configured** - See setup below
4. ✅ **Node.js & npm Installed** - Version 14+ recommended

## Environment Variables Setup

### Backend Environment (`config/.env`)

The backend reads from `config/.env`. Create this file from the sample:

```bash
cp config/env.sample config/.env
```

Then edit `config/.env` with your actual values:
- **MSSQL credentials** (USER, PASSWORD, SERVER, DATABASE)
- **JWT_SECRET** - A strong random string for token signing
- **PORT** - Backend API port (default: 4000)

### Frontend Environments

For **development**, Vite will automatically read `.env` files. Create these if you need to override defaults:

**`frontend-customer/.env`:**
```
VITE_API_BASE_URL=http://localhost:4000/api
```

**`frontend-admin/.env`:**
```
VITE_API_BASE_URL=http://localhost:4000/api
```

> **Note:** If these files don't exist, the apps default to `http://localhost:4000/api`

## Step-by-Step Running Instructions

### Option 1: Run Each Service Separately (Recommended for Development)

Open **3 separate terminal windows/tabs**:

#### Terminal 1: Backend Server
```bash
cd backend
npm run dev
```
✅ You should see: `Backend listening on port 4000`

#### Terminal 2: Customer App
```bash
cd frontend-customer
npm run dev
```
✅ You should see: `Local: http://localhost:5173/`

#### Terminal 3: Admin App
```bash
cd frontend-admin
npm run dev
```
✅ You should see: `Local: http://localhost:5174/`

### Option 2: Run All Services (Using npm scripts - see below)

## Database Setup

1. **Create the database schema:**
   ```bash
   # Connect to your MSSQL server and run:
   sqlcmd -S localhost -U sa -P your_password -i sql/schema.sql
   ```
   Or use SQL Server Management Studio (SSMS) to execute `sql/schema.sql`

2. **Seed initial data:**
   - Create at least one table (via admin interface or SQL):
     ```sql
     INSERT INTO Tables (Label, Location, Code) 
     VALUES ('Table 1', 'Main Dining', 'TBL001');
     ```
   - Create a manager account (you'll need to hash the password with bcrypt):
     ```sql
     -- Use a tool to hash your password first, then:
     INSERT INTO Staff (Name, Email, PasswordHash, RoleId)
     VALUES ('Admin User', 'admin@restaurant.com', '$2a$10$hashedpassword...', 1);
     ```
   - Or use the admin interface once logged in to create staff accounts

## Access the Applications

### Customer Interface
- **URL:** http://localhost:5173
- **Usage:** Add `?code=<TABLE_CODE>` to access menu
- **Example:** http://localhost:5173?code=TBL001

### Admin Interface
- **URL:** http://localhost:5174
- **Login:** Use credentials created in database setup

## Verification Checklist

- [ ] Backend starts without errors
- [ ] Customer app loads at http://localhost:5173
- [ ] Admin app loads at http://localhost:5174
- [ ] Can access menu with a table code: `?code=<YOUR_TABLE_CODE>`
- [ ] Can log into admin dashboard
- [ ] Orders appear in real-time on admin dashboard when submitted

## Troubleshooting

### Backend won't start
- Check MSSQL connection settings in `config/.env`
- Ensure SQL Server is running and accessible
- Verify database exists and schema is created

### Frontend can't connect to API
- Verify backend is running on port 4000
- Check `VITE_API_BASE_URL` in frontend `.env` files (if created)
- Check CORS settings in backend (`SOCKET_ALLOWED_ORIGINS`)

### Database connection errors
- Verify MSSQL credentials
- Check if SQL Server allows TCP/IP connections
- For local dev, set `MSSQL_TRUST_CERT=true`

## Next Steps

1. Create tables via Admin → Tables page
2. Add menu items via Admin → Menu Manager
3. Generate QR codes for each table
4. Test full order flow: Scan QR → Order → Track → Fulfill

