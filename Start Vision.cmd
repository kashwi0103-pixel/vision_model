@echo off
setlocal
cd /d "%~dp0"
if not defined VISION_ENGINE_ROOT set "VISION_ENGINE_ROOT=%CD%\..\vision-engine"
if not defined VISION_PYTHON set "VISION_PYTHON=%VISION_ENGINE_ROOT%\.venv\Scripts\python.exe"
if not exist "%VISION_ENGINE_ROOT%\eval\review_v15.py" goto missing
if not exist "%VISION_PYTHON%" goto missing
if not exist "frontend\dist\index.html" (
  pushd frontend
  if not exist "node_modules\.bin\vite.cmd" (
    call npm.cmd ci --ignore-scripts --no-audit --no-fund
    if errorlevel 1 goto failed
  )
  call npm.cmd run build
  if errorlevel 1 goto failed
  popd
)
set "OPENBLAS_NUM_THREADS=3"
echo Wait for Application startup complete, then open http://127.0.0.1:8766/inspections/new
echo Keep this window open. Press Ctrl+C to stop.
"%VISION_PYTHON%" -Bu -m backend.main
if errorlevel 1 goto failed
exit /b 0
:missing
echo Set VISION_ENGINE_ROOT and VISION_PYTHON. See README.md.
:failed
pause
exit /b 1
