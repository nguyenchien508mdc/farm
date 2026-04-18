from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_storage_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.inventory.repositories.storage.mongo import MongoStorageRepository
        return MongoStorageRepository()
    elif db_type == "sqlite":
        from apps.inventory.repositories.storage.sqlite import SqliteStorageRepository
        return SqliteStorageRepository()
    else:
        from apps.inventory.repositories.storage.postgres import PostgresStorageRepository
        return PostgresStorageRepository()
