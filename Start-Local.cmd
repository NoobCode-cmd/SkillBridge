@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if not errorlevel 1 (
  set "runtime=node.exe"
) else (
  if exist ".local\node-path.txt" set /p runtime=<".local\node-path.txt"
)
if not defined runtime (
  echo Install Node.js 24 with npm and restart VS Code.
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  call npm.cmd ci
  if errorlevel 1 exit /b 1
)
if "%~1"=="--check" (
  "%runtime%" --version
  exit /b
)
if "%~1"=="--atlas" (
  "%runtime%" server/atlas.js
) else (
  "%runtime%" server/local.js
)
