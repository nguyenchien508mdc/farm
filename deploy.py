import os
import subprocess
import sys
import shutil
import re
from pathlib import Path

class SmartDeploy:
    def __init__(self):
        self.project_dir = Path(__file__).parent
        self.dist_dir = self.project_dir / "dist" / "FarmManagement"
        self.missing_modules = set()
        
    def cleanup(self):
        """Dọn dẹp thư mục build cũ"""
        print("🧹 Đang dọn dẹp...")
        for dir_path in ['dist', 'build', '__pycache__']:
            if os.path.exists(dir_path):
                shutil.rmtree(dir_path)
        print("✅ Dọn dẹp hoàn tất")
    
    def find_all_static_dirs(self):
        """Tìm tất cả thư mục static trong project - PHIÊN BẢN CẢI TIẾN"""
        print("📁 Đang quét toàn bộ thư mục static và templates...")
        static_dirs = []
        
        # DANH SÁCH CÁC THƯ MỤC CẦN QUÉT
        target_dirs = [
            "common_static", "static", "templates", 
            "media", "apps", "config"
        ]
        
        for target in target_dirs:
            target_path = self.project_dir / target
            if target_path.exists():
                if target_path.is_dir():
                    # Xử lý thư mục
                    if target in ["common_static", "static", "media"]:
                        static_dirs.append((str(target_path), target))
                        print(f"✅ Tìm thấy {target}")
                    
                    elif target == "templates":
                        static_dirs.append((str(target_path), "templates"))
                        print(f"✅ Tìm thấy templates")
                    
                    elif target == "apps":
                        # Quét sâu trong apps
                        for app_dir in target_path.iterdir():
                            if app_dir.is_dir():
                                # Static trong app
                                app_static = app_dir / "static"
                                if app_static.exists():
                                    static_name = f"apps/{app_dir.name}/static"
                                    static_dirs.append((str(app_static), static_name))
                                    print(f"✅ Tìm thấy static trong {app_dir.name}")
                                
                                # Templates trong app
                                app_templates = app_dir / "templates"
                                if app_templates.exists():
                                    templates_name = f"apps/{app_dir.name}/templates"
                                    static_dirs.append((str(app_templates), templates_name))
                                    print(f"✅ Tìm thấy templates trong {app_dir.name}")
                
                else:
                    # Xử lý file
                    if target == "db.sqlite3":
                        static_dirs.append((str(target_path), "."))
                        print(f"✅ Tìm thấy {target}")
        
        # QUÉT TOÀN BỘ PROJECT ĐỂ TÌM STATIC FILES ẨN
        print("🔍 Đang quét toàn bộ project tìm static files...")
        for root, dirs, files in os.walk(self.project_dir):
            root_path = Path(root)
            
            # Bỏ qua các thư mục không cần thiết
            if any(skip in root for skip in ['dist', 'build', '__pycache__', '.git', '.vscode']):
                continue
                
            # Tìm các thư mục static/templates không trong danh sách đã biết
            if root_path.name in ['static', 'templates', 'media']:
                relative_path = root_path.relative_to(self.project_dir)
                if (str(root_path), str(relative_path)) not in static_dirs:
                    static_dirs.append((str(root_path), str(relative_path)))
                    print(f"✅ Tìm thấy {relative_path} (ẩn)")
        
        return static_dirs
    
    def check_database_file(self):
        """Kiểm tra và xử lý file database"""
        db_path = self.project_dir / "db.sqlite3"
        if db_path.exists():
            print(f"✅ Tìm thấy database: {db_path} (kích thước: {db_path.stat().st_size} bytes)")
            return True
        else:
            print("⚠️ Không tìm thấy db.sqlite3, sẽ tạo database trống")
            # Tạo file database trống
            open(db_path, 'w').close()
            return False
    
    def install_missing_packages(self, packages):
        """Cài đặt packages bị thiếu"""
        print(f"📦 Đang cài đặt {len(packages)} packages thiếu...")
        for pkg in packages:
            try:
                # Thử cả 2 dạng tên package
                pkg_names = [pkg, pkg.replace('_', '-')]
                for pkg_name in pkg_names:
                    print(f"   📥 Đang cài {pkg_name}...")
                    result = subprocess.run([
                        sys.executable, "-m", "pip", "install", pkg_name
                    ], capture_output=True, text=True, timeout=60)
                    
                    if result.returncode == 0:
                        print(f"   ✅ Đã cài {pkg_name}")
                        break
                    else:
                        print(f"   ❌ Không thể cài {pkg_name}")
            except Exception as e:
                print(f"   ⚠️ Lỗi khi cài {pkg}: {e}")
    
    def get_all_dependencies(self):
        """Lấy tất cả dependencies từ requirements.txt và pip freeze"""
        all_packages = set()
        
        # Đọc requirements.txt
        if os.path.exists('requirements.txt'):
            with open('requirements.txt', 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#'):
                        pkg_name = line.split('==')[0].split('>=')[0].split('<=')[0]
                        all_packages.add(pkg_name.replace('-', '_'))
        
        # Lấy từ pip freeze
        try:
            result = subprocess.run([sys.executable, "-m", "pip", "freeze"], 
                                  capture_output=True, text=True, check=True)
            for line in result.stdout.strip().split('\n'):
                if line and '==' in line:
                    pkg_name = line.split('==')[0].split('>=')[0].split('<=')[0]
                    all_packages.add(pkg_name.replace('-', '_'))
        except Exception as e:
            print(f"⚠️ Không thể lấy pip freeze: {e}")
        
        return list(all_packages)
    
    def extract_missing_modules(self, stderr_text):
        """Trích xuất các module bị thiếu từ lỗi"""
        modules = set()
        
        # Pattern cho ModuleNotFoundError
        patterns = [
            r"No module named ['\"]([^'\"]+)['\"]",
            r"ModuleNotFoundError: No module named ['\"]([^'\"]+)['\"]",
            r"Could not import ['\"]([^'\"]+)['\"]",
        ]
        
        for pattern in patterns:
            matches = re.findall(pattern, stderr_text)
            for match in matches:
                # Lọc các module không liên quan
                if not any(exclude in match for exclude in ['pyimod', 'PyInstaller', 'frozen']):
                    module_name = match.split('.')[0]  # Chỉ lấy tên module chính
                    modules.add(module_name.replace('-', '_'))
        
        return modules
    
    def build_with_auto_fix(self):
        """Build với tự động phát hiện và sửa lỗi missing modules"""
        print("🚀 Bắt đầu build thông minh...")
        
        # Kiểm tra database
        self.check_database_file()
        
        # Lấy tất cả dependencies
        all_dependencies = self.get_all_dependencies()
        print(f"📋 Tìm thấy {len(all_dependencies)} dependencies")
        
        # Tìm tất cả static directories (PHIÊN BẢN MỚI)
        static_dirs = self.find_all_static_dirs()
        print(f"📁 Tổng cộng {len(static_dirs)} thư mục static/templates")
        
        # Base command
        cmd = [
            sys.executable, "-m", "PyInstaller",
            "--name=FarmManagement",
            "--onedir",
            "--console",
            "--add-data=requirements.txt;.",
            "--noconfirm",
            "--clean"
        ]
        
        # THÊM TẤT CẢ STATIC DIRS VÀ TEMPLATES
        for source, target in static_dirs:
            cmd.append(f"--add-data={source};{target}")
            print(f"📦 Đã thêm: {source} -> {target}")
        
        # THÊM DATABASE
        db_path = self.project_dir / "db.sqlite3"
        if db_path.exists():
            cmd.append(f"--add-data=db.sqlite3;.")
            print("✅ Đã thêm db.sqlite3")
        
        # THÊM COLLECT-ALL CHO TẤT CẢ PACKAGES QUAN TRỌNG
        important_packages = [
            'django', 'django_cleanup', 'Pillow', 
            'django_crispy_forms', 'crispy_bootstrap5',
            'djangorestframework', 'drf_yasg', 'rest_framework_csv',
            'django_cors_headers', 'whitenoise', 'asgiref', 
            'sqlparse', 'pytz', 'tzdata',
            'rest_framework_simplejwt'
        ]
        
        for pkg in important_packages:
            cmd.append(f"--collect-all={pkg}")
            print(f"✅ Thêm collect-all: {pkg}")

        # thêm hidden import cho submodules quan trọng
        cmd.append("--hidden-import=rest_framework_simplejwt.state")
        
        # Thêm hidden imports cho tất cả dependencies
        for pkg in all_dependencies:
            if len(pkg) < 30:  # Tránh tên quá dài
                cmd.append(f"--hidden-import={pkg}")
        
        # Thêm Django core imports
        django_core_imports = [
            'django.core', 'django.core.management', 'django.core.handlers',
            'django.core.servers', 'django.contrib.auth', 'django.contrib.contenttypes',
            'django.contrib.sessions', 'django.contrib.messages', 'django.contrib.staticfiles',
            'django.contrib.admin', 'config', 'codegen', 'apps'
        ]
        
        for imp in django_core_imports:
            cmd.append(f"--hidden-import={imp}")
        
        cmd.append("manage.py")
        
        # BUILD LẦN 1
        print(f"\n🔨 Build lần 1 với {len(cmd)} tham số...")
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("✅ Build thành công ngay lần đầu!")
            return True
        
        # PHÂN TÍCH LỖI VÀ THỬ LẠI
        print("🔍 Phân tích lỗi...")
        missing_modules = self.extract_missing_modules(result.stderr)
        
        if missing_modules:
            print(f"⚠️ Phát hiện {len(missing_modules)} modules thiếu: {', '.join(missing_modules)}")
            
            # Cài đặt packages thiếu
            self.install_missing_packages(missing_modules)
            
            # Thêm collect-all cho các packages mới
            for module in missing_modules:
                cmd.append(f"--collect-all={module}")
                print(f"✅ Thêm collect-all: {module}")
            
            # Thêm hidden imports
            for module in missing_modules:
                cmd.append(f"--hidden-import={module}")
            
            # BUILD LẦN 2
            print("\n🔨 Build lần 2 (sau khi sửa lỗi)...")
            result2 = subprocess.run(cmd, capture_output=True, text=True)
            
            if result2.returncode == 0:
                print("✅ Build thành công sau khi sửa lỗi!")
                return True
            else:
                # Thử build đơn giản hơn
                print("🔄 Thử build đơn giản...")
                return self.build_simple_version(static_dirs)
        else:
            print("❌ Build thất bại, không thể xác định lỗi")
            print("Lỗi chi tiết:", result.stderr[-1000:])
            return False
    
    def build_simple_version(self, static_dirs):
        """Build phiên bản đơn giản khi các cách khác thất bại"""
        print("🔄 Đang thử build đơn giản...")
        
        cmd = [
            sys.executable, "-m", "PyInstaller",
            "--name=FarmManagement",
            "--onedir",
            "--console",
            "--add-data=db.sqlite3;.",
            "--collect-all=django",
            "--collect-all=django_cleanup",
            "--collect-all=rest_framework",
            "--collect-all=rest_framework_csv",
            "--collect-all=Pillow",
            "--noconfirm",
            "manage.py"
        ]
        
        # Thêm static dirs
        for source, target in static_dirs:
            cmd.append(f"--add-data={source};{target}")
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode == 0:
            print("✅ Build đơn giản thành công!")
            return True
        else:
            print("❌ Tất cả phương thức build đều thất bại")
            return False
    
    def create_run_scripts(self):
        """Tạo script chạy ứng dụng, tự xác định đường dẫn và copy DB nếu cần"""
        print("📝 Đang tạo script...")

        # Lưu ý: PROJECT_DIR là đường dẫn tuyệt đối tới project gốc
        import os
        project_dir = os.path.abspath(os.getcwd()).replace("\\", "\\\\")  # dùng thư mục hiện tại làm gốc

        batch_content = fr'''@echo off
    chcp 65001 > nul
    title Farm Management System

    echo.
    echo 🚀 Khởi động Farm Management System...
    echo.

    REM === Đường dẫn project gốc (tự sinh khi deploy) ===
    set "PROJECT_DIR={project_dir}"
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
    '''

        with open('run_app.bat', 'w', encoding='utf-8') as f:
            f.write(batch_content)
        print("✅ Đã tạo run_app.bat (tự động định vị project).")

    
    def verify_build_result(self):
        """Kiểm tra kết quả build"""
        print("\n🔍 Đang kiểm tra kết quả build...")
        
        if not self.dist_dir.exists():
            print("❌ Thư mục dist không tồn tại")
            return False
        
        # Kiểm tra file thực thi
        exe_file = self.dist_dir / "FarmManagement.exe"
        if not exe_file.exists():
            print("❌ File thực thi không tồn tại")
            return False
        
        # Kiểm tra static files
        static_dirs_in_dist = [
            self.dist_dir / "common_static",
            self.dist_dir / "static", 
            self.dist_dir / "templates"
        ]
        
        for static_dir in static_dirs_in_dist:
            if static_dir.exists():
                file_count = len(list(static_dir.rglob("*")))
                print(f"✅ {static_dir.name}: {file_count} files")
            else:
                print(f"⚠️ {static_dir.name}: không tồn tại")
        
        # Kiểm tra database
        db_in_dist = self.dist_dir / "db.sqlite3"
        if db_in_dist.exists():
            print(f"✅ Database: {db_in_dist.stat().st_size} bytes")
        else:
            print("⚠️ Database: không tồn tại trong dist")
        
        return True
    
    def run(self):
        """Chạy toàn bộ quy trình deploy"""
        print("🤖 SMART DEPLOY - INCLUDE TẤT CẢ STATIC FILES & DATABASE")
        print("="*50)
        
        try:
            self.cleanup()
            
            if self.build_with_auto_fix():
                self.create_run_scripts()
                
                # KIỂM TRA KẾT QUẢ
                if self.verify_build_result():
                    print("\n🎉 DEPLOY THÀNH CÔNG!")
                    print("✅ Đã include tất cả static files từ các apps") 
                    print("✅ Đã include database")
                    print("🚀 Chạy: run_app.bat")
                else:
                    print("\n⚠️ Build hoàn tất nhưng có vấn đề cần kiểm tra")
            else:
                print("\n❌ Deploy thất bại!")
                
        except Exception as e:
            print(f"❌ Lỗi: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    deploy = SmartDeploy()
    deploy.run()