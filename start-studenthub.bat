@echo off
title StudentHub Runner
echo ==============================================
echo       STARTING STUDENTHUB PLATFORM
echo ==============================================
echo.

echo 1. Starting Backend Server (Flask on port 5000)...
start "StudentHub Backend" cmd /k "cd /d C:\Users\BINIL P\OneDrive\Desktop\My-app\backend && .\venv\Scripts\python.exe app.py"

echo 2. Starting Frontend Dev Server (Vite on port 5173)...
start "StudentHub Frontend" cmd /k "cd /d C:\Users\BINIL P\OneDrive\Desktop\My-app\frontend && npm run dev"

echo.
echo ==============================================
echo Backend running on http://127.0.0.1:5000
echo Frontend running on http://localhost:5173
echo.
echo Admin Login: http://localhost:5173/admin/login
echo Email: admin@studenthub.com
echo Password: admin123
echo ==============================================
pause
