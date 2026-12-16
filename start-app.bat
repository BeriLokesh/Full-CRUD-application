@echo off
echo ========================================================
echo        Starting Notes Manager Full-Stack Application
echo ========================================================
echo.

echo Starting Express Backend on Port 5000...
start "Notes Manager Backend (Port 5000)" cmd /k "cd server && node server.js"

echo.
echo Starting React Vite Frontend on Port 5173...
start "Notes Manager Frontend (Port 5173)" cmd /k "cd client && npm run dev"

echo.
echo ========================================================
echo Both servers are launching!
echo Backend API:  http://localhost:5000/api/notes
echo Frontend App: http://localhost:5173
echo ========================================================

