@echo off
chcp 65001 > nul
title Setup & Smart Build

setlocal enabledelayedexpansion

REM ============================
REM   Kiểm tra Python
REM ============================
python --version > nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ❌ Python chưa được cài đặt hoặc không trong PATH
    pause
    exit /b
)

REM ============================
REM   Lấy path .bat và project
REM ============================
set "BAT_DIR=%~dp0"
for %%i in ("%BAT_DIR%..") do set "PROJECT_ROOT=%%~fi"
set "VENV_PATH=%PROJECT_ROOT%\venv"

REM === Tạo venv nếu chưa có ===
if not exist "%VENV_PATH%" (
    echo 🛠️  Tạo virtual environment...
    python -m venv "%VENV_PATH%"
)

REM === Activate venv ===
call "%VENV_PATH%\Scripts\activate.bat"

REM === Upgrade pip ===
echo 🔼 Nâng cấp pip...
pip install --upgrade pip

REM ============================
REM   Cài thư viện từ requirements.txt
REM ============================
if exist "requirements.txt" (
    echo 📦 Kiểm tra và cài đặt thư viện từ requirements.txt...
    for /f "usebackq tokens=*" %%i in ("requirements.txt") do (
        set "pkg=%%i"
        for /f "delims==>< tokens=1" %%j in ("%%i") do set "pkg_name=%%j"
        pip show !pkg_name! >nul 2>&1
        if !ERRORLEVEL! neq 0 (
            echo   📥 Cài !pkg_name!...
            pip install !pkg!
        ) else (
            echo   ✅ !pkg_name! đã cài sẵn
        )
    )
) else (
    echo ⚠️ Không tìm thấy requirements.txt
)

REM ============================
REM   Cài PyInstaller
REM ============================
pip show pyinstaller >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo 📦 Cài PyInstaller...
    pip install pyinstaller
) else (
    echo ✅ PyInstaller đã cài sẵn
)

REM ============================
REM   Test Django server 60s
REM ============================
echo 🚀 Bật Django server (background)...
start "DjangoServer" /b cmd /c "python manage.py runserver"

for /f "tokens=2" %%i in ('tasklist /FI "IMAGENAME eq python.exe" /FO LIST ^| findstr /R /C:"PID"') do set SERVER_PID=%%i

echo ⏳ Đợi server khởi động (20 giây)...
timeout /t 20 > nul

echo 🛑 Dừng Django server...
taskkill /PID %SERVER_PID% /F > nul 2>&1

REM ============================
REM   Gọi deploy.py
REM ============================
echo ⚡ Chạy deploy.py...
python deploy.py

echo.
echo ✅ Hoàn tất!
exit /b
