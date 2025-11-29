# Quick Fix for Backend Connection Issues

## Problem
Frontend shows: "Cannot connect to server. Please check if the backend is running."

## Solutions

### Step 1: Stop and Restart Backend

The backend process might be running but not responding properly. Stop it and restart:

```bash
# Find and kill the process on port 4000
lsof -ti:4000 | xargs kill -9

# Or manually stop your backend terminal (Ctrl+C)

# Then restart backend
cd backend
npm run dev
```

### Step 2: Verify Backend is Running

You should see in the backend terminal:
```
Backend listening on port 4000
```

If you see database connection errors, that's a different issue (see Step 3).

### Step 3: Check Database Connection

The backend needs a working MSSQL database. If you see errors like:
- "Failed to load menu"
- Database connection errors

**Quick Fix for Testing (No Database Required):**

You can test without a database by creating a mock menu endpoint temporarily, OR set up the database properly.

**To set up database:**
1. Make sure MSSQL Server is running
2. Create the database (run `sql/schema.sql`)
3. Verify credentials in `config/.env`

### Step 4: Verify Frontend API URL

Check your browser console (F12) - you should see:
```
API Base URL: http://localhost:4000/api
```

If it shows a different URL, check:
- `frontend-customer/.env` file
- Or the default in `frontend-customer/src/api/client.js`

### Step 5: Test API Endpoint Directly

Open in browser or use curl:
```
http://localhost:4000/api/menu
```

If this returns data or an error (not connection refused), the backend is working.
If it shows "connection refused", the backend is not running.

### Step 6: Check CORS

Make sure in `config/.env`:
```
SOCKET_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

### Step 7: Clear Browser Cache

Sometimes cached errors persist. Try:
- Hard refresh: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
- Or clear browser cache

## Still Not Working?

1. **Check backend logs** - Look at the terminal where backend is running for errors
2. **Check browser console** - Press F12 and look at Console tab for specific errors
3. **Verify all services are running:**
   - Backend: `http://localhost:4000`
   - Customer app: `http://localhost:5173`
   - Admin app: `http://localhost:5174`

