# apps/crop/repositories/crop/factory.py

from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_crop_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.crop.repositories.crop.mongo import MongoCropRepository
        return MongoCropRepository()
    elif db_type == "sqlite":
        from apps.crop.repositories.crop.sqlite import SqliteCropRepository
        return SqliteCropRepository()
    else:
        from apps.crop.repositories.crop.postgres import PostgresCropRepository
        return PostgresCropRepository()
