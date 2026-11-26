@echo off
title SBI Kiosk POS Launcher
setlocal

cd /d "%~dp0"

:: Check if python is available and start server in background if not already running on port 8000
where python >nul 2>&1
if %errorlevel% equ 0 (
    netstat -ano | findstr :8000 >nul 2>&1
    if errorlevel 1 (
        start "SBI_POS_Backend_Server" /min python server.py
        timeout /t 1 /nobreak >nul
    )
    set "TARGET_URL=http://localhost:8000"
) else (
    set "APP_PATH=%~dp0index.html"
    set "TARGET_URL=file:///%APP_PATH:\=/%"
)

:: Check for Microsoft Edge (installed by default on all modern Windows)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="%TARGET_URL%" --start-maximized
    exit /b 0
)

if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="%TARGET_URL%" --start-maximized
    exit /b 0
)

:: Check for Google Chrome
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="%TARGET_URL%" --start-maximized
    exit /b 0
)

if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --app="%TARGET_URL%" --start-maximized
    exit /b 0
)

if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" --app="%TARGET_URL%" --start-maximized
    exit /b 0
)

:: Fallback: Open in user's default browser
start "" "%TARGET_URL%"
exit /b 0
