@echo off
title SBI Kiosk POS - Multi-User Backend Server
cd /d "%~dp0"
echo ===========================================================
echo   Starting SBI Kiosk POS Multi-User Backend Server...
echo   Port: 8000
echo   URL:  http://localhost:8000
echo ===========================================================
python server.py
if %errorlevel% neq 0 (
    echo.
    echo Python was not found or encountered an error.
    pause
)
