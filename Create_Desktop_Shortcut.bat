@echo off
title Create SBI Kiosk POS Desktop Shortcut
setlocal EnableDelayedExpansion

echo ========================================================
echo    SBI KIOSK & BC POINT POS - DESKTOP SHORTCUT CREATOR
echo ========================================================
echo.

set "APP_DIR=%~dp0"
set "TARGET_VBS=%APP_DIR%Start_SBI_Kiosk_POS.vbs"

:: Use PowerShell to detect actual Desktop folder (handles OneDrive desktop redirection)
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('Desktop')"`) do (
    set "DESKTOP_DIR=%%D"
)

if not defined DESKTOP_DIR (
    set "DESKTOP_DIR=%USERPROFILE%\Desktop"
)

set "SHORTCUT_FILE=%DESKTOP_DIR%\SBI Kiosk POS.lnk"

echo Target Application: %TARGET_VBS%
echo Desktop Location:   %DESKTOP_DIR%
echo Shortcut Name:      SBI Kiosk POS.lnk
echo.

powershell -NoProfile -Command ^
    "$WshShell = New-Object -ComObject WScript.Shell; " ^
    "$Shortcut = $WshShell.CreateShortcut('%SHORTCUT_FILE%'); " ^
    "$Shortcut.TargetPath = 'wscript.exe'; " ^
    "$Shortcut.Arguments = '\"%TARGET_VBS%\"; '; " ^
    "$Shortcut.WorkingDirectory = '%APP_DIR%'; " ^
    "$Shortcut.Description = 'Bank CSP & BC Point POS Kiosk Application'; " ^
    "$Shortcut.IconLocation = 'shell32.dll,220'; " ^
    "$Shortcut.Save();"

if exist "%SHORTCUT_FILE%" (
    echo [SUCCESS] Desktop shortcut created successfully!
    echo You can now launch SBI Kiosk POS directly from your Desktop anytime.
) else (
    echo [NOTE] If shortcut creation was blocked by Windows permissions,
    echo you can simply right-click 'Start_SBI_Kiosk_POS.bat' and select
    echo 'Send to' -^> 'Desktop (create shortcut)'.
)

echo.
echo Press any key to close this window...
pause >nul
