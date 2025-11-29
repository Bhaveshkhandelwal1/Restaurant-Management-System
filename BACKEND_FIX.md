# Fix Backend Connection Issue

## Current Status
- ✅ Backend is running on port 4000
- ❌ Frontend can't connect to backend
- ❌ Menu endpoint returns "Failed to load menu" (database issue)

## Step-by-Step Fix

### 1. Restart Backend Properly

**Stop the current backend:**
```bash
# Kill process on port 4000
lsof -ti:4000 | xargs kill -9
```

**Start backend in a new terminal:**
```bash
cd backend
npm run dev
```

**You should see:**
```
Backend listening on port 4000
```

### 2. Check Database Connection

The menu endpoint is failing because of database issues. Check:

**A. Is MSSQL Server running?**
- Windows: Check Services for "SQL Server (MSSQLSERVER)"
- Mac/Linux: Check if SQL Server is running

**B. Verify database exists:**
- Connect to SQL Server using SQL Server Management Studio (SSMS)
- Or use command line: `sqlcmd -S localhost -U sa -P your_password -Q "SELECT name FROM sys.databases"`

**C. Create database and tables:**
```bash
# Run the schema file
sqlcmd -S localhost -U sa -P your_password -i sql/schema.sql
```

**D. Check your config/.env file has correct credentials:**
```env
MSSQL_USER=sa
MSSQL_PASSWORD=your_actual_password
MSSQL_SERVER=localhost
MSSQL_DATABASE=RestaurantDB
MSSQL_TRUST_CERT=true
```

### 3. Fix Frontend Connection

**Check frontend .env file (if exists):**
Create `frontend-customer/.env`:
```env
VITE_API_BASE_URL=http://localhost:4000/api
```

**Or check the default in `frontend-customer/src/api/client.js`:**
Should be: `http://localhost:4000/api`

### 4. Test Backend Manually

**In browser, open:**
```
http://localhost:4000/api/health
```

**Should return:**
```json
{"status":"ok","api":"online","timestamp":"..."}
```

**Test menu endpoint:**
```
http://localhost:4000/api/menu
```

**If database is empty, you'll get:** `[]` (empty array)
**If database connection fails, you'll get:** `{"message":"Failed to load menu"}`

### 5. Quick Test Without Database

For testing purposes, you can create a mock menu endpoint temporarily. But it's better to fix the database.

### 6. Check Browser Console

1. Open your customer app in browser
2. Press F12 to open Developer Tools
3. Go to Console tab
4. Look for error messages
5. Go to Network tab and check failed requests

## Common Issues

### Issue 1: "Connection refused"
- Backend is not running
- Wrong port number
- Firewall blocking connection

### Issue 2: "Failed to load menu"
- Database not connected
- Database credentials wrong
- Database doesn't exist
- Tables don't exist

### Issue 3: CORS error
- Check `SOCKET_ALLOWED_ORIGINS` in `config/.env`
- Should include: `http://localhost:5173,http://localhost:5174`

### Issue 4: Wrong API URL
- Frontend trying wrong URL
- Check browser console for actual URL being called

## Quick Verification Script

Run this to check everything:

```bash
# Check backend is running
curl http://localhost:4000/api/health

# Check menu endpoint
curl http://localhost:4000/api/menu

# Check if port is open
lsof -ti:4000 && echo "Port 4000 is in use" || echo "Port 4000 is free"
```

## Still Having Issues?

1. **Check backend terminal** - Look for error messages
2. **Check browser console** - Look for network errors
3. **Verify all three services are running:**
   - Backend (port 4000)
   - Customer app (port 5173)
   - Admin app (port 5174)

