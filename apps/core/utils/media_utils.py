import os
from urllib.parse import urlparse
from django.conf import settings
from cloudinary.utils import cloudinary_url

def get_cloudinary_image_url(public_id: str, **options) -> str:
    if not public_id:
        return ""
    url, _ = cloudinary_url(public_id, **options)
    return url

def add_media_url(path: str) -> str:
    if not path:
        return ""

    # Nếu đã là URL tuyệt đối thì trả luôn
    parsed = urlparse(path)
    if parsed.scheme in ('http', 'https'):
        return path

    # Tạo đường dẫn file vật lý trong server
    file_path = os.path.join(settings.MEDIA_ROOT, path.lstrip('/'))

    # Kiểm tra file tồn tại trên local không
    if os.path.exists(file_path):
        media_url = settings.MEDIA_URL
        if not media_url.endswith('/'):
            media_url += '/'
        # Trả URL local
        if path.startswith(media_url):
            return path
        return media_url + path.lstrip('/')
    else:
        # File local không tồn tại, trả URL Cloudinary
        return get_cloudinary_image_url(path)

def add_media_urls_to_dict(data: dict, fields: list) -> dict:
    for field in fields:
        val = data.get(field)
        if val:
            data[f"{field}_url"] = add_media_url(val)
    return data
