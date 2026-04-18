@echo off
    chcp 65001 > nul
    title Farm Management System

    echo.
    echo 🚀 Khởi động Farm Management System...
    echo.

    REM === Đường dẫn project gốc (tự sinh khi deploy) ===
    set "PROJECT_DIR=D:\\farms"
    set "BUILD_DIR=%PROJECT_DIR%\dist\FarmManagement"
    set "DB_SRC=%PROJECT_DIR%\db.sqlite3"
    set "DB_DST=%BUILD_DIR%\db.sqlite3"

    REM === Kiểm tra file exe ===
    if not exist "%BUILD_DIR%\FarmManagement.exe" (
        echo ❌ Không tìm thấy "%BUILD_DIR%\FarmManagement.exe"
        echo Vui lòng kiểm tra lại build.
        pause
        exit /b
    )

    REM === Copy DB nếu chưa có trong thư mục chạy ===
    echo.
    echo 💾 Kiểm tra database...
    if not exist "%DB_DST%" (
        if exist "%DB_SRC%" (
            echo 📦 Sao chép db.sqlite3 từ project gốc vào dist...
            copy "%DB_SRC%" "%DB_DST%" > nul
            echo ✅ Đã sao chép database.
        ) else (
            echo ⚠️ Không tìm thấy db.sqlite3 trong project gốc!
        )
    ) else (
        echo ✅ Database đã tồn tại trong thư mục chạy, bỏ qua bước sao chép.
    )

    echo.
    echo 🌐 Khởi động server...
    echo 📍 Truy cập: http://localhost:8000
    echo 💡 Dùng --insecure để phục vụ static files
    echo ⏹️  Nhấn Ctrl+C để dừng
    echo.

    REM === Lấy IP LAN của máy ===
    set "LOCAL_IP="
    for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
        set "LOCAL_IP=%%a"
    )
    REM Xóa khoảng trắng đầu
    for /f "tokens=* " %%b in ("%LOCAL_IP%") do set LOCAL_IP=%%b

    echo 🌐 Địa chỉ IP máy: http://%LOCAL_IP%:8000
    echo.

    cd /d "%BUILD_DIR%"
    FarmManagement.exe runserver 0.0.0.0:8000 --insecure --noreload

    echo.
    echo Ứng dụng đã dừng.
    pause
    