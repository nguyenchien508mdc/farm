from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_crop_type_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.crop.repositories.crop_type.mongo import MongoCropTypeRepository
        return MongoCropTypeRepository()
    elif db_type == "sqlite":
        from apps.crop.repositories.crop_type.sqlite import SqliteCropTypeRepository
        return SqliteCropTypeRepository()
    else:
        from apps.crop.repositories.crop_type.postgres import PostgresCropTypeRepository
        return PostgresCropTypeRepository()
