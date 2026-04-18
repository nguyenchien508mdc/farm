import os
import shutil
from urllib.parse import urlparse
from typing import Optional
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor

from django.core.files.storage import default_storage
from django.conf import settings

import cloudinary.uploader
import cloudinary.api
import requests

# ThreadPoolExecutor để xử lý xóa file background
file_delete_executor = ThreadPoolExecutor(
    max_workers=5,
    thread_name_prefix="file_delete"
)

def is_cloud_file(file_path: str) -> bool:
    if not file_path:
        return False

    if file_path.startswith('http') and 'cloudinary' in file_path:
        return True

    local_path = os.path.join(settings.MEDIA_ROOT, file_path.lstrip('/'))
    return not os.path.exists(local_path)

def get_public_id(file_path: str) -> str:
    if not file_path:
        return ""

    if file_path.startswith('http'):
        parsed = urlparse(file_path)
        path = parsed.path
        parts = path.strip('/').split('/')

        if parts and parts[0].startswith('v') and parts[0][1:].isdigit():
            parts = parts[1:]

        public_id = '/'.join(parts)
    else:
        public_id = file_path.lstrip('/')

    if '.' in public_id:
        public_id = '.'.join(public_id.split('.')[:-1])

    if not public_id.startswith('media/'):
        public_id = f"media/{public_id}"

    return public_id

def get_file_extension_from_url(url: str) -> str:
    try:
        parsed = urlparse(url)
        path = parsed.path
        if '.' in path:
            extension = path.split('.')[-1].lower()
            extension = extension.split('?')[0]
            valid_extensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 
                              'pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt', 'mp4', 
                              'mov', 'avi', 'mp3', 'wav']
            if extension in valid_extensions:
                return extension
        return ''
    except:
        return ''

def backup_and_delete_cloud_file(public_id: str):
    """
    Tải file từ Cloudinary về local rồi mới xóa file Cloudinary, chạy trong background thread.
    """
    try:
        resource = cloudinary.api.resource(public_id)
        original_url = resource['secure_url']

        file_extension = get_file_extension_from_url(original_url)
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        file_name = public_id.split('/')[-1]
        if file_extension:
            file_name = f"{file_name}.{file_extension}"

        local_path = os.path.join(settings.MEDIA_ROOT, "deleted_files", f"cloud_{timestamp}_{file_name}")
        os.makedirs(os.path.dirname(local_path), exist_ok=True)

        response = requests.get(original_url, verify=True)
        if response.status_code == 200:
            with open(local_path, 'wb') as f:
                f.write(response.content)
        else:
            return

        cloudinary.uploader.destroy(public_id)

    except Exception as e:
        print(f"❌ Error in backup_and_delete_cloud_file: {e}")

def delete_file_sync(file_path: Optional[str]):
    if not file_path:
        return

    if os.path.isabs(file_path):
        try:
            file_path = os.path.relpath(file_path, settings.MEDIA_ROOT)
            if file_path.startswith('..'):
                return
        except ValueError:
            return

    if is_cloud_file(file_path):
        try:
            public_id = get_public_id(file_path)
            # Gửi vào thread pool xử lý backup và delete cloud file
            file_delete_executor.submit(backup_and_delete_cloud_file, public_id)
        except Exception as e:
            print(f"❌ Cloudinary delete dispatch error: {e}")
        return

    # Xử lý file local: di chuyển vào thư mục deleted_files
    try:
        if not default_storage.exists(file_path):
            print(f"⚠️ Local file '{file_path}' không tồn tại.")
            return

        abs_path = os.path.join(settings.MEDIA_ROOT, file_path)
        deleted_dir = os.path.join(settings.MEDIA_ROOT, "deleted_files")
        os.makedirs(deleted_dir, exist_ok=True)

        file_name = os.path.basename(file_path)
        target_path = os.path.join(deleted_dir, file_name)

        if os.path.exists(target_path):
            timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
            file_name = f"{timestamp}_{file_name}"
            target_path = os.path.join(deleted_dir, file_name)

        shutil.move(abs_path, target_path)

    except Exception as e:
        print(f"❌ Lỗi xử lý file local: {e}")

def background_delete_callback(future):
    try:
        result = future.result()
        if result:
            print(f"✅ Background delete completed: {result}")
    except Exception as e:
        print(f"❌ Background delete failed: {e}")

async def delete_file(file_path: Optional[str]):
    if not file_path:
        return

    if os.path.isabs(file_path):
        try:
            file_path = os.path.relpath(file_path, settings.MEDIA_ROOT)
            if file_path.startswith('..'):
                return
        except ValueError:
            return

    future = file_delete_executor.submit(delete_file_sync, file_path)
    future.add_done_callback(background_delete_callback)

