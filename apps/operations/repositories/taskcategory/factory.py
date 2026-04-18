from django.conf import settings
from apps.core.repositories.base_abstrac import BaseAbstrac

def get_taskcategory_repository() -> BaseAbstrac:
    db_type = getattr(settings, "DB_TYPE", "sqlite").strip().lower()
    if db_type == "mongo":
        from apps.operations.repositories.taskcategory.mongo import MongoTaskcategoryRepository
        return MongoTaskcategoryRepository()
    elif db_type == "sqlite":
        from apps.operations.repositories.taskcategory.sqlite import SqliteTaskcategoryRepository
        return SqliteTaskcategoryRepository()
    else:
        from apps.operations.repositories.taskcategory.postgres import PostgresTaskcategoryRepository
        return PostgresTaskcategoryRepository()