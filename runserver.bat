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
REM   Lấy đường dẫn project
REM ============================
set "BAT_DIR=%~dp0"
for %%i in ("%BAT_DIR%..") do set "PROJECT_ROOT=%%~fi"

REM === Tạo đường dẫn venv ===
set "VENV_PATH=%PROJECT_ROOT%\venv"

echo 📁 Project root: %PROJECT_ROOT%
echo 📦 Virtualenv: %VENV_PATH%

REM ============================
REM   Tạo venv nếu chưa tồn tại
REM ============================
if not exist "%VENV_PATH%" (
    echo 🛠️  Đang tạo virtual environment...
    python -m venv "%VENV_PATH%"
    if %ERRORLEVEL% neq 0 (
        echo ❌ Không thể tạo virtual environment!
        pause
        exit /b
    )
)

REM ============================
REM   Kích hoạt venv
REM ============================
if exist "%VENV_PATH%\Scripts\activate.bat" (
    call "%VENV_PATH%\Scripts\activate.bat"
) else (
    echo ❌ Không tìm thấy activate.bat trong %VENV_PATH%
    pause
    exit /b
)

REM ============================
REM   Chạy Django server kiểu non-blocking
REM ============================
echo 🚀 Đang khởi chạy Django server...
start "DjangoServer" cmd /c "python manage.py runserver"

echo ✔ Hoàn tất! Django đang chạy.
pause
exit /b
