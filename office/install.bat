@echo off
rem Frudom: install hourly check of tender results (run as administrator)
set DEST=C:\frudom-tenders
if not exist "%DEST%" mkdir "%DEST%"
copy /Y "%~dp0check-tenders.ps1" "%DEST%\check-tenders.ps1" >nul
if not exist "%DEST%\check-tenders.ps1" (
  echo ERROR: check-tenders.ps1 not found next to install.bat
  pause
  exit /b 1
)
set CMD=powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%DEST%\check-tenders.ps1"
schtasks /Create /F /SC HOURLY /MO 1 /TN "Frudom Tenders" /TR "%CMD%" /RU SYSTEM /RL HIGHEST >nul 2>&1
if errorlevel 1 (
  schtasks /Create /F /SC HOURLY /MO 1 /TN "Frudom Tenders" /TR "%CMD%" >nul 2>&1
  echo Task created for current user only. For 24/7 work run install.bat as administrator.
) else (
  echo Task "Frudom Tenders" created: every hour, even without login.
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%DEST%\check-tenders.ps1" -Setup
