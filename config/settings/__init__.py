import os
from pathlib import Path
from dotenv import load_dotenv  

BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Xác định môi trường
env = os.getenv("ENVIRONMENT", "dev").lower()

# Load file .env tương ứng
dotenv_path = BASE_DIR / "config" / "environment" / f".env.{env}"
load_dotenv(dotenv_path)

# Đọc lại ENVIRONMENT sau khi load .env
env = os.getenv("ENVIRONMENT", "dev").lower()

# Import settings
if env == "prod":
    from .prod import *
else:
    from .dev import *
